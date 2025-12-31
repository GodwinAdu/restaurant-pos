"use server";

import { connectToDB } from "../mongoose";
import Branch from "@/lib/models/branch.models";
import { Types } from "mongoose";

export async function getKitchenSettings(branchId: string) {
    try {
        await connectToDB();
        
        const branch = await Branch.findById(branchId).select('kitchenSettings');
        if (!branch) throw new Error("Branch not found");
        
        return JSON.parse(JSON.stringify(branch.kitchenSettings));
    } catch (error) {
        console.error("Error fetching kitchen settings:", error);
        throw new Error("Failed to fetch kitchen settings");
    }
}

export async function updateKitchenSettings(branchId: string, settings: {
    soundVolume?: number;
    autoAcceptOrders?: boolean;
    showTimers?: boolean;
    compactView?: boolean;
    orderTimeout?: number;
    stationAlerts?: boolean;
    temperatureAlerts?: boolean;
    notificationTypes?: {
        newOrder?: boolean;
        orderReady?: boolean;
        orderDelayed?: boolean;
        stationOverload?: boolean;
    };
}) {
    try {
        await connectToDB();
        
        const updateData: any = {};
        
        if (settings.soundVolume !== undefined) {
            updateData['kitchenSettings.soundVolume'] = Math.max(0, Math.min(1, settings.soundVolume));
        }
        if (settings.autoAcceptOrders !== undefined) {
            updateData['kitchenSettings.autoAcceptOrders'] = settings.autoAcceptOrders;
        }
        if (settings.showTimers !== undefined) {
            updateData['kitchenSettings.showTimers'] = settings.showTimers;
        }
        if (settings.compactView !== undefined) {
            updateData['kitchenSettings.compactView'] = settings.compactView;
        }
        if (settings.orderTimeout !== undefined) {
            updateData['kitchenSettings.orderTimeout'] = Math.max(5, Math.min(60, settings.orderTimeout));
        }
        if (settings.stationAlerts !== undefined) {
            updateData['kitchenSettings.stationAlerts'] = settings.stationAlerts;
        }
        if (settings.temperatureAlerts !== undefined) {
            updateData['kitchenSettings.temperatureAlerts'] = settings.temperatureAlerts;
        }
        
        if (settings.notificationTypes) {
            Object.entries(settings.notificationTypes).forEach(([key, value]) => {
                if (value !== undefined) {
                    updateData[`kitchenSettings.notificationTypes.${key}`] = value;
                }
            });
        }
        
        const branch = await Branch.findByIdAndUpdate(
            branchId,
            { $set: updateData },
            { new: true }
        ).select('kitchenSettings');
        
        if (!branch) throw new Error("Branch not found");
        
        return JSON.parse(JSON.stringify(branch.kitchenSettings));
    } catch (error) {
        console.error("Error updating kitchen settings:", error);
        throw new Error("Failed to update kitchen settings");
    }
}