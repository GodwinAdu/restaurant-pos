"use server";

import User from "../models/user.models";
import { connectToDB } from "../mongoose";



export async function getStaffMembers(branchId: string) {
    try {
        await connectToDB();
        const staff = await User.find({ 
            branchId,
            role: { $in: ['manager', 'server', 'chef', 'cashier', 'host', 'cleaner'] }
        }).sort({ role: 1, firstName: 1 });
        
        return JSON.parse(JSON.stringify(staff));
    } catch (error) {
        console.error("Error fetching staff members:", error);
        throw new Error("Failed to fetch staff members");
    }
}

export async function createStaffMember(data: {
    branchId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    role: 'manager' | 'server' | 'chef' | 'cashier' | 'host' | 'cleaner';
    hourlyRate: number;
    status: 'active' | 'inactive';
}) {
    try {
        await connectToDB();
        
        const existingUser = await User.findOne({ email: data.email });
        if (existingUser) {
            throw new Error("Email already exists");
        }
        
        const staff = await User.create({
            ...data,
            fullName: `${data.firstName} ${data.lastName}`,
            hoursWorked: 0,
            totalEarnings: 0,
            permissions: getDefaultPermissions(data.role)
        });
        
        return JSON.parse(JSON.stringify(staff));
    } catch (error) {
        console.error("Error creating staff member:", error);
        throw new Error("Failed to create staff member");
    }
}

export async function updateStaffMember(staffId: string, data: Partial<{
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    role: string;
    hourlyRate: number;
    status: string;
    hoursWorked: number;
    totalEarnings: number;
    fullName: string;
}>) {
    try {
        await connectToDB();
        
        if (data.firstName || data.lastName) {
            const staff = await User.findById(staffId);
            if (staff) {
                (data as any).fullName = `${data.firstName || (staff as any).firstName} ${data.lastName || (staff as any).lastName}`;
            }
        }
        
        const updatedStaff = await User.findByIdAndUpdate(staffId, data, { new: true });
        return JSON.parse(JSON.stringify(updatedStaff));
    } catch (error) {
        console.error("Error updating staff member:", error);
        throw new Error("Failed to update staff member");
    }
}

export async function deleteStaffMember(staffId: string) {
    try {
        await connectToDB();
        await User.findByIdAndDelete(staffId);
        return { success: true };
    } catch (error) {
        console.error("Error deleting staff member:", error);
        throw new Error("Failed to delete staff member");
    }
}

export async function updateStaffStatus(staffId: string, status: 'active' | 'inactive' | 'on-break' | 'clocked-out') {
    try {
        await connectToDB();
        
        const updateData: any = { status };
        if (status === 'active' || status === 'on-break') {
            updateData.lastLogin = new Date();
        }
        
        const staff = await User.findByIdAndUpdate(staffId, updateData, { new: true });
        return JSON.parse(JSON.stringify(staff));
    } catch (error) {
        console.error("Error updating staff status:", error);
        throw new Error("Failed to update staff status");
    }
}

function getDefaultPermissions(role: string): string[] {
    switch (role) {
        case 'manager':
            return ['pos', 'kitchen', 'reports', 'staff', 'menu', 'tables'];
        case 'server':
            return ['pos', 'tables'];
        case 'chef':
            return ['kitchen'];
        case 'cashier':
            return ['pos'];
        case 'host':
            return ['tables'];
        default:
            return [];
    }
}