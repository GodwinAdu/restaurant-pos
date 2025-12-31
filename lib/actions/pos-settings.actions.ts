"use server";

import { connectToDB } from "../mongoose";
import Branch from "@/lib/models/branch.models";

export async function getPosSettings(branchId: string) {
    try {
        await connectToDB();
        
        const branch = await Branch.findById(branchId).select('posSettings');
        if (!branch) throw new Error("Branch not found");
        
        return JSON.parse(JSON.stringify(branch.posSettings));
    } catch (error) {
        console.error("Error fetching POS settings:", error);
        throw new Error("Failed to fetch POS settings");
    }
}

export async function updatePosSettings(branchId: string, settings: {
    autoReceiptPrint?: boolean;
    showItemImages?: boolean;
    quickPayEnabled?: boolean;
    taxIncluded?: boolean;
    defaultTaxRate?: number;
    allowDiscounts?: boolean;
    maxDiscountPercent?: number;
    requireCustomerInfo?: boolean;
    soundEffects?: boolean;
    compactMode?: boolean;
}) {
    try {
        await connectToDB();
        
        const updateData: any = {};
        
        Object.entries(settings).forEach(([key, value]) => {
            if (value !== undefined) {
                if (key === 'defaultTaxRate') {
                    updateData[`posSettings.${key}`] = Math.max(0, Math.min(1, value));
                } else if (key === 'maxDiscountPercent') {
                    updateData[`posSettings.${key}`] = Math.max(0, Math.min(100, value));
                } else {
                    updateData[`posSettings.${key}`] = value;
                }
            }
        });
        
        const branch = await Branch.findByIdAndUpdate(
            branchId,
            { $set: updateData },
            { new: true }
        ).select('posSettings');
        
        if (!branch) throw new Error("Branch not found");
        
        return JSON.parse(JSON.stringify(branch.posSettings));
    } catch (error) {
        console.error("Error updating POS settings:", error);
        throw new Error("Failed to update POS settings");
    }
}