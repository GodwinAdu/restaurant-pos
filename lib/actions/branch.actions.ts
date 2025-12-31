"use server";

import { connectToDB } from "../mongoose";
import Branch from "@/lib/models/branch.models";
import { Types } from "mongoose";

export async function getBranches(storeId: string) {
    try {
        await connectToDB();
        const branches = await Branch.find({ storeId }).sort({ name: 1 });
        return JSON.parse(JSON.stringify(branches));
    } catch (error) {
        console.error("Error fetching branches:", error);
        throw new Error("Failed to fetch branches");
    }
}

export async function createBranch(data: {
    storeId: string;
    name: string;
    location?: string;
    phone?: string;
    email?: string;
    manager?: string;
    operatingHours?: any[];
    userId?: string;
}) {
    try {
        await connectToDB();
        
        const branch = await Branch.create({
            storeId: new Types.ObjectId(data.storeId),
            name: data.name,
            location: data.location,
            phone: data.phone,
            email: data.email,
            manager: data.manager,
            operatingHours: data.operatingHours || []
        });
        
        // Update user access and store info
        const User = (await import("../models/user.models")).default;
        const Store = (await import("../models/store.models")).default;
        
        const updatePromises = [
            Store.findByIdAndUpdate(data.storeId, {
                $inc: { numberOfBranches: 1 },
                $addToSet: { branchIds: branch._id }
            })
        ];
        
        // Add branch to specific user's accessLocation if userId provided
        if (data.userId) {
            updatePromises.push(
                User.findByIdAndUpdate(data.userId, {
                    $addToSet: { accessLocation: branch._id }
                })
            );
        } else {
            // Fallback: add to all owners of the store
            updatePromises.push(
                User.updateMany(
                    { storeId: new Types.ObjectId(data.storeId), role: 'owner' },
                    { $addToSet: { accessLocation: branch._id } }
                )
            );
        }
        
        await Promise.all(updatePromises);
        
        return {
            success: true,
            _id: branch._id.toString(),
            branch: JSON.parse(JSON.stringify(branch))
        };
    } catch (error) {
        console.error("Error creating branch:", error);
        throw new Error("Failed to create branch");
    }
}