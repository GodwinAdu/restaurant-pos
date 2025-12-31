"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User } from "@/lib/types";
import { 
    Clock, Bell, AlertTriangle, CheckCircle, XCircle, Pause, Play, RotateCcw, 
    ChefHat, Utensils, Timer, Zap, Users, Package, Settings, Volume2, VolumeX,
    Thermometer, Flame, Snowflake, Coffee, Pizza, IceCream, Filter, SortAsc,
    Eye, MoreVertical, Printer, MessageSquare, Star, TrendingUp, BarChart3, ArrowLeft
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getKitchenOrders, updateOrderStatus as updateOrderStatusDB, updateItemStatus as updateItemStatusDB, getKitchenStats } from "@/lib/actions/kitchen.actions";

interface KitchenClientProps {
    params: { storeId: string; branchId: string; };
    user: User;
}

interface KitchenOrder {
    id: string; items: KitchenItem[]; tableNumber?: number; customerName?: string;
    orderType: 'dine-in' | 'takeout' | 'delivery'; priority: 'normal' | 'high' | 'urgent';
    status: 'new' | 'acknowledged' | 'preparing' | 'ready' | 'served' | 'delayed';
    timestamp: Date; estimatedTime: number; actualTime?: number; notes?: string;
    server: string; totalItems: number; specialInstructions?: string[];
}

interface KitchenItem {
    id: string; name: string; quantity: number; category: string;
    cookTime: number; temperature?: string; modifications?: string[];
    status: 'pending' | 'cooking' | 'ready' | 'delayed'; station: string;
    allergens?: string[]; spiceLevel?: number;
}

interface KitchenStation {
    id: string; name: string; type: 'grill' | 'fryer' | 'salad' | 'dessert' | 'beverage' | 'pizza';
    orders: string[]; capacity: number; currentLoad: number; avgTime: number;
    status: 'active' | 'maintenance' | 'offline'; temperature?: number;
}



const stationIcons: Record<string, any> = {
    grill: Flame, fryer: Thermometer, pizza: Pizza, salad: Utensils, dessert: IceCream, beverage: Coffee
};

