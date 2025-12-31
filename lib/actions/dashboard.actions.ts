"use server";

import { connectToDB } from "../mongoose";
import { Table } from "@/lib/models/table.models";
import MenuItem from "@/lib/models/menu-item.models";
import Order from "@/lib/models/order.models";
import User from "@/lib/models/user.models";
import { Types } from "mongoose";


export async function getDashboardStats(branchId: string) {
    try {
        await connectToDB();
        
        if (!branchId || branchId === 'undefined') {
            throw new Error("Invalid branchId provided");
        }
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        // Get today's orders
        const todayOrders = await Order.find({
            branchId: new Types.ObjectId(branchId),
            createdAt: { $gte: today, $lt: tomorrow }
        });
        
        // Get all tables
        const tables = await Table.find({ branchId });
        
        // Get active staff
        const activeStaff = await User.countDocuments({
            branches: branchId,
            isActive: true
        });
        
        // Calculate stats
        const totalRevenue = todayOrders.reduce((sum, order) => sum + order.total, 0);
        const totalOrders = todayOrders.length;
        const occupiedTables = tables.filter(table => table.status === 'occupied').length;
        const totalTables = tables.length;
        
        // Calculate performance metrics
        const completedOrders = todayOrders.filter(order => order.status === 'completed');
        const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
        
        // Calculate actual average order time from completed orders
        let avgOrderTime = 15; // default
        if (completedOrders.length > 0) {
            const totalTime = completedOrders.reduce((sum, order) => {
                if (order.completedAt && order.createdAt) {
                    const timeDiff = (new Date(order.completedAt).getTime() - new Date(order.createdAt).getTime()) / (1000 * 60);
                    return sum + timeDiff;
                }
                return sum + 15; // fallback
            }, 0);
            avgOrderTime = totalTime / completedOrders.length;
        }
        
        // Calculate customer satisfaction from completed orders
        const ratedOrders = completedOrders.filter(order => order.rating);
        const customerSatisfaction = ratedOrders.length > 0 ? 
            ratedOrders.reduce((sum, order) => sum + order.rating, 0) / ratedOrders.length : 4.8;
        
        // Get weekly revenue for chart
        const weeklyRevenue = await getWeeklyRevenue(branchId);
        
        // Get recent orders
        const recentOrders = await Order.find({ branchId: new Types.ObjectId(branchId) })
            .sort({ createdAt: -1 })
            .limit(5);
        
        // Get popular items from today's orders
        const itemSales = new Map();
        
        todayOrders.forEach(order => {
            order.items.forEach(item => {
                const key = item.name; // Use item name directly from order
                const current = itemSales.get(key) || { quantity: 0, revenue: 0 };
                itemSales.set(key, {
                    quantity: current.quantity + item.quantity,
                    revenue: current.revenue + (item.price * item.quantity)
                });
            });
        });
        
        const popularItems = Array.from(itemSales.entries())
            .sort((a, b) => b[1].quantity - a[1].quantity)
            .slice(0, 5)
            .map(([name, data]) => ({
                name,
                quantity: data.quantity,
                revenue: data.revenue
            }));
        
        return JSON.parse(JSON.stringify({
            revenue: {
                today: totalRevenue,
                change: 12.5 // Calculate actual change later
            },
            orders: {
                today: totalOrders,
                change: 8.2
            },
            tables: {
                occupied: occupiedTables,
                total: totalTables,
                occupancyRate: totalTables > 0 ? (occupiedTables / totalTables) * 100 : 0
            },
            staff: {
                active: activeStaff,
                total: await User.countDocuments({ branches: branchId })
            },
            recentOrders: recentOrders.map(order => ({
                id: order._id,
                orderNumber: order.orderNumber,
                total: order.total,
                status: order.status,
                createdAt: order.createdAt,
                tableId: order.tableId || null
            })),
            popularItems,
            performance: {
                avgOrderTime: Math.round(avgOrderTime),
                avgOrderValue: Math.round(avgOrderValue * 100) / 100,
                customerSatisfaction: Math.round(customerSatisfaction * 10) / 10,
                weeklyRevenue
            }
        }));
    } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        throw new Error("Failed to fetch dashboard stats");
    }
}

export async function getWeeklyRevenue(branchId: string) {
    try {
        await connectToDB();
        
        if (!branchId || branchId === 'undefined') {
            throw new Error("Invalid branchId provided");
        }
        
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        
        const orders = await Order.find({
            branchId: new Types.ObjectId(branchId),
            createdAt: { $gte: weekAgo }
        });
        
        const dailyRevenue = Array.from({ length: 7 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i));
            date.setHours(0, 0, 0, 0);
            
            const nextDay = new Date(date);
            nextDay.setDate(nextDay.getDate() + 1);
            
            const dayOrders = orders.filter(order => 
                order.createdAt >= date && order.createdAt < nextDay
            );
            
            return {
                day: date.toLocaleDateString('en-US', { weekday: 'short' }),
                revenue: dayOrders.reduce((sum, order) => sum + order.total, 0)
            };
        });
        
        return JSON.parse(JSON.stringify(dailyRevenue));
    } catch (error) {
        console.error("Error fetching weekly revenue:", error);
        throw new Error("Failed to fetch weekly revenue");
    }
}