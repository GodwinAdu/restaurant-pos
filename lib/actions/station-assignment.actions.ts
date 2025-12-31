"use server";

import { connectToDB } from "../mongoose";
import MenuItem from "../models/menu-item.models";
import { Types } from "mongoose";

// Category to station type mapping
const CATEGORY_STATION_MAP: { [key: string]: string } = {
    'mains': 'grill',
    'grilled': 'grill',
    'steaks': 'grill',
    'burgers': 'grill',
    'fried': 'fryer',
    'fries': 'fryer',
    'chicken': 'fryer',
    'pizza': 'pizza',
    'salads': 'salad',
    'cold': 'salad',
    'appetizers': 'salad',
    'desserts': 'dessert',
    'sweets': 'dessert',
    'beverages': 'beverage',
    'drinks': 'beverage',
    'coffee': 'beverage'
};

export async function assignItemsToStations(orderItems: any[]) {
    try {
        await connectToDB();
        
        const assignedItems = await Promise.all(orderItems.map(async (item) => {
            // Get menu item details
            const menuItem = await MenuItem.findById(item.menuItemId);
            if (!menuItem) return { ...item, station: 'general' };
            
            // Determine station based on category
            const category = menuItem.categoryId?.toString().toLowerCase() || '';
            const stationType = CATEGORY_STATION_MAP[category] || 'general';
            
            return {
                ...item,
                station: stationType,
                category: menuItem.categoryId,
                cookTime: menuItem.preparationTime || 15
            };
        }));
        
        return assignedItems;
    } catch (error) {
        console.error("Error assigning items to stations:", error);
        return orderItems.map(item => ({ ...item, station: 'general' }));
    }
}

export async function getStationWorkload(branchId: string, stationType: string) {
    try {
        await connectToDB();
        
        const { default: Order } = await import("../models/order.models");
        
        // Get active orders for this station
        const activeOrders = await Order.find({
            branchId: branchId,
            status: { $in: ['pending', 'confirmed', 'preparing'] }
        });
        
        // Count items assigned to this station
        let workload = 0;
        activeOrders.forEach(order => {
            order.items.forEach((item: any) => {
                if (item.station === stationType) {
                    workload += item.quantity;
                }
            });
        });
        
        return workload;
    } catch (error) {
        console.error("Error getting station workload:", error);
        return 0;
    }
}