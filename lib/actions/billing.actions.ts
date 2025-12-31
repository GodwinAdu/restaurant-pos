"use server";

import { connectToDB } from "../mongoose";
import { getBranches } from "./branch.actions";
import Store from "../models/store.models";

export async function getBillingInfo(storeId: string) {
    try {
        await connectToDB();
        
        const store = await Store.findById(storeId);
        if (!store) {
            throw new Error("Store not found");
        }

        const branches = await getBranches(storeId);
        const branchCount = branches.length;
        const pricePerBranch = 150; // ₵150 per branch per month
        const monthlyTotal = branchCount * pricePerBranch;
        
        const now = new Date();
        const trialEndsAt = new Date(store.subscriptionPlan.trialEndsAt);
        const subscriptionExpiry = new Date(store.subscriptionPlan.subscriptionExpiry);
        
        // Determine if payment is due
        const isTrialExpired = now > trialEndsAt;
        const isSubscriptionExpired = now > subscriptionExpiry;
        const isBlocked = store.subscriptionPlan.isBlocked;
        const paymentStatus = store.subscriptionPlan.paymentStatus;
        
        // Determine status
        let status = "active";
        if (isBlocked) {
            status = "overdue";
        } else if (isTrialExpired && paymentStatus === 'Free Trial') {
            status = "trial_expired";
        } else if (isSubscriptionExpired) {
            status = "overdue";
        } else if (!isTrialExpired) {
            status = "trial";
        }
        
        return {
            branchCount,
            pricePerBranch,
            monthlyTotal,
            currency: "₵",
            nextBillingDate: subscriptionExpiry,
            trialEndsAt,
            status,
            paymentStatus,
            isBlocked,
            paymentHistory: store.paymentHistory || []
        };
    } catch (error) {
        console.error("Error fetching billing info:", error);
        throw new Error("Failed to fetch billing info");
    }
}

export async function getPaymentHistory(storeId: string) {
    try {
        await connectToDB();
        
        const store = await Store.findById(storeId).select('paymentHistory');
        if (!store) {
            throw new Error("Store not found");
        }

        return store.paymentHistory || [];
    } catch (error) {
        console.error("Error fetching payment history:", error);
        throw new Error("Failed to fetch payment history");
    }
}