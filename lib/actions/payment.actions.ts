"use server";

import { connectToDB } from "../mongoose";
import { paystack } from "../paystack";
import Store from "../models/store.models";
import { Types } from "mongoose";

export async function initializeBillingPayment(storeId: string, amount: number, email: string) {
  try {
    await connectToDB();
    
    const store = await Store.findById(storeId);
    if (!store) throw new Error("Store not found");

    const reference = paystack.generateReference();
    const amountInKobo = paystack.convertToKobo(amount);

    const paymentData = await paystack.initializePayment({
      email,
      amount: amountInKobo,
      reference,
      callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/${storeId}/billing/verify?reference=${reference}`,
      metadata: {
        storeId,
        storeName: store.name,
        paymentType: 'monthly_billing',
        branches: store.numberOfBranches
      }
    });

    return {
      success: true,
      data: paymentData.data,
      reference
    };
  } catch (error: any) {
    console.error("Payment initialization error:", error);
    return {
      success: false,
      error: error.message
    };
  }
}

export async function verifyBillingPayment(reference: string) {
  try {
    await connectToDB();
    
    const verification = await paystack.verifyPayment(reference);
    
    if (verification.data.status === 'success') {
      const { storeId } = verification.data.metadata;
      
      // Update store subscription
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      
      await Store.findByIdAndUpdate(storeId, {
        'subscriptionPlan.paymentStatus': 'paid',
        'subscriptionPlan.subscriptionExpiry': nextMonth,
        'subscriptionPlan.isBlocked': false,
        'subscriptionPlan.blockedAt': null,
        $push: {
          paymentHistory: {
            reference: verification.data.reference,
            amount: paystack.convertFromKobo(verification.data.amount),
            status: 'success',
            paidAt: new Date(verification.data.paid_at),
            paymentMethod: verification.data.channel,
            transactionId: verification.data.id
          }
        }
      });

      return {
        success: true,
        data: verification.data
      };
    }

    return {
      success: false,
      error: 'Payment verification failed'
    };
  } catch (error: any) {
    console.error("Payment verification error:", error);
    return {
      success: false,
      error: error.message
    };
  }
}