export default function KitchenClient({ params, user }: KitchenClientProps) {
    const [orders, setOrders] = useState<any[]>([]);
    const [stations, setStations] = useState<any[]>([]);
    const [selectedStation, setSelectedStation] = useState<string | null>(null);
    const [filterStatus, setFilterStatus] = useState<string>("all");
    const [filterPriority, setFilterPriority] = useState<string>("all");
    const [sortBy, setSortBy] = useState<"time" | "priority" | "table">("time");
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [autoRefresh, setAutoRefresh] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
    const [showSettings, setShowSettings] = useState(false);
    const [showStationModal, setShowStationModal] = useState(false);
    const [stationForm, setStationForm] = useState({
        name: '',
        type: 'grill',
        capacity: 5,
        temperature: 180
    });
    const [kitchenSettings, setKitchenSettings] = useState({
        soundVolume: 0.7,
        autoAcceptOrders: false,
        showTimers: true,
        compactView: false,
        orderTimeout: 30,
        stationAlerts: true,
        temperatureAlerts: true,
        notificationTypes: {
            newOrder: true,
            orderReady: true,
            orderDelayed: true,
            stationOverload: true
        }
    });

    const handleCreateStation = async () => {
        try {
            const { createKitchenStation } = await import("@/lib/actions/kitchen.actions");
            await createKitchenStation({
                branchId: params.branchId,
                storeId: params.storeId,
                ...stationForm
            });
            
            const { getKitchenStations } = await import("@/lib/actions/kitchen.actions");
            const stationsData = await getKitchenStations(params.branchId);
            setStations(stationsData);
            
            setShowStationModal(false);
            setStationForm({ name: '', type: 'grill', capacity: 5, temperature: 180 });
        } catch (error) {
            console.error("Error creating station:", error);
        }
    };
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const fetchKitchenData = async () => {
            try {
                const { getKitchenStations, updateStationLoad } = await import("@/lib/actions/kitchen.actions");
                const { getKitchenSettings } = await import("@/lib/actions/kitchen-settings.actions");
                
                await updateStationLoad(params.branchId);
                const [stationsData, ordersData, statsData, settingsData] = await Promise.all([
                    getKitchenStations(params.branchId),
                    getKitchenOrders(params.branchId),
                    getKitchenStats(params.branchId),
                    getKitchenSettings(params.branchId)
                ]);
                
                setStations(stationsData);
                setOrders(ordersData);
                setStats(statsData);
                setKitchenSettings(settingsData);
            } catch (error) {
                console.error("Error fetching kitchen data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchKitchenData();
    }, [params.branchId]);

    useEffect(() => {
        if (!autoRefresh) return;
        const interval = setInterval(async () => {
            try {
                const { getKitchenStations, updateStationLoad } = await import("@/lib/actions/kitchen.actions");
                
                await updateStationLoad(params.branchId);
                const [ordersData, stationsData] = await Promise.all([
                    getKitchenOrders(params.branchId),
                    getKitchenStations(params.branchId)
                ]);
                
                setOrders(ordersData);
                setStations(stationsData);
            } catch (error) {
                console.error("Error refreshing data:", error);
            }
        }, 30000);
        return () => clearInterval(interval);
    }, [autoRefresh, params.branchId]);

    const filteredOrders = orders
        .filter(order => filterStatus === "all" || order.status === filterStatus)
        .filter(order => filterPriority === "all" || (order.priority || 'normal') === filterPriority)
        .filter(order => !selectedStation || order.items?.some((item: any) => (item.station || 'general') === selectedStation))
        .sort((a, b) => {
            if (sortBy === "priority") {
                const priorityOrder = { urgent: 3, high: 2, normal: 1 };
                return (priorityOrder[b.priority as keyof typeof priorityOrder] || 1) - (priorityOrder[a.priority as keyof typeof priorityOrder] || 1);
            }
            if (sortBy === "table") return (a.tableNumber || 0) - (b.tableNumber || 0);
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        });

    const updateOrderStatus = async (orderId: string, status: string) => {
        try {
            await updateOrderStatusDB(orderId, status);
            setOrders(prev => prev.map(order => {
                if (order._id === orderId) {
                    return { ...order, status };
                }
                return order;
            }));
            
            if (soundEnabled && kitchenSettings.notificationTypes.orderReady && status === 'ready') {
                playNotificationSound();
            }
        } catch (error) {
            console.error("Error updating order status:", error);
        }
    };

    const updateItemStatus = async (orderId: string, itemIndex: number, status: string) => {
        try {
            await updateItemStatusDB(orderId, itemIndex, status);
            setOrders(prev => prev.map(order => {
                if (order._id === orderId) {
                    const updatedItems = [...order.items];
                    updatedItems[itemIndex] = { ...updatedItems[itemIndex], status };
                    const allReady = updatedItems.every((item: any) => item.status === 'ready');
                    return {
                        ...order,
                        items: updatedItems,
                        status: allReady ? 'ready' : order.status
                    };
                }
                return order;
            }));
        } catch (error) {
            console.error("Error updating item status:", error);
        }
    };

    const getOrderElapsedTime = (order: any) => {
        return Math.floor((currentTime.getTime() - new Date(order.createdAt).getTime()) / 60000);
    };

    const playNotificationSound = () => {
        if (!soundEnabled || kitchenSettings.soundVolume === 0) return;
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
        
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(kitchenSettings.soundVolume, audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    };

    const getOrderUrgency = (order: any) => {
        const elapsed = getOrderElapsedTime(order);
        const estimatedTime = order.estimatedTime || 15;
        const timeout = kitchenSettings.orderTimeout || 30;
        if ((order.priority || 'normal') === 'urgent' || elapsed > timeout) return 'critical';
        if ((order.priority || 'normal') === 'high' || elapsed > timeout * 0.8) return 'warning';
        return 'normal';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-amber-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-white">Loading kitchen orders...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-amber-900 p-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Link href={`/dashboard/${params.storeId}/${params.branchId}`}>
                                    <Button variant="outline" size="sm" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Dashboard
                                    </Button>
                                </Link>
                                <div>
                                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                                        <ChefHat className="w-8 h-8" />
                                        Kitchen Display System
                                    </h1>
                                    <p className="text-white/70">Chef {user.fullName} • {filteredOrders.length} active orders</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="bg-blue-500/20 px-4 py-2 rounded-lg border border-blue-500/30">
                                    <div className="flex items-center gap-2 text-blue-400">
                                        <Clock className="w-4 h-4" />
                                        <span className="text-sm font-medium">{currentTime.toLocaleTimeString()}</span>
                                    </div>
                                </div>
                                <button onClick={() => setSoundEnabled(!soundEnabled)} className={`p-2 rounded-lg transition-all ${soundEnabled && kitchenSettings.notificationTypes.newOrder ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                    {soundEnabled && kitchenSettings.notificationTypes.newOrder ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                                </button>
                                <button onClick={() => setAutoRefresh(!autoRefresh)} className={`p-2 rounded-lg transition-all ${autoRefresh ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-500/20 text-gray-400'}`}>
                                    {autoRefresh ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                                </button>
                                <button onClick={() => setShowSettings(!showSettings)} className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-all">
                                    <Settings className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Kitchen Stations Overview */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="mb-6">
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <h2 className="text-xl font-bold text-white mb-4">Station Status</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            {stations.length === 0 ? (
                                <div className="col-span-full text-center py-8">
                                    <ChefHat className="w-12 h-12 mx-auto mb-4 text-white/50" />
                                    <h3 className="text-lg font-bold text-white mb-2">No Kitchen Stations</h3>
                                    <p className="text-white/70 mb-4">Create stations to organize your kitchen workflow</p>
                                    <button 
                                        onClick={() => setShowStationModal(true)}
                                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-all"
                                    >
                                        Add First Station
                                    </button>
                                </div>
                            ) : stations.map((station) => {
                                const Icon = stationIcons[station.type] || Utensils;
                                const loadPercentage = (station.currentLoad / station.capacity) * 100;
                                return (
                                    <motion.button key={station._id} onClick={() => setSelectedStation(selectedStation === station.type ? null : station.type)}
                                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                        className={`p-4 rounded-xl border transition-all ${
                                            selectedStation === station.type ? 'bg-purple-500/30 border-purple-500' :
                                            station.status === 'active' ? 'bg-green-500/20 border-green-500/30 hover:bg-green-500/30' :
                                            'bg-red-500/20 border-red-500/30'
                                        }`}>
                                        <div className="flex items-center justify-between mb-2">
                                            <Icon className="w-5 h-5 text-white" />
                                            <span className={`text-xs px-2 py-1 rounded-full ${
                                                kitchenSettings.stationAlerts && loadPercentage > 80 ? 'bg-red-500/20 text-red-300 animate-pulse' :
                                                loadPercentage > 80 ? 'bg-red-500/20 text-red-300' :
                                                loadPercentage > 60 ? 'bg-yellow-500/20 text-yellow-300' :
                                                'bg-green-500/20 text-green-300'
                                            }`}>
                                                {station.currentLoad}/{station.capacity}
                                            </span>
                                        </div>
                                        <h3 className="text-white font-medium text-sm mb-1">{station.name}</h3>
                                        <div className="flex items-center justify-between text-xs text-white/60">
                                            <span>{station.avgTime}m avg</span>
                                            {station.temperature && kitchenSettings.temperatureAlerts && (
                                                <span className={station.temperature > 250 ? 'text-red-300' : 'text-white/60'}>
                                                    {station.temperature}°
                                                </span>
                                            )}
                                        </div>
                                        <div className="w-full bg-white/20 rounded-full h-1 mt-2">
                                            <div className={`h-1 rounded-full transition-all ${
                                                loadPercentage > 80 ? 'bg-red-500' :
                                                loadPercentage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                                            }`} style={{ width: `${loadPercentage}%` }} />
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>
                </motion.div>

                {/* Filters and Controls */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="mb-6">
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="flex items-center gap-2">
                                <Filter className="w-4 h-4 text-white/70" />
                                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
                                    className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm">
                                    <option value="all">All Status</option>
                                    <option value="new">New</option>
                                    <option value="acknowledged">Acknowledged</option>
                                    <option value="preparing">Preparing</option>
                                    <option value="ready">Ready</option>
                                    <option value="delayed">Delayed</option>
                                </select>
                            </div>
                            <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}
                                className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm">
                                <option value="all">All Priority</option>
                                <option value="urgent">Urgent</option>
                                <option value="high">High</option>
                                <option value="normal">Normal</option>
                            </select>
                            <div className="flex items-center gap-2">
                                <SortAsc className="w-4 h-4 text-white/70" />
                                <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}
                                    className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm">
                                    <option value="time">Sort by Time</option>
                                    <option value="priority">Sort by Priority</option>
                                    <option value="table">Sort by Table</option>
                                </select>
                            </div>
                            {selectedStation && (
                                <div className="bg-purple-500/20 px-3 py-2 rounded-lg border border-purple-500/30">
                                    <span className="text-purple-300 text-sm">Filtered by: {stations.find(s => s.id === selectedStation)?.name}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* Orders Grid */}
                <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${kitchenSettings.compactView ? 'xl:grid-cols-5 2xl:grid-cols-6' : ''}`}>
                    <AnimatePresence>
                        {filteredOrders.map((order, index) => {
                            const urgency = getOrderUrgency(order);
                            const elapsedTime = getOrderElapsedTime(order);
                            
                            return (
                                <motion.div key={order.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: index * 0.05 }}
                                    className={`rounded-2xl ${kitchenSettings.compactView ? 'p-3' : 'p-4'} border-2 transition-all cursor-pointer ${
                                        urgency === 'critical' ? 'bg-red-500/20 border-red-500 animate-pulse' :
                                        urgency === 'warning' ? 'bg-yellow-500/20 border-yellow-500' :
                                        order.status === 'ready' ? 'bg-green-500/20 border-green-500' :
                                        order.status === 'preparing' ? 'bg-blue-500/20 border-blue-500' :
                                        'bg-white/10 border-white/20'
                                    }`}
                                    onClick={() => setSelectedOrder(order)}>
                                    
                                    {/* Order Header */}
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-white">{order.orderNumber}</h3>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                (order.priority || 'normal') === 'urgent' ? 'bg-red-500 text-white' :
                                                (order.priority || 'normal') === 'high' ? 'bg-orange-500 text-white' :
                                                'bg-gray-500 text-white'
                                            }`}>
                                                {(order.priority || 'normal').toUpperCase()}
                                            </span>
                                        </div>
                                        {kitchenSettings.showTimers && (
                                            <div className="flex items-center gap-1">
                                                <Timer className="w-4 h-4 text-white/60" />
                                                <span className={`text-sm font-medium ${
                                                    elapsedTime > kitchenSettings.orderTimeout ? 'text-red-400' : 'text-white/80'
                                                }`}>
                                                    {elapsedTime}m
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Order Info */}
                                    <div className="space-y-2 mb-4">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-white/70">
                                                {order.orderType === 'dine-in' && order.tableNumber ? `Table ${order.tableNumber}` :
                                                 order.orderType === 'takeaway' ? 'Takeaway' : 
                                                 order.orderType === 'delivery' ? 'Delivery' : order.orderType}
                                            </span>
                                            <span className="text-white/70">{order.server || 'Staff'}</span>
                                        </div>
                                        {order.customerName && (
                                            <p className="text-white/80 text-sm">{order.customerName}</p>
                                        )}
                                        <p className="text-white/60 text-xs">{new Date(order.createdAt).toLocaleTimeString()}</p>
                                    </div>

                                    {/* Items */}
                                    <div className="space-y-2 mb-4">
                                        {order.items?.map((item: any, itemIndex: number) => (
                                            <div key={itemIndex} className="flex items-center justify-between p-2 bg-white/5 rounded-lg">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-white font-medium text-sm">{item.quantity}x {item.name}</span>
                                                        <span className={`w-2 h-2 rounded-full ${
                                                            (item.status || 'pending') === 'ready' ? 'bg-green-500' :
                                                            (item.status || 'pending') === 'preparing' ? 'bg-blue-500' :
                                                            (item.status || 'pending') === 'served' ? 'bg-green-500' : 'bg-gray-500'
                                                        }`} />
                                                    </div>
                                                    {item.variations && item.variations.length > 0 && (
                                                        <p className="text-yellow-300 text-xs mt-1">{item.variations.join(', ')}</p>
                                                    )}
                                                    {item.specialInstructions && (
                                                        <p className="text-blue-300 text-xs">{item.specialInstructions}</p>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <button onClick={(e) => { e.stopPropagation(); updateItemStatus(order._id, itemIndex, (item.status || 'pending') === 'ready' ? 'pending' : 'ready'); }}
                                                        className={`p-1 rounded transition-all ${
                                                            (item.status || 'pending') === 'ready' ? 'bg-green-500 text-white' : 'bg-white/20 text-white/60 hover:bg-white/30'
                                                        }`}>
                                                        <CheckCircle className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            </div>
                                        )) || []}
                                    </div>

                                    {/* Special Instructions */}
                                    {order.notes && (
                                        <div className="mb-4 p-2 bg-yellow-500/20 rounded-lg border border-yellow-500/30">
                                            <div className="flex items-center gap-2 mb-1">
                                                <AlertTriangle className="w-4 h-4 text-yellow-400" />
                                                <span className="text-yellow-300 font-medium text-sm">Order Notes</span>
                                            </div>
                                            <p className="text-yellow-200 text-xs">{order.notes}</p>
                                        </div>
                                    )}

                                    {/* Action Buttons */}
                                    <div className="flex gap-2">
                                        {order.status === 'pending' && (
                                            <button onClick={(e) => { 
                                                e.stopPropagation(); 
                                                const newStatus = kitchenSettings.autoAcceptOrders ? 'preparing' : 'confirmed';
                                                updateOrderStatus(order._id, newStatus); 
                                            }}
                                                className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2 px-3 rounded-lg text-sm font-medium transition-all">
                                                {kitchenSettings.autoAcceptOrders ? 'Start Cooking' : 'Confirm'}
                                            </button>
                                        )}
                                        {order.status === 'confirmed' && (
                                            <button onClick={(e) => { e.stopPropagation(); updateOrderStatus(order._id, 'preparing'); }}
                                                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-3 rounded-lg text-sm font-medium transition-all">
                                                Start Cooking
                                            </button>
                                        )}
                                        {order.status === 'preparing' && (
                                            <button onClick={(e) => { e.stopPropagation(); updateOrderStatus(order._id, 'ready'); }}
                                                className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 px-3 rounded-lg text-sm font-medium transition-all">
                                                Mark Ready
                                            </button>
                                        )}
                                        {order.status === 'ready' && (
                                            <button onClick={(e) => { e.stopPropagation(); updateOrderStatus(order._id, 'served'); }}
                                                className="flex-1 bg-purple-500 hover:bg-purple-600 text-white py-2 px-3 rounded-lg text-sm font-medium transition-all">
                                                Served
                                            </button>
                                        )}
                                        <button onClick={(e) => { e.stopPropagation(); console.log('Print ticket', order._id); }}
                                            className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-all">
                                            <Printer className="w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>

                {filteredOrders.length === 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
                            <ChefHat className="w-16 h-16 mx-auto mb-4 text-white/50" />
                            <h3 className="text-xl font-bold text-white mb-2">No Orders Found</h3>
                            <p className="text-white/70">All caught up! No orders match your current filters.</p>
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Settings Modal */}
            <AnimatePresence>
                {showSettings && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={() => setShowSettings(false)}>
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-white/20"
                            onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-white">Kitchen Settings</h2>
                                <button onClick={() => setShowSettings(false)} className="text-white/60 hover:text-white">
                                    <XCircle className="w-5 h-5" />
                                </button>
                            </div>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="text-white text-sm font-medium mb-2 block">Sound Volume</label>
                                    <input type="range" min="0" max="1" step="0.1" value={kitchenSettings.soundVolume}
                                        onChange={(e) => setKitchenSettings(prev => ({ ...prev, soundVolume: parseFloat(e.target.value) }))}
                                        className="w-full" />
                                    <div className="flex justify-between text-xs text-white/60 mt-1">
                                        <span>Silent</span>
                                        <span>Loud</span>
                                    </div>
                                </div>
                                
                                <div className="flex items-center justify-between">
                                    <span className="text-white text-sm">Auto Accept Orders</span>
                                    <button onClick={() => setKitchenSettings(prev => ({ ...prev, autoAcceptOrders: !prev.autoAcceptOrders }))}
                                        className={`w-12 h-6 rounded-full transition-all ${kitchenSettings.autoAcceptOrders ? 'bg-green-500' : 'bg-gray-600'}`}>
                                        <div className={`w-5 h-5 bg-white rounded-full transition-all ${kitchenSettings.autoAcceptOrders ? 'translate-x-6' : 'translate-x-0.5'}`} />
                                    </button>
                                </div>
                                
                                <div className="flex items-center justify-between">
                                    <span className="text-white text-sm">Show Timers</span>
                                    <button onClick={() => setKitchenSettings(prev => ({ ...prev, showTimers: !prev.showTimers }))}
                                        className={`w-12 h-6 rounded-full transition-all ${kitchenSettings.showTimers ? 'bg-green-500' : 'bg-gray-600'}`}>
                                        <div className={`w-5 h-5 bg-white rounded-full transition-all ${kitchenSettings.showTimers ? 'translate-x-6' : 'translate-x-0.5'}`} />
                                    </button>
                                </div>
                                
                                <div className="flex items-center justify-between">
                                    <span className="text-white text-sm">Compact View</span>
                                    <button onClick={() => setKitchenSettings(prev => ({ ...prev, compactView: !prev.compactView }))}
                                        className={`w-12 h-6 rounded-full transition-all ${kitchenSettings.compactView ? 'bg-green-500' : 'bg-gray-600'}`}>
                                        <div className={`w-5 h-5 bg-white rounded-full transition-all ${kitchenSettings.compactView ? 'translate-x-6' : 'translate-x-0.5'}`} />
                                    </button>
                                </div>
                                
                                <div>
                                    <h3 className="text-white text-sm font-medium mb-2">Notifications</h3>
                                    <div className="space-y-2">
                                        {Object.entries(kitchenSettings.notificationTypes).map(([key, value]) => (
                                            <div key={key} className="flex items-center justify-between">
                                                <span className="text-white/80 text-sm capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                                                <button onClick={() => setKitchenSettings(prev => ({
                                                    ...prev,
                                                    notificationTypes: { ...prev.notificationTypes, [key]: !value }
                                                }))}
                                                    className={`w-10 h-5 rounded-full transition-all ${value ? 'bg-green-500' : 'bg-gray-600'}`}>
                                                    <div className={`w-4 h-4 bg-white rounded-full transition-all ${value ? 'translate-x-5' : 'translate-x-0.5'}`} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                <div className="flex gap-2">
                                    <button onClick={playNotificationSound}
                                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-all">
                                        Test Sound
                                    </button>
                                    <button onClick={async () => {
                                        try {
                                            const { updateKitchenSettings } = await import("@/lib/actions/kitchen-settings.actions");
                                            await updateKitchenSettings(params.branchId, kitchenSettings);
                                        } catch (error) {
                                            console.error('Failed to save settings:', error);
                                        }
                                    }}
                                        className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition-all">
                                        Save
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Station Creation Modal */}
            <AnimatePresence>
                {showStationModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={() => setShowStationModal(false)}>
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-white/20"
                            onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-white">Create Kitchen Station</h2>
                                <button onClick={() => setShowStationModal(false)} className="text-white/60 hover:text-white">
                                    <XCircle className="w-5 h-5" />
                                </button>
                            </div>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="text-white text-sm font-medium mb-2 block">Station Name</label>
                                    <input 
                                        type="text" 
                                        value={stationForm.name}
                                        onChange={(e) => setStationForm({...stationForm, name: e.target.value})}
                                        className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white"
                                        placeholder="e.g., Main Grill"
                                    />
                                </div>
                                
                                <div>
                                    <label className="text-white text-sm font-medium mb-2 block">Station Type</label>
                                    <select 
                                        value={stationForm.type}
                                        onChange={(e) => setStationForm({...stationForm, type: e.target.value})}
                                        className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white"
                                    >
                                        <option value="grill">Grill</option>
                                        <option value="fryer">Fryer</option>
                                        <option value="pizza">Pizza Oven</option>
                                        <option value="salad">Salad Station</option>
                                        <option value="dessert">Dessert Station</option>
                                        <option value="beverage">Beverage Station</option>
                                    </select>
                                </div>
                                
                                <div>
                                    <label className="text-white text-sm font-medium mb-2 block">Capacity</label>
                                    <input 
                                        type="number" 
                                        value={stationForm.capacity}
                                        onChange={(e) => setStationForm({...stationForm, capacity: parseInt(e.target.value)})}
                                        className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white"
                                        min="1"
                                        max="20"
                                    />
                                </div>
                                
                                <div>
                                    <label className="text-white text-sm font-medium mb-2 block">Temperature (°C)</label>
                                    <input 
                                        type="number" 
                                        value={stationForm.temperature}
                                        onChange={(e) => setStationForm({...stationForm, temperature: parseInt(e.target.value)})}
                                        className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white"
                                        min="0"
                                        max="300"
                                    />
                                </div>
                                
                                <div className="flex gap-3 pt-4">
                                    <button 
                                        onClick={() => setShowStationModal(false)}
                                        className="flex-1 bg-white/10 hover:bg-white/20 text-white py-2 px-4 rounded-lg transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={handleCreateStation}
                                        disabled={!stationForm.name}
                                        className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-500 text-white py-2 px-4 rounded-lg transition-all"
                                    >
                                        Create Station
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Order Detail Modal */}
            <AnimatePresence>
                {selectedOrder && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={() => setSelectedOrder(null)}>
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-slate-800 rounded-2xl p-6 w-full max-w-2xl border border-white/20 max-h-[80vh] overflow-y-auto"
                            onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-white">Order Details</h2>
                                <button onClick={() => setSelectedOrder(null)} className="text-white/60 hover:text-white">
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>
                            
                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white/10 rounded-lg p-4">
                                        <h3 className="text-white font-medium mb-2">Order Info</h3>
                                        <div className="space-y-1 text-sm text-white/80">
                                            <p>ID: {selectedOrder.id}</p>
                                            <p>Time: {selectedOrder.timestamp ? new Date(selectedOrder.timestamp).toLocaleTimeString() : 'N/A'}</p>
                                            <p>Type: {selectedOrder.orderType}</p>
                                            <p>Server: {selectedOrder.server}</p>
                                            {selectedOrder.tableNumber && <p>Table: {selectedOrder.tableNumber}</p>}
                                            {selectedOrder.customerName && <p>Customer: {selectedOrder.customerName}</p>}
                                        </div>
                                    </div>
                                    <div className="bg-white/10 rounded-lg p-4">
                                        <h3 className="text-white font-medium mb-2">Timing</h3>
                                        <div className="space-y-1 text-sm text-white/80">
                                            <p>Estimated: {selectedOrder.estimatedTime}m</p>
                                            <p>Elapsed: {getOrderElapsedTime(selectedOrder)}m</p>
                                            {selectedOrder.actualTime && <p>Actual: {selectedOrder.actualTime}m</p>}
                                            <p className={`font-medium ${getOrderUrgency(selectedOrder) === 'critical' ? 'text-red-400' : getOrderUrgency(selectedOrder) === 'warning' ? 'text-yellow-400' : 'text-green-400'}`}>
                                                Status: {getOrderUrgency(selectedOrder).toUpperCase()}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                
                                <div>
                                    <h3 className="text-white font-medium mb-3">Items ({selectedOrder.items.length})</h3>
                                    <div className="space-y-3">
                                        {selectedOrder.items.map((item, itemIndex) => (
                                            <div key={itemIndex} className="bg-white/10 rounded-lg p-4">
                                                <div className="flex items-center justify-between mb-2">
                                                    <h4 className="text-white font-medium">{item.quantity}x {item.name}</h4>
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                        item.status === 'ready' ? 'bg-green-500 text-white' :
                                                        item.status === 'cooking' ? 'bg-blue-500 text-white' :
                                                        item.status === 'delayed' ? 'bg-red-500 text-white' :
                                                        'bg-gray-500 text-white'
                                                    }`}>
                                                        {item.status.toUpperCase()}
                                                    </span>
                                                </div>
                                                <div className="text-sm text-white/70 space-y-1">
                                                    <p>Station: {item.station} • Cook Time: {item.cookTime}m</p>
                                                    {item.temperature && <p>Temperature: {item.temperature}</p>}
                                                    {item.modifications && item.modifications.length > 0 && (
                                                        <p className="text-yellow-300">Modifications: {item.modifications.join(', ')}</p>
                                                    )}
                                                    {item.allergens && item.allergens.length > 0 && (
                                                        <p className="text-red-300">Allergens: {item.allergens.join(', ')}</p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                {selectedOrder.notes && (
                                    <div className="bg-yellow-500/20 rounded-lg p-4 border border-yellow-500/30">
                                        <h3 className="text-yellow-300 font-medium mb-2">Order Notes</h3>
                                        <p className="text-yellow-200 text-sm">{selectedOrder.notes}</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}