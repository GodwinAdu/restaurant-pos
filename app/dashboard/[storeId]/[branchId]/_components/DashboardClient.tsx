"use client"

import { Button } from "@/components/ui/button";
import { 
    Users, 
    Utensils, 
    ChefHat, 
    BarChart3, 
    DollarSign,
    TrendingUp,
    Clock,
    Bell,
    Settings,
    Eye,
    ArrowUpRight,
    ArrowDownRight,
    Activity,
    Zap,
    Target,
    LogOut
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { getDashboardStats } from "@/lib/actions/dashboard.actions";
import BranchSwitcher from "./BranchSwitcher";
import CreateBranchModal from "./CreateBranchModal";
import BillingBanner from "./BillingBanner";
import PermissionGate from "@/components/PermissionGate";
import { PERMISSIONS } from "@/lib/permissions";

interface DashboardClientProps {
    params: {
        storeId: string;
        branchId: string;
    };
    user: any;
}

export default function DashboardClient({ params, user }: DashboardClientProps) {
    const [dashboardData, setDashboardData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const data = await getDashboardStats(params.branchId);
                setDashboardData(data);
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [params.branchId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    if (!dashboardData) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-600">Failed to load dashboard data</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            {/* Modern Header */}
            <div className="bg-white/80 backdrop-blur-md border-b border-white/20 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center">
                                <ChefHat className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Restaurant Dashboard</h1>
                                <p className="text-gray-600">Welcome back, {user.fullName}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <PermissionGate user={user} requiredPermissions={[PERMISSIONS.MANAGE_BRANCHES]}>
                                <BranchSwitcher storeId={params.storeId} currentBranchId={params.branchId} />
                                <CreateBranchModal storeId={params.storeId} />
                            </PermissionGate>
                            <Button variant="outline" size="sm" className="relative">
                                <Bell className="w-4 h-4 mr-2" />
                                Notifications
                                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
                            </Button>
                            <PermissionGate user={user} requiredPermissions={[PERMISSIONS.VIEW_KITCHEN]}>
                                <Link href={`/kitchen/${params.storeId}/${params.branchId}`}>
                                    <Button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700">
                                        <ChefHat className="w-4 h-4 mr-2" />
                                        Kitchen
                                    </Button>
                                </Link>
                            </PermissionGate>
                            <PermissionGate user={user} requiredPermissions={[PERMISSIONS.USE_POS]}>
                                <Link href={`/pos/${params.storeId}/${params.branchId}`}>
                                    <Button className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700">
                                        <Utensils className="w-4 h-4 mr-2" />
                                        Open POS
                                    </Button>
                                </Link>
                            </PermissionGate>
                            <PermissionGate user={user} requiredPermissions={[PERMISSIONS.VIEW_SETTINGS]}>
                                <Link href={`/dashboard/${params.storeId}/${params.branchId}/settings`}>
                                    <Button variant="outline" size="sm">
                                        <Settings className="w-4 h-4" />
                                    </Button>
                                </Link>
                            </PermissionGate>
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={async () => {
                                    const { signOut } = await import("@/lib/actions/auth.actions");
                                    await signOut();
                                }}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                                <LogOut className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Billing Banner */}
                <PermissionGate user={user} requiredPermissions={[PERMISSIONS.VIEW_BILLING]}>
                    <BillingBanner storeId={params.storeId} />
                </PermissionGate>
                {/* Key Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <motion.div 
                        className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <Utensils className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="flex items-center text-green-600 text-sm font-medium">
                                <ArrowUpRight className="w-4 h-4 mr-1" />
                                +{dashboardData.orders.change}%
                            </div>
                        </div>
                        <div className="text-3xl font-bold text-gray-900 mb-1">{dashboardData.orders.today}</div>
                        <p className="text-gray-600 text-sm">Today's Orders</p>
                        <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-blue-600 h-2 rounded-full" style={{width: '75%'}}></div>
                        </div>
                    </motion.div>

                    <motion.div 
                        className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                <DollarSign className="w-6 h-6 text-green-600" />
                            </div>
                            <div className="flex items-center text-green-600 text-sm font-medium">
                                <ArrowUpRight className="w-4 h-4 mr-1" />
                                +{dashboardData.revenue.change}%
                            </div>
                        </div>
                        <div className="text-3xl font-bold text-gray-900 mb-1">${dashboardData.revenue.today.toLocaleString()}</div>
                        <p className="text-gray-600 text-sm">Today's Revenue</p>
                        <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-green-600 h-2 rounded-full" style={{width: '85%'}}></div>
                        </div>
                    </motion.div>

                    <motion.div 
                        className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                <Clock className="w-6 h-6 text-orange-600" />
                            </div>
                            <div className="flex items-center text-red-600 text-sm font-medium">
                                <ArrowDownRight className="w-4 h-4 mr-1" />
                                -3min
                            </div>
                        </div>
                        <div className="text-3xl font-bold text-gray-900 mb-1">{dashboardData.orders.today}</div>
                        <p className="text-gray-600 text-sm">Active Orders</p>
                        <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-orange-600 h-2 rounded-full" style={{width: '60%'}}></div>
                        </div>
                    </motion.div>

                    <motion.div 
                        className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                <Users className="w-6 h-6 text-purple-600" />
                            </div>
                            <div className="flex items-center text-green-600 text-sm font-medium">
                                <Target className="w-4 h-4 mr-1" />
                                {Math.round(dashboardData.tables.occupancyRate)}%
                            </div>
                        </div>
                        <div className="text-3xl font-bold text-gray-900 mb-1">{dashboardData.tables.occupied}/{dashboardData.tables.total}</div>
                        <p className="text-gray-600 text-sm">Table Occupancy</p>
                        <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-purple-600 h-2 rounded-full" style={{width: `${dashboardData.tables.occupancyRate}%`}}></div>
                        </div>
                    </motion.div>
                </div>

                {/* Main Dashboard Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Charts & Analytics */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Performance Overview */}
                        <motion.div 
                            className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 }}
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-semibold text-gray-900">Performance Overview</h3>
                                <Button variant="outline" size="sm">
                                    <Eye className="w-4 h-4 mr-2" />
                                    View Details
                                </Button>
                            </div>
                            
                            <div className="grid grid-cols-3 gap-6 mb-6">
                                <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                                    <div className="text-2xl font-bold text-blue-600">{dashboardData.performance?.avgOrderTime || 14}min</div>
                                    <p className="text-blue-700 text-sm">Avg Order Time</p>
                                </div>
                                <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                                    <div className="text-2xl font-bold text-green-600">{dashboardData.performance?.customerSatisfaction || 4.8}</div>
                                    <p className="text-green-700 text-sm">Customer Rating</p>
                                </div>
                                <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
                                    <div className="text-2xl font-bold text-purple-600">{dashboardData.staff.active}</div>
                                    <p className="text-purple-700 text-sm">Staff On Duty</p>
                                </div>
                            </div>

                            {/* Revenue Chart */}
                            <div className="h-64 bg-gradient-to-br from-white to-gray-50 rounded-xl p-4 border border-gray-200">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="font-semibold text-gray-700">Weekly Revenue</h4>
                                    <div className="text-sm text-gray-500">Last 7 days</div>
                                </div>
                                <div className="h-48">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={dashboardData.performance?.weeklyRevenue || []}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="day" />
                                            <YAxis />
                                            <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                                            <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </motion.div>

                        {/* Popular Items */}
                        <motion.div 
                            className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6 }}
                        >
                            <h3 className="text-xl font-semibold text-gray-900 mb-6">Popular Items Today</h3>
                            <div className="space-y-4">
                                {dashboardData.popularItems.length > 0 ? dashboardData.popularItems.map((item: any, index: number) => (
                                    <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-white/50 to-gray-50/50 rounded-xl border border-white/30">
                                        <div className="flex items-center space-x-4">
                                            <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-xl flex items-center justify-center text-white font-bold">
                                                {index + 1}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-900">{item.name}</p>
                                                <p className="text-gray-600 text-sm">{item.quantity} orders</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center text-green-600 font-medium">
                                            <DollarSign className="w-4 h-4 mr-1" />
                                            ${item.revenue.toFixed(2)}
                                        </div>
                                    </div>
                                )) : (
                                    <div className="text-center py-8 text-gray-500">
                                        <Utensils className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                        <p>No orders today yet</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>

                    {/* Right Column - Quick Actions & Activity */}
                    <div className="space-y-6">
                        {/* Quick Actions */}
                        <motion.div 
                            className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.7 }}
                        >
                            <h3 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <PermissionGate user={user} requiredPermissions={[PERMISSIONS.VIEW_MENU]}>
                                    <Link href={`/dashboard/${params.storeId}/${params.branchId}/menu`}>
                                        <Button variant="outline" className="w-full h-16 flex-col space-y-2 hover:bg-orange-50 hover:border-orange-200">
                                            <Utensils className="w-5 h-5" />
                                            <span className="text-xs">Menu</span>
                                        </Button>
                                    </Link>
                                </PermissionGate>
                                <PermissionGate user={user} requiredPermissions={[PERMISSIONS.VIEW_TABLES]}>
                                    <Link href={`/dashboard/${params.storeId}/${params.branchId}/tables`}>
                                        <Button variant="outline" className="w-full h-16 flex-col space-y-2 hover:bg-blue-50 hover:border-blue-200">
                                            <Users className="w-5 h-5" />
                                            <span className="text-xs">Tables</span>
                                        </Button>
                                    </Link>
                                </PermissionGate>
                                <PermissionGate user={user} requiredPermissions={[PERMISSIONS.VIEW_STAFF]}>
                                    <Link href={`/dashboard/${params.storeId}/${params.branchId}/staff`}>
                                        <Button variant="outline" className="w-full h-16 flex-col space-y-2 hover:bg-green-50 hover:border-green-200">
                                            <Users className="w-5 h-5" />
                                            <span className="text-xs">Staff</span>
                                        </Button>
                                    </Link>
                                </PermissionGate>
                                <PermissionGate user={user} requiredPermissions={[PERMISSIONS.VIEW_REPORTS]}>
                                    <Link href={`/dashboard/${params.storeId}/${params.branchId}/reports`}>
                                        <Button variant="outline" className="w-full h-16 flex-col space-y-2 hover:bg-purple-50 hover:border-purple-200">
                                            <BarChart3 className="w-5 h-5" />
                                            <span className="text-xs">Reports</span>
                                        </Button>
                                    </Link>
                                </PermissionGate>
                            </div>
                        </motion.div>

                        {/* Recent Activity */}
                        <motion.div 
                            className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.8 }}
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-semibold text-gray-900">Recent Activity</h3>
                                <Activity className="w-5 h-5 text-gray-400" />
                            </div>
                            <div className="space-y-4">
                                {dashboardData.recentOrders.length > 0 ? dashboardData.recentOrders.map((order: any, index: number) => (
                                    <div key={index} className="flex items-start space-x-3 p-3 rounded-xl hover:bg-white/50 transition-colors">
                                        <div className={`w-2 h-2 rounded-full mt-2 ${
                                            order.status === 'completed' ? 'bg-green-500' :
                                            order.status === 'preparing' ? 'bg-yellow-500' :
                                            order.status === 'pending' ? 'bg-blue-500' : 'bg-gray-500'
                                        }`}></div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-gray-900">
                                                Order #{order.orderNumber}{order.tableId ? ` - Table ${order.tableId}` : ''}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                ${order.total.toFixed(2)} • {new Date(order.createdAt).toLocaleTimeString()}
                                            </p>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="text-center py-8 text-gray-500">
                                        <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                        <p>No recent activity</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>

                        {/* System Status */}
                        <motion.div 
                            className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200 shadow-lg"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.9 }}
                        >
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center">
                                    <Zap className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-green-900">System Status</h3>
                                    <p className="text-green-700 text-sm">All systems operational</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-green-700">POS System</span>
                                    <span className="text-green-600 font-medium">Online</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-green-700">Kitchen Display</span>
                                    <span className="text-green-600 font-medium">Connected</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-green-700">Payment Gateway</span>
                                    <span className="text-green-600 font-medium">Active</span>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
}