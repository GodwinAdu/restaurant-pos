"use server";

import { connectToDB } from "../mongoose";
import Order from "../models/order.models";
import MenuItem from "../models/menu-item.models";
import User from "../models/user.models";

export async function getReportsData(branchId: string, period: string = 'today') {
    try {
        await connectToDB();
        
        const now = new Date();
        let startDate: Date;
        let endDate: Date = new Date(now);
        
        // Calculate date range based on period
        switch (period.toLowerCase()) {
            case 'today':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case 'yesterday':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
                endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case 'this week':
                const dayOfWeek = now.getDay();
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
                break;
            case 'last week':
                const lastWeekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() - 7);
                const lastWeekEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
                startDate = lastWeekStart;
                endDate = lastWeekEnd;
                break;
            case 'this month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'last month':
                startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                endDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'this year':
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
            case 'last year':
                startDate = new Date(now.getFullYear() - 1, 0, 1);
                endDate = new Date(now.getFullYear(), 0, 1);
                break;
            default:
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        }
        
        // Get orders for the period
        const orders = await Order.find({
            branchId,
            createdAt: { $gte: startDate, $lt: endDate },
            status: { $in: ['completed', 'served'] }
        }).populate('items.menuItemId');
        
        // Calculate metrics
        const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
        const totalOrders = orders.length;
        const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
        const totalItems = orders.reduce((sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0);
        
        // Get unique customers
        const uniqueCustomers = new Set(orders.filter(o => o.customerName).map(o => o.customerName)).size;
        
        return {
            revenue: totalRevenue,
            orders: totalOrders,
            avgOrder: avgOrderValue,
            customers: uniqueCustomers,
            items: totalItems,
            growth: 0 // Would need historical data to calculate
        };
    } catch (error) {
        console.error("Error fetching reports data:", error);
        throw new Error("Failed to fetch reports data");
    }
}

export async function getTopMenuItems(branchId: string, period: string = 'today', limit: number = 5) {
    try {
        await connectToDB();
        
        const now = new Date();
        let startDate: Date;
        
        switch (period.toLowerCase()) {
            case 'today':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case 'this week':
                const dayOfWeek = now.getDay();
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
                break;
            case 'this month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'this year':
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
            case 'last year':
                startDate = new Date(now.getFullYear() - 1, 0, 1);
                break;
            default:
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        }
        
        const orders = await Order.find({
            branchId,
            createdAt: { $gte: startDate },
            status: { $in: ['completed', 'served'] }
        });
        
        // Aggregate item sales
        const itemStats = new Map();
        
        orders.forEach(order => {
            order.items.forEach(item => {
                const key = item.menuItemId.toString();
                if (!itemStats.has(key)) {
                    itemStats.set(key, {
                        name: item.name,
                        quantity: 0,
                        revenue: 0
                    });
                }
                const stats = itemStats.get(key);
                stats.quantity += item.quantity;
                stats.revenue += item.price * item.quantity;
            });
        });
        
        // Convert to array and sort by revenue
        const topItems = Array.from(itemStats.values())
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, limit)
            .map(item => ({
                ...item,
                category: 'Menu Item',
                growth: 0,
                profit: item.revenue * 0.6, // Assume 60% profit margin
                rating: 4.5 + Math.random() * 0.5 // Mock rating
            }));
        
        return topItems;
    } catch (error) {
        console.error("Error fetching top menu items:", error);
        throw new Error("Failed to fetch top menu items");
    }
}

export async function getStaffPerformance(branchId: string, period: string = 'today') {
    try {
        await connectToDB();
        
        const now = new Date();
        let startDate: Date;
        
        switch (period.toLowerCase()) {
            case 'today':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case 'this week':
                const dayOfWeek = now.getDay();
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
                break;
            case 'this month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'this year':
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
            case 'last year':
                startDate = new Date(now.getFullYear() - 1, 0, 1);
                break;
            default:
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        }
        
        const orders = await Order.find({
            branchId,
            createdAt: { $gte: startDate },
            status: { $in: ['completed', 'served'] },
            waiterId: { $exists: true }
        }).populate('waiterId');
        
        // Aggregate staff performance
        const staffStats = new Map();
        
        orders.forEach(order => {
            if (!order.waiterId) return;
            
            const staffId = order.waiterId._id.toString();
            if (!staffStats.has(staffId)) {
                staffStats.set(staffId, {
                    name: order.waiterId.fullName,
                    role: order.waiterId.role,
                    orders: 0,
                    revenue: 0
                });
            }
            const stats = staffStats.get(staffId);
            stats.orders += 1;
            stats.revenue += order.total;
        });
        
        // Convert to array and add mock data for missing fields
        const staffPerformance = Array.from(staffStats.values()).map(staff => ({
            ...staff,
            avgOrderTime: 12 + Math.random() * 8, // Mock data
            customerRating: 4.3 + Math.random() * 0.7, // Mock data
            hoursWorked: 40 + Math.random() * 40 // Mock data
        }));
        
        return staffPerformance;
    } catch (error) {
        console.error("Error fetching staff performance:", error);
        throw new Error("Failed to fetch staff performance");
    }
}