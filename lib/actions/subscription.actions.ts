"use server";

import { connectToDB } from "../mongoose";
import Store from "../models/store.models";
import { Types } from "mongoose";

export async function checkStoreAccess(storeId: string) {
  try {
    await connectToDB();
    
    const store = await Store.findById(storeId);
    if (!store) return { blocked: true, reason: "Store not found" };

    const now = new Date();
    const trialEnded = now > store.subscriptionPlan.trialEndsAt;
    const subscriptionExpired = now > store.subscriptionPlan.subscriptionExpiry;

    // If trial ended and no payment made
    if (trialEnded && store.subscriptionPlan.paymentStatus === 'Free Trial') {
      const daysSinceTrialEnd = Math.floor((now.getTime() - store.subscriptionPlan.trialEndsAt.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysSinceTrialEnd >= 10 && !store.subscriptionPlan.isBlocked) {
        await Store.findByIdAndUpdate(storeId, {
          'subscriptionPlan.isBlocked': true,
          'subscriptionPlan.blockedAt': now
        });
        return { blocked: true, reason: "Payment overdue - trial expired 10+ days ago" };
      }
      
      if (daysSinceTrialEnd >= 10) {
        return { blocked: true, reason: "Payment overdue - trial expired 10+ days ago" };
      }
    }

    // If subscription expired and no payment made
    if (subscriptionExpired && store.subscriptionPlan.paymentStatus !== 'paid') {
      const daysSinceExpiry = Math.floor((now.getTime() - store.subscriptionPlan.subscriptionExpiry.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysSinceExpiry >= 10 && !store.subscriptionPlan.isBlocked) {
        await Store.findByIdAndUpdate(storeId, {
          'subscriptionPlan.isBlocked': true,
          'subscriptionPlan.blockedAt': now
        });
        return { blocked: true, reason: "Payment overdue - subscription expired 10+ days ago" };
      }
      
      if (daysSinceExpiry >= 10) {
        return { blocked: true, reason: "Payment overdue - subscription expired 10+ days ago" };
      }
    }

    // Check if manually blocked
    if (store.subscriptionPlan.isBlocked || store.banned) {
      return { blocked: true, reason: "Store access blocked" };
    }

    return { blocked: false };
  } catch (error) {
    console.error("Error checking store access:", error);
    return { blocked: true, reason: "System error" };
  }
}

export async function getSubscriptionStatus(storeId: string) {
  try {
    await connectToDB();
    
    const store = await Store.findById(storeId);
    if (!store) throw new Error("Store not found");

    const now = new Date();
    const trialEnded = now > store.subscriptionPlan.trialEndsAt;
    const subscriptionExpired = now > store.subscriptionPlan.subscriptionExpiry;
    
    let status = 'active';
    let daysRemaining = 0;
    let message = '';

    if (!trialEnded) {
      // Still in trial
      daysRemaining = Math.ceil((store.subscriptionPlan.trialEndsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      status = 'trial';
      message = `${daysRemaining} days left in free trial`;
    } else if (trialEnded && store.subscriptionPlan.paymentStatus === 'Free Trial') {
      // Trial ended, no payment
      const daysSinceTrialEnd = Math.floor((now.getTime() - store.subscriptionPlan.trialEndsAt.getTime()) / (1000 * 60 * 60 * 24));
      const daysUntilBlock = 10 - daysSinceTrialEnd;
      
      if (daysUntilBlock > 0) {
        status = 'overdue';
        message = `Payment required - ${daysUntilBlock} days until access blocked`;
      } else {
        status = 'blocked';
        message = 'Access blocked - payment overdue';
      }
    } else if (subscriptionExpired && store.subscriptionPlan.paymentStatus !== 'paid') {
      // Subscription expired, no payment
      const daysSinceExpiry = Math.floor((now.getTime() - store.subscriptionPlan.subscriptionExpiry.getTime()) / (1000 * 60 * 60 * 24));
      const daysUntilBlock = 10 - daysSinceExpiry;
      
      if (daysUntilBlock > 0) {
        status = 'overdue';
        message = `Payment required - ${daysUntilBlock} days until access blocked`;
      } else {
        status = 'blocked';
        message = 'Access blocked - payment overdue';
      }
    } else {
      // Active subscription
      daysRemaining = Math.ceil((store.subscriptionPlan.subscriptionExpiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      message = `${daysRemaining} days remaining`;
    }

    return {
      status,
      message,
      daysRemaining,
      trialEndsAt: store.subscriptionPlan.trialEndsAt,
      subscriptionExpiry: store.subscriptionPlan.subscriptionExpiry,
      paymentStatus: store.subscriptionPlan.paymentStatus,
      isBlocked: store.subscriptionPlan.isBlocked
    };
  } catch (error) {
    console.error("Error getting subscription status:", error);
    throw error;
  }
}