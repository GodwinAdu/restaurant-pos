"use server";

import Order from "../models/order.models";
import { connectToDB } from "../mongoose";
import { Types } from "mongoose";
import { assignItemsToStations } from "./station-assignment.actions";

export async function createOrder(data: {
    storeId: string;
    branchId: string;
    orderNumber: string;
    tableId?: string;
    customerName?: string;
    customerPhone?: string;
    orderType: 'dine-in' | 'takeaway' | 'delivery';
    items: {
        menuItemId: string;
        name: string;
        price: number;
        quantity: number;
        variations?: string[];
        specialInstructions?: string;
        station?: string;
    }[];
    subtotal: number;
    tax: number;
    discount: number;
    total: number;
    paymentMethod: string;
    notes?: string;
    waiterId: string;
    estimatedTime: number;
}) {
    try {
        await connectToDB();
        const order = await Order.create({
            storeId: new Types.ObjectId(data.storeId),
            branchId: new Types.ObjectId(data.branchId),
            orderNumber: data.orderNumber,
            tableId: data.tableId ? new Types.ObjectId(data.tableId) : undefined,
            customerName: data.customerName,
            customerPhone: data.customerPhone,
            orderType: data.orderType,
            status: 'confirmed',
            items: (await assignItemsToStations(data.items)).map(item => ({
                menuItemId: new Types.ObjectId(item.menuItemId),
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                variations: item.variations || [],
                specialInstructions: item.specialInstructions,
                station: item.station || 'general',
                status: 'pending'
            })),
            subtotal: data.subtotal,
            tax: data.tax,
            discount: data.discount,
            total: data.total,
            paymentStatus: 'paid',
            paymentMethod: data.paymentMethod,
            notes: data.notes,
            waiterId: new Types.ObjectId(data.waiterId),
            estimatedTime: data.estimatedTime
        });
        return JSON.parse(JSON.stringify(order));
    } catch (error) {
        console.error("Error creating order:", error);
        throw new Error("Failed to create order");
    }
}

export async function getOrders(branchId: string, limit: number = 50) {
    try {
        await connectToDB();
        const orders = await Order.find({ branchId: new Types.ObjectId(branchId) })
            .sort({ createdAt: -1 })
            .limit(limit);
        return JSON.parse(JSON.stringify(orders));
    } catch (error) {
        console.error("Error fetching orders:", error);
        throw new Error("Failed to fetch orders");
    }
}

export async function updateOrderStatus(orderId: string, status: string) {
    try {
        await connectToDB();
        const order = await Order.findByIdAndUpdate(
            orderId,
            { status },
            { new: true }
        );
        return JSON.parse(JSON.stringify(order));
    } catch (error) {
        console.error("Error updating order status:", error);
        throw new Error("Failed to update order status");
    }
}