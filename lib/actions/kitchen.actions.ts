"use server";

import { connectToDB } from "../mongoose";
import Order from "@/lib/models/order.models";
import { Types } from "mongoose";
import { getStationWorkload } from "./station-assignment.actions";

export async function getKitchenOrders(branchId: string) {
    try {
        await connectToDB();
        
        const orders = await Order.find({
            branchId: new Types.ObjectId(branchId),
            status: { $in: ['pending', 'confirmed', 'preparing'] }
        }).sort({ createdAt: 1 });
        
        return JSON.parse(JSON.stringify(orders));
    } catch (error) {
        console.error("Error fetching kitchen orders:", error);
        throw new Error("Failed to fetch kitchen orders");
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

export async function updateItemStatus(orderId: string, itemIndex: number, status: string) {
    try {
        await connectToDB();
        
        const order = await Order.findById(orderId);
        if (!order) throw new Error("Order not found");
        
        order.items[itemIndex].status = status;
        await order.save();
        
        return JSON.parse(JSON.stringify(order));
    } catch (error) {
        console.error("Error updating item status:", error);
        throw new Error("Failed to update item status");
    }
}

export async function getKitchenStats(branchId: string) {
    try {
        await connectToDB();
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const [pendingOrders, preparingOrders, completedToday] = await Promise.all([
            Order.countDocuments({
                branchId: new Types.ObjectId(branchId),
                status: { $in: ['pending', 'confirmed'] }
            }),
            Order.countDocuments({
                branchId: new Types.ObjectId(branchId),
                status: 'preparing'
            }),
            Order.countDocuments({
                branchId: new Types.ObjectId(branchId),
                status: { $in: ['ready', 'served', 'completed'] },
                createdAt: { $gte: today, $lt: tomorrow }
            })
        ]);
        
        return {
            pendingOrders,
            preparingOrders,
            completedToday,
            avgPrepTime: 12 // Mock for now
        };
    } catch (error) {
        console.error("Error fetching kitchen stats:", error);
        throw new Error("Failed to fetch kitchen stats");
    }
}

export async function getKitchenStations(branchId: string) {
    try {
        await connectToDB();
        
        const KitchenStation = (await import("@/lib/models/kitchen-station.models")).default;
        
        const stations = await KitchenStation.find({
            branchId: new Types.ObjectId(branchId),
            isActive: true
        }).sort({ type: 1 });
        
        return JSON.parse(JSON.stringify(stations));
    } catch (error) {
        console.error("Error fetching kitchen stations:", error);
        throw new Error("Failed to fetch kitchen stations");
    }
}

export async function createKitchenStation(data: {
    branchId: string;
    storeId: string;
    name: string;
    type: string;
    capacity: number;
    temperature?: number;
}) {
    try {
        await connectToDB();
        
        const KitchenStation = (await import("@/lib/models/kitchen-station.models")).default;
        
        const station = await KitchenStation.create({
            storeId: new Types.ObjectId(data.storeId),
            branchId: new Types.ObjectId(data.branchId),
            name: data.name,
            type: data.type,
            capacity: data.capacity,
            temperature: data.temperature,
            avgTime: 10,
            currentLoad: 0,
            status: 'active'
        });
        
        return JSON.parse(JSON.stringify(station));
    } catch (error) {
        console.error("Error creating kitchen station:", error);
        throw new Error("Failed to create kitchen station");
    }
}

export async function updateKitchenStation(stationId: string, data: {
    name?: string;
    capacity?: number;
    temperature?: number;
    status?: string;
}) {
    try {
        await connectToDB();
        
        const KitchenStation = (await import("@/lib/models/kitchen-station.models")).default;
        
        const station = await KitchenStation.findByIdAndUpdate(
            stationId,
            data,
            { new: true }
        );
        
        return JSON.parse(JSON.stringify(station));
    } catch (error) {
        console.error("Error updating kitchen station:", error);
        throw new Error("Failed to update kitchen station");
    }
}

export async function deleteKitchenStation(stationId: string) {
    try {
        await connectToDB();
        
        const KitchenStation = (await import("@/lib/models/kitchen-station.models")).default;
        
        await KitchenStation.findByIdAndUpdate(
            stationId,
            { isActive: false }
        );
        
        return { success: true };
    } catch (error) {
        console.error("Error deleting kitchen station:", error);
        throw new Error("Failed to delete kitchen station");
    }
}

export async function updateStationLoad(branchId: string) {
    try {
        await connectToDB();
        
        const KitchenStation = (await import("@/lib/models/kitchen-station.models")).default;
        
        const orders = await Order.find({
            branchId: new Types.ObjectId(branchId),
            status: { $in: ['pending', 'confirmed', 'preparing'] }
        });
        
        const stationLoads: Record<string, number> = {};
        
        const stations = await KitchenStation.find({
            branchId: new Types.ObjectId(branchId),
            isActive: true
        });
        
        // Update each station's load using the workload function
        await Promise.all(
            stations.map(async (station) => {
                const currentLoad = await getStationWorkload(branchId, station.type);
                await KitchenStation.findByIdAndUpdate(station._id, { currentLoad });
            })
        );
        
    } catch (error) {
        console.error("Error updating station loads:", error);
    }
}