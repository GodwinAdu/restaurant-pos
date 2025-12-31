"use server";

import { connectToDB } from "../mongoose";
import User from "@/lib/models/user.models";
import Branch from "@/lib/models/branch.models";
import bcrypt from "bcryptjs";

export async function updateProfile(userId: string, data: {
    fullName: string;
    email: string;
    phone?: string;
}) {
    try {
        await connectToDB();
        
        const user = await User.findByIdAndUpdate(
            userId,
            {
                fullName: data.fullName,
                email: data.email,
                phone: data.phone
            },
            { new: true }
        );
        
        return JSON.parse(JSON.stringify(user));
    } catch (error) {
        console.error("Error updating profile:", error);
        throw new Error("Failed to update profile");
    }
}

export async function changePassword(userId: string, data: {
    currentPassword: string;
    newPassword: string;
}) {
    try {
        await connectToDB();
        
        const user = await User.findById(userId);
        if (!user) throw new Error("User not found");
        
        const isValidPassword = await bcrypt.compare(data.currentPassword, user.password);
        if (!isValidPassword) throw new Error("Current password is incorrect");
        
        const hashedPassword = await bcrypt.hash(data.newPassword, 12);
        
        await User.findByIdAndUpdate(userId, { password: hashedPassword });
        
        return { success: true };
    } catch (error) {
        console.error("Error changing password:", error);
        throw new Error(error instanceof Error ? error.message : "Failed to change password");
    }
}

export async function updateNotificationSettings(userId: string, settings: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    orderAlerts: boolean;
    lowStockAlerts: boolean;
}) {
    try {
        await connectToDB();
        
        const user = await User.findByIdAndUpdate(
            userId,
            { notificationSettings: settings },
            { new: true }
        );
        
        return JSON.parse(JSON.stringify(user));
    } catch (error) {
        console.error("Error updating notification settings:", error);
        throw new Error("Failed to update notification settings");
    }
}

export async function updateBranchSettings(branchId: string, data: {
    name: string;
    address: string;
    phone: string;
    email: string;
    timezone: string;
    currency: string;
}) {
    try {
        await connectToDB();
        
        const branch = await Branch.findByIdAndUpdate(
            branchId,
            data,
            { new: true }
        );
        
        return JSON.parse(JSON.stringify(branch));
    } catch (error) {
        console.error("Error updating branch settings:", error);
        throw new Error("Failed to update branch settings");
    }
}

export async function exportData(branchId: string, type: 'orders' | 'menu' | 'staff' | 'all') {
    try {
        await connectToDB();
        
        // This would generate and return export data
        // For now, return a success message
        return { 
            success: true, 
            message: `${type} data export initiated. Download will be available shortly.` 
        };
    } catch (error) {
        console.error("Error exporting data:", error);
        throw new Error("Failed to export data");
    }
}