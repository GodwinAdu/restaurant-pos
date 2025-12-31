"use server";

import { connectToDB } from "../mongoose";
import Order from "../models/order.models";

export async function getRevenueChartData(branchId: string, period: string = 'today') {
    try {
        await connectToDB();
        
        const now = new Date();
        let startDate: Date;
        let endDate: Date = new Date(now);
        let groupBy: string;
        
        switch (period.toLowerCase()) {
            case 'today':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                groupBy = 'hour';
                break;
            case 'this week':
                const dayOfWeek = now.getDay();
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
                groupBy = 'day';
                break;
            case 'this month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                groupBy = 'day';
                break;
            case 'this year':
                startDate = new Date(now.getFullYear(), 0, 1);
                groupBy = 'month';
                break;
            default:
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                groupBy = 'hour';
        }
        
        const orders = await Order.find({
            branchId,
            createdAt: { $gte: startDate, $lt: endDate },
            status: { $in: ['completed', 'served'] }
        });
        
        // Group data based on period
        const chartData: { name: string; revenue: number; orders: number }[] = [];
        
        if (groupBy === 'hour') {
            // Group by hour for today
            for (let i = 0; i < 24; i++) {
                const hourOrders = orders.filter(order => {
                    const orderHour = new Date(order.createdAt).getHours();
                    return orderHour === i;
                });
                
                chartData.push({
                    name: `${i}:00`,
                    revenue: hourOrders.reduce((sum, order) => sum + order.total, 0),
                    orders: hourOrders.length
                });
            }
        } else if (groupBy === 'day') {
            // Group by day for week/month
            const days = period === 'this week' ? 7 : 30;
            for (let i = 0; i < days; i++) {
                const targetDate = new Date(startDate);
                targetDate.setDate(startDate.getDate() + i);
                
                const dayOrders = orders.filter(order => {
                    const orderDate = new Date(order.createdAt);
                    return orderDate.toDateString() === targetDate.toDateString();
                });
                
                chartData.push({
                    name: targetDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                    revenue: dayOrders.reduce((sum, order) => sum + order.total, 0),
                    orders: dayOrders.length
                });
            }
        } else if (groupBy === 'month') {
            // Group by month for year
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            for (let i = 0; i < 12; i++) {
                const monthOrders = orders.filter(order => {
                    const orderMonth = new Date(order.createdAt).getMonth();
                    return orderMonth === i;
                });
                
                chartData.push({
                    name: months[i],
                    revenue: monthOrders.reduce((sum, order) => sum + order.total, 0),
                    orders: monthOrders.length
                });
            }
        }
        
        return chartData;
    } catch (error) {
        console.error("Error fetching chart data:", error);
        throw new Error("Failed to fetch chart data");
    }
}

export async function getSalesBreakdownData(branchId: string, period: string = 'today') {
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
            default:
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        }
        
        const orders = await Order.find({
            branchId,
            createdAt: { $gte: startDate },
            status: { $in: ['completed', 'served'] }
        });
        
        // Group by category
        const categoryStats = new Map();
        
        orders.forEach(order => {
            order.items.forEach(item => {
                const category = item.category || 'Other';
                if (!categoryStats.has(category)) {
                    categoryStats.set(category, 0);
                }
                categoryStats.set(category, categoryStats.get(category) + (item.price * item.quantity));
            });
        });
        
        // Convert to chart format
        const chartData = Array.from(categoryStats.entries()).map(([category, revenue]) => ({
            name: category,
            value: revenue,
            fill: `hsl(${Math.random() * 360}, 70%, 50%)`
        }));
        
        return chartData;
    } catch (error) {
        console.error("Error fetching sales breakdown data:", error);
        throw new Error("Failed to fetch sales breakdown data");
    }
}