"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User } from "@/lib/types";
import { 
    BarChart3, TrendingUp, DollarSign, Users, Clock, Star, Download, 
    Calendar, Filter, Eye, ArrowUpRight, ArrowDownRight, Target, 
    Activity, Package, Utensils, ChefHat, Award, ArrowLeft
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getReportsData, getTopMenuItems, getStaffPerformance } from "@/lib/actions/reports.actions";
import { getRevenueChartData, getSalesBreakdownData } from "@/lib/actions/chart-data.actions";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface ReportsClientProps {
    params: { storeId: string; branchId: string; };
    user: User;
}

interface SalesData {
    period: string; revenue: number; orders: number; avgOrder: number;
    growth: number; customers: number; items: number;
}

interface TopItem {
    name: string; category: string; quantity: number; revenue: number;
    growth: number; profit: number; rating: number;
}

interface StaffPerformance {
    name: string; role: string; orders: number; revenue: number;
    avgOrderTime: number; customerRating: number; hoursWorked: number;
}

const mockSalesData: SalesData[] = [
    { period: "Today", revenue: 2450.75, orders: 87, avgOrder: 28.17, growth: 12.5, customers: 156, items: 234 },
    { period: "Yesterday", revenue: 2180.50, orders: 76, avgOrder: 28.69, growth: -3.2, customers: 142, items: 198 },
    { period: "This Week", revenue: 16890.25, orders: 542, avgOrder: 31.16, growth: 8.7, customers: 1024, items: 1456 },
    { period: "Last Week", revenue: 15540.80, orders: 498, avgOrder: 31.21, growth: 15.3, customers: 967, items: 1298 },
    { period: "This Month", revenue: 68450.90, orders: 2156, avgOrder: 31.75, growth: 18.2, customers: 4234, items: 5876 },
    { period: "Last Month", revenue: 57890.45, orders: 1876, avgOrder: 30.87, growth: 22.1, customers: 3678, items: 4987 },
    { period: "This Year", revenue: 845670.25, orders: 28456, avgOrder: 29.72, growth: 24.8, customers: 52340, items: 78920 },
    { period: "Last Year", revenue: 678920.80, orders: 23890, avgOrder: 28.42, growth: 18.5, customers: 45670, items: 65430 }
];

const mockTopItems: TopItem[] = [
    { name: "Grilled Salmon", category: "Mains", quantity: 156, revenue: 2340.44, growth: 15.2, profit: 1404.26, rating: 4.8 },
    { name: "Caesar Salad", category: "Salads", quantity: 134, revenue: 1338.66, growth: 8.7, profit: 936.06, rating: 4.6 },
    { name: "Margherita Pizza", category: "Pizza", quantity: 98, revenue: 1469.02, growth: 22.3, profit: 1028.31, rating: 4.9 },
    { name: "Ribeye Steak", category: "Mains", quantity: 76, revenue: 2204.24, growth: -5.1, profit: 1322.54, rating: 4.7 },
    { name: "Chocolate Cake", category: "Desserts", quantity: 89, revenue: 622.11, growth: 31.4, profit: 435.48, rating: 4.9 }
];

const mockStaffPerformance: StaffPerformance[] = [
    { name: "Alice Johnson", role: "Server", orders: 156, revenue: 4890.25, avgOrderTime: 12.5, customerRating: 4.8, hoursWorked: 160 },
    { name: "Bob Smith", role: "Chef", orders: 0, revenue: 0, avgOrderTime: 18.2, customerRating: 4.7, hoursWorked: 180 },
    { name: "Carol Davis", role: "Server", orders: 134, revenue: 4120.80, avgOrderTime: 14.1, customerRating: 4.6, hoursWorked: 120 },
    { name: "David Wilson", role: "Manager", orders: 89, revenue: 2890.45, avgOrderTime: 11.8, customerRating: 4.9, hoursWorked: 160 }
];

