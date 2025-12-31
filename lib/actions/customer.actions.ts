"use server";

import { connectToDB } from "../mongoose";
import Customer from "@/lib/models/customer.models";
import { Types } from "mongoose";

export async function getCustomers(branchId: string, search?: string) {
    try {
        await connectToDB();
        
        let query: any = {
            branchId: new Types.ObjectId(branchId),
            isActive: true
        };
        
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }
        
        const customers = await Customer.find(query)
            .sort({ lastVisit: -1 })
            .limit(50);
        
        return JSON.parse(JSON.stringify(customers));
    } catch (error) {
        console.error("Error fetching customers:", error);
        throw new Error("Failed to fetch customers");
    }
}

export async function createCustomer(data: {
    storeId: string;
    branchId: string;
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    notes?: string;
}) {
    try {
        await connectToDB();
        
        const customer = await Customer.create({
            storeId: new Types.ObjectId(data.storeId),
            branchId: new Types.ObjectId(data.branchId),
            name: data.name,
            phone: data.phone,
            email: data.email,
            address: data.address,
            notes: data.notes,
            visits: 0,
            totalSpent: 0,
            loyalty: 0
        });
        
        return JSON.parse(JSON.stringify(customer));
    } catch (error) {
        console.error("Error creating customer:", error);
        throw new Error("Failed to create customer");
    }
}

export async function updateCustomer(customerId: string, data: {
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
    notes?: string;
}) {
    try {
        await connectToDB();
        
        const customer = await Customer.findByIdAndUpdate(
            customerId,
            { $set: data },
            { new: true }
        );
        
        if (!customer) throw new Error("Customer not found");
        
        return JSON.parse(JSON.stringify(customer));
    } catch (error) {
        console.error("Error updating customer:", error);
        throw new Error("Failed to update customer");
    }
}

export async function updateCustomerStats(customerId: string, orderTotal: number) {
    try {
        await connectToDB();
        
        const customer = await Customer.findByIdAndUpdate(
            customerId,
            {
                $inc: { 
                    visits: 1, 
                    totalSpent: orderTotal,
                    loyalty: Math.floor(orderTotal / 10) // 1 point per $10 spent
                },
                $set: { lastVisit: new Date() }
            },
            { new: true }
        );
        
        // Cap loyalty at 100
        if (customer && customer.loyalty > 100) {
            customer.loyalty = 100;
            await customer.save();
        }
        
        return JSON.parse(JSON.stringify(customer));
    } catch (error) {
        console.error("Error updating customer stats:", error);
        throw new Error("Failed to update customer stats");
    }
}

export async function deleteCustomer(customerId: string) {
    try {
        await connectToDB();
        
        await Customer.findByIdAndUpdate(
            customerId,
            { isActive: false }
        );
        
        return { success: true };
    } catch (error) {
        console.error("Error deleting customer:", error);
        throw new Error("Failed to delete customer");
    }
}