export default function ReportsClient({ params, user }: ReportsClientProps) {
    const [selectedPeriod, setSelectedPeriod] = useState("today");
    const [selectedReport, setSelectedReport] = useState("overview");
    const [loading, setLoading] = useState(true);
    const [fetching, setFetching] = useState(false);
    const [reportsData, setReportsData] = useState<any>(null);
    const [topItems, setTopItems] = useState<any[]>([]);
    const [staffPerformance, setStaffPerformance] = useState<any[]>([]);
    const [chartData, setChartData] = useState<any[]>([]);
    const [salesBreakdown, setSalesBreakdown] = useState<any[]>([]);
    
    const exportToCSV = () => {
        const data = [
            ['Period', selectedPeriod],
            ['Total Revenue', `₵${currentData.revenue.toLocaleString()}`],
            ['Total Orders', currentData.orders],
            ['Average Order Value', `₵${currentData.avgOrder?.toFixed(2) || '0.00'}`],
            ['Total Customers', currentData.customers],
            ['Items Sold', currentData.items],
            [''],
            ['Top Menu Items', '', '', ''],
            ['Item Name', 'Category', 'Quantity', 'Revenue'],
            ...topItems.map(item => [item.name, item.category, item.quantity, `₵${item.revenue.toFixed(2)}`]),
            [''],
            ['Staff Performance', '', '', ''],
            ['Name', 'Role', 'Orders', 'Revenue'],
            ...staffPerformance.map(staff => [staff.name, staff.role, staff.orders, `₵${staff.revenue.toFixed(2)}`])
        ];
        
        const csvContent = data.map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `reports-${selectedPeriod}-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };
    
    useEffect(() => {
        const fetchReportsData = async () => {
            try {
                const isInitialLoad = reportsData === null;
                if (isInitialLoad) {
                    setLoading(true);
                } else {
                    setFetching(true);
                }
                
                const [reports, items, staff, revenue, breakdown] = await Promise.all([
                    getReportsData(params.branchId, selectedPeriod),
                    getTopMenuItems(params.branchId, selectedPeriod),
                    getStaffPerformance(params.branchId, selectedPeriod),
                    getRevenueChartData(params.branchId, selectedPeriod),
                    getSalesBreakdownData(params.branchId, selectedPeriod)
                ]);
                
                setReportsData(reports || { revenue: 0, orders: 0, avgOrder: 0, customers: 0, items: 0, growth: 0 });
                setTopItems(items || []);
                setStaffPerformance(staff || []);
                setChartData(revenue || []);
                setSalesBreakdown(breakdown || []);
            } catch (error) {
                console.error('Error fetching reports data:', error);
                // Fallback to mock data on error
                const periodMap: { [key: string]: string } = {
                    'today': 'Today',
                    'yesterday': 'Yesterday', 
                    'this week': 'This Week',
                    'last week': 'Last Week',
                    'this month': 'This Month',
                    'last month': 'Last Month',
                    'this year': 'This Year',
                    'last year': 'Last Year'
                };
                const mockData = mockSalesData.find(data => 
                    data.period === periodMap[selectedPeriod]
                ) || mockSalesData[0];
                setReportsData(mockData);
                setTopItems(mockTopItems);
                setStaffPerformance(mockStaffPerformance);
                setChartData([]);
                setSalesBreakdown([]);
            } finally {
                setLoading(false);
                setFetching(false);
            }
        };
        
        fetchReportsData();
    }, [params.branchId, selectedPeriod]);
    
    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading reports...</p>
                </div>
            </div>
        );
    }
    
    const currentData = reportsData || { revenue: 0, orders: 0, avgOrder: 0, customers: 0, items: 0, growth: 0 };

    const reportTypes = [
        { id: "overview", name: "Overview", icon: BarChart3 },
        { id: "sales", name: "Sales", icon: DollarSign },
        { id: "menu", name: "Menu Performance", icon: Utensils },
        { id: "staff", name: "Staff Performance", icon: Users },
        { id: "customers", name: "Customer Analytics", icon: Target }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20 mb-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href={`/dashboard/${params.storeId}/${params.branchId}`}>
                                <Button variant="outline" size="sm">
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Dashboard
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports & Analytics</h1>
                                <p className="text-gray-600">Business insights and performance metrics</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <select 
                                    value={selectedPeriod} 
                                    onChange={(e) => setSelectedPeriod(e.target.value)}
                                    disabled={fetching}
                                    className="bg-white/80 border border-gray-200 rounded-xl pl-10 pr-8 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed min-w-[160px] appearance-none cursor-pointer"
                                >
                                    <option value="today">Today</option>
                                    <option value="yesterday">Yesterday</option>
                                    <option value="this week">This Week</option>
                                    <option value="last week">Last Week</option>
                                    <option value="this month">This Month</option>
                                    <option value="last month">Last Month</option>
                                    <option value="this year">This Year</option>
                                    <option value="last year">Last Year</option>
                                </select>
                                {fetching ? (
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                                ) : (
                                    <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                )}
                            </div>
                            <button 
                                onClick={exportToCSV}
                                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2"
                            >
                                <Download className="w-4 h-4" />
                                Export CSV
                            </button>
                        </div>
                    </div>
                </div>

                {/* Report Navigation */}
                <div className="bg-white/80 backdrop-blur-md rounded-2xl p-4 border border-white/20 mb-6">
                    <div className="flex flex-wrap gap-2">
                        {reportTypes.map(report => {
                            const Icon = report.icon;
                            return (
                                <button key={report.id} onClick={() => setSelectedReport(report.id)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${selectedReport === report.id ? 'bg-blue-500 text-white' : 'bg-white/60 text-gray-700 hover:bg-white/80'}`}>
                                    <Icon className="w-4 h-4" />
                                    {report.name}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                        className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                <DollarSign className="w-6 h-6 text-green-600" />
                            </div>
                            <div className={`flex items-center text-sm font-medium ${currentData.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {currentData.growth >= 0 ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownRight className="w-4 h-4 mr-1" />}
                                {Math.abs(currentData.growth)}%
                            </div>
                        </div>
                        <div className={`text-3xl font-bold text-gray-900 mb-1 transition-opacity ${fetching ? 'opacity-50' : 'opacity-100'}`}>
                            ₵{currentData.revenue.toLocaleString()}
                        </div>
                        <p className="text-gray-600 text-sm">Revenue ({selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1)})</p>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                        className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <Utensils className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="flex items-center text-green-600 text-sm font-medium">
                                <TrendingUp className="w-4 h-4 mr-1" />
                                12%
                            </div>
                        </div>
                        <div className={`text-3xl font-bold text-gray-900 mb-1 transition-opacity ${fetching ? 'opacity-50' : 'opacity-100'}`}>
                            {currentData.orders}
                        </div>
                        <p className="text-gray-600 text-sm">Orders ({selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1)})</p>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                        className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                <Users className="w-6 h-6 text-purple-600" />
                            </div>
                            <div className="flex items-center text-green-600 text-sm font-medium">
                                <ArrowUpRight className="w-4 h-4 mr-1" />
                                8%
                            </div>
                        </div>
                        <div className={`text-3xl font-bold text-gray-900 mb-1 transition-opacity ${fetching ? 'opacity-50' : 'opacity-100'}`}>
                            {currentData.customers}
                        </div>
                        <p className="text-gray-600 text-sm">Customers ({selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1)})</p>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                        className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                <Target className="w-6 h-6 text-orange-600" />
                            </div>
                            <div className="flex items-center text-green-600 text-sm font-medium">
                                <TrendingUp className="w-4 h-4 mr-1" />
                                5%
                            </div>
                        </div>
                        <div className={`text-3xl font-bold text-gray-900 mb-1 transition-opacity ${fetching ? 'opacity-50' : 'opacity-100'}`}>
                            ₵{currentData.avgOrder?.toFixed(2) || '0.00'}
                        </div>
                        <p className="text-gray-600 text-sm">Avg Order ({selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1)})</p>
                    </motion.div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Sales Chart */}
                        {selectedReport === "overview" && (
                            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                                className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                                <h3 className="text-xl font-bold text-gray-900 mb-6">Revenue Trend</h3>
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={chartData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip formatter={(value) => [`₵${value}`, 'Revenue']} />
                                            <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </motion.div>
                        )}

                        {/* Menu Performance - Full View */}
                        {selectedReport === "menu" && (
                            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                                className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                                <h3 className="text-xl font-bold text-gray-900 mb-6">Complete Menu Performance</h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-200">
                                                <th className="text-left py-3 px-4 font-semibold text-gray-900">Rank</th>
                                                <th className="text-left py-3 px-4 font-semibold text-gray-900">Item</th>
                                                <th className="text-right py-3 px-4 font-semibold text-gray-900">Quantity</th>
                                                <th className="text-right py-3 px-4 font-semibold text-gray-900">Revenue</th>
                                                <th className="text-right py-3 px-4 font-semibold text-gray-900">Profit</th>
                                                <th className="text-right py-3 px-4 font-semibold text-gray-900">Rating</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {topItems.map((item, index) => (
                                                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                                                    <td className="py-3 px-4">
                                                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                                                            {index + 1}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <div>
                                                            <p className="font-medium text-gray-900">{item.name}</p>
                                                            <p className="text-sm text-gray-600">{item.category}</p>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4 text-right font-medium text-gray-900">{item.quantity}</td>
                                                    <td className="py-3 px-4 text-right font-semibold text-gray-900">₵{item.revenue.toFixed(2)}</td>
                                                    <td className="py-3 px-4 text-right font-medium text-green-600">₵{item.profit?.toFixed(2) || '0.00'}</td>
                                                    <td className="py-3 px-4 text-right">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                                                            <span className="font-medium text-gray-900">{item.rating.toFixed(1)}</span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        )}

                        {/* Top Menu Items */}
                        {(selectedReport === "overview") && (
                            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                                className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                                <h3 className="text-xl font-bold text-gray-900 mb-6">Top Performing Items</h3>
                                <div className="space-y-4">
                                    {topItems.length > 0 ? topItems.map((item, index) => (
                                        <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-white/50 to-gray-50/50 rounded-xl border border-white/30">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold">
                                                    {index + 1}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900">{item.name}</p>
                                                    <p className="text-gray-600 text-sm">{item.category} • {item.quantity} sold</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-gray-900">₵{item.revenue.toFixed(2)}</p>
                                                <div className="flex items-center gap-2">
                                                    <div className="flex items-center gap-1">
                                                        <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                                        <span className="text-xs text-gray-600">{item.rating.toFixed(1)}</span>
                                                    </div>
                                                    <div className={`flex items-center text-xs font-medium ${item.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {item.growth >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                                        {Math.abs(item.growth)}%
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="text-center py-8 text-gray-500">
                                            <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                            <p>No sales data available for this period</p>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}

                        {/* Staff Performance */}
                        {(selectedReport === "overview" || selectedReport === "staff") && (
                            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                                className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                                <h3 className="text-xl font-bold text-gray-900 mb-6">Staff Performance</h3>
                                <div className="space-y-4">
                                    {staffPerformance.length > 0 ? staffPerformance.map((staff, index) => (
                                        <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-white/50 to-gray-50/50 rounded-xl border border-white/30">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold">
                                                    {staff.name.split(' ').map((n: string) => n[0]).join('')}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900">{staff.name}</p>
                                                    <p className="text-gray-600 text-sm">{staff.role} • {Math.round(staff.hoursWorked)}h worked</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-gray-900">₵{staff.revenue.toFixed(2)}</p>
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <span>{staff.orders} orders</span>
                                                    <div className="flex items-center gap-1">
                                                        <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                                        <span>{staff.customerRating.toFixed(1)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="text-center py-8 text-gray-500">
                                            <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                            <p>No staff performance data available</p>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}

                        {/* Sales Report */}
                        {selectedReport === "sales" && (
                            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                                className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                                <h3 className="text-xl font-bold text-gray-900 mb-6">Sales Analysis</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                    <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                                        <div className="flex items-center gap-3 mb-2">
                                            <DollarSign className="w-8 h-8 text-green-600" />
                                            <div>
                                                <p className="text-green-800 font-semibold">Total Revenue</p>
                                                <p className="text-2xl font-bold text-green-900">₵{currentData.revenue.toLocaleString()}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Package className="w-8 h-8 text-blue-600" />
                                            <div>
                                                <p className="text-blue-800 font-semibold">Items Sold</p>
                                                <p className="text-2xl font-bold text-blue-900">{currentData.items}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={salesBreakdown}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={false}
                                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                                outerRadius={80}
                                                fill="#8884d8"
                                                dataKey="value"
                                            >
                                                {salesBreakdown.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                                ))}
                                            </Pie>
                                            <Tooltip formatter={(value) => [`₵${value}`, 'Revenue']} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </motion.div>
                        )}

                        {/* Customer Analytics */}
                        {selectedReport === "customers" && (
                            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                                className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                                <h3 className="text-xl font-bold text-gray-900 mb-6">Customer Analytics</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                    <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                                        <Users className="w-8 h-8 text-purple-600 mb-2" />
                                        <p className="text-purple-800 font-semibold">Total Customers</p>
                                        <p className="text-2xl font-bold text-purple-900">{currentData.customers}</p>
                                    </div>
                                    <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-200">
                                        <Target className="w-8 h-8 text-orange-600 mb-2" />
                                        <p className="text-orange-800 font-semibold">Avg Spend</p>
                                        <p className="text-2xl font-bold text-orange-900">₵{currentData.avgOrder?.toFixed(2) || '0.00'}</p>
                                    </div>
                                    <div className="p-4 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl border border-teal-200">
                                        <Star className="w-8 h-8 text-teal-600 mb-2" />
                                        <p className="text-teal-800 font-semibold">Satisfaction</p>
                                        <p className="text-2xl font-bold text-teal-900">4.7/5</p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="p-4 bg-gray-50 rounded-xl">
                                        <h4 className="font-semibold text-gray-900 mb-2">Customer Insights</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">New Customers:</span>
                                                <span className="font-medium text-gray-900">{Math.round(currentData.customers * 0.3)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Returning Customers:</span>
                                                <span className="font-medium text-gray-900">{Math.round(currentData.customers * 0.7)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Peak Hour Visits:</span>
                                                <span className="font-medium text-gray-900">7-8 PM</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Avg Visit Duration:</span>
                                                <span className="font-medium text-gray-900">45 min</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Quick Stats */}
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                            className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Stats</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">Items Sold:</span>
                                    <span className="font-bold text-gray-900">{currentData.items}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">Avg Order Time:</span>
                                    <span className="font-bold text-gray-900">14.2m</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">Customer Rating:</span>
                                    <div className="flex items-center gap-1">
                                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                        <span className="font-bold text-gray-900">4.7</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">Table Turnover:</span>
                                    <span className="font-bold text-gray-900">2.3x</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Goals */}
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                            className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Daily Goals</h3>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-gray-700">Revenue Goal</span>
                                        <span className="font-medium">82%</span>
                                    </div>
                                    <div className="w-full bg-white/60 rounded-full h-2">
                                        <div className="bg-blue-500 h-2 rounded-full" style={{width: '82%'}}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-gray-700">Orders Goal</span>
                                        <span className="font-medium">95%</span>
                                    </div>
                                    <div className="w-full bg-white/60 rounded-full h-2">
                                        <div className="bg-green-500 h-2 rounded-full" style={{width: '95%'}}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-gray-700">Customer Goal</span>
                                        <span className="font-medium">78%</span>
                                    </div>
                                    <div className="w-full bg-white/60 rounded-full h-2">
                                        <div className="bg-purple-500 h-2 rounded-full" style={{width: '78%'}}></div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Alerts */}
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                            className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Alerts & Insights</h3>
                            <div className="space-y-3">
                                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                                    <div className="flex items-center gap-2 mb-1">
                                        <TrendingUp className="w-4 h-4 text-green-600" />
                                        <span className="font-medium text-green-800">Revenue Up</span>
                                    </div>
                                    <p className="text-green-700 text-sm">Revenue increased 12% vs yesterday</p>
                                </div>
                                <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Clock className="w-4 h-4 text-yellow-600" />
                                        <span className="font-medium text-yellow-800">Peak Hours</span>
                                    </div>
                                    <p className="text-yellow-700 text-sm">Busiest time: 7-8 PM (45 orders)</p>
                                </div>
                                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Award className="w-4 h-4 text-blue-600" />
                                        <span className="font-medium text-blue-800">Top Server</span>
                                    </div>
                                    <p className="text-blue-700 text-sm">Alice leads with $4,890 in sales</p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
}