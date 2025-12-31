"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User } from "@/lib/types";
import { 
    ShoppingCart, 
    Plus, 
    Minus, 
    Trash2, 
    CreditCard, 
    DollarSign, 
    Search,
    Filter,
    Clock,
    Users,
    Receipt,
    Zap,
    Star,
    ChefHat,
    Coffee,
    Utensils,
    Pizza,
    IceCream
} from "lucide-react";

interface POSClientProps {
    params: {
        storeId: string;
        branchId: string;
    };
    user: User;
}

interface MenuItem {
    id: string;
    name: string;
    price: number;
    category: string;
    image: string;
    description: string;
    available: boolean;
    prepTime: number;
    rating: number;
}

interface CartItem extends MenuItem {
    quantity: number;
    notes?: string;
}

interface Order {
    id: string;
    items: CartItem[];
    total: number;
    status: 'pending' | 'preparing' | 'ready' | 'served';
    tableNumber?: number;
    customerName?: string;
    timestamp: Date;
}

const mockMenuItems: MenuItem[] = [
    {
        id: "1",
        name: "Classic Burger",
        price: 12.99,
        category: "Mains",
        image: "🍔",
        description: "Juicy beef patty with fresh lettuce, tomato, and our special sauce",
        available: true,
        prepTime: 15,
        rating: 4.8
    },
    {
        id: "2",
        name: "Margherita Pizza",
        price: 14.99,
        category: "Pizza",
        image: "🍕",
        description: "Fresh mozzarella, basil, and tomato sauce on crispy crust",
        available: true,
        prepTime: 20,
        rating: 4.9
    },
    {
        id: "3",
        name: "Caesar Salad",
        price: 9.99,
        category: "Salads",
        image: "🥗",
        description: "Crisp romaine lettuce with parmesan and croutons",
        available: true,
        prepTime: 8,
        rating: 4.6
    },
    {
        id: "4",
        name: "Cappuccino",
        price: 4.99,
        category: "Beverages",
        image: "☕",
        description: "Rich espresso with steamed milk foam",
        available: true,
        prepTime: 5,
        rating: 4.7
    },
    {
        id: "5",
        name: "Chocolate Cake",
        price: 6.99,
        category: "Desserts",
        image: "🍰",
        description: "Decadent chocolate layer cake with ganache",
        available: true,
        prepTime: 3,
        rating: 4.9
    },
    {
        id: "6",
        name: "Fish & Chips",
        price: 16.99,
        category: "Mains",
        image: "🐟",
        description: "Beer-battered cod with crispy fries",
        available: false,
        prepTime: 18,
        rating: 4.5
    }
];

const categories = ["All", "Mains", "Pizza", "Salads", "Beverages", "Desserts"];

const categoryIcons: Record<string, any> = {
    "All": Utensils,
    "Mains": ChefHat,
    "Pizza": Pizza,
    "Salads": Utensils,
    "Beverages": Coffee,
    "Desserts": IceCream
};

export default function POSClient({ params, user }: POSClientProps) {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [orders, setOrders] = useState<Order[]>([]);
    const [currentTable, setCurrentTable] = useState<number | null>(null);
    const [customerName, setCustomerName] = useState("");
    const [showPayment, setShowPayment] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('card');

    const filteredItems = mockMenuItems.filter(item => {
        const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch && item.available;
    });

    const addToCart = (item: MenuItem) => {
        setCart(prev => {
            const existing = prev.find(cartItem => cartItem.id === item.id);
            if (existing) {
                return prev.map(cartItem =>
                    cartItem.id === item.id
                        ? { ...cartItem, quantity: cartItem.quantity + 1 }
                        : cartItem
                );
            }
            return [...prev, { ...item, quantity: 1 }];
        });
    };

    const updateQuantity = (id: string, quantity: number) => {
        if (quantity <= 0) {
            setCart(prev => prev.filter(item => item.id !== id));
        } else {
            setCart(prev =>
                prev.map(item =>
                    item.id === id ? { ...item, quantity } : item
                )
            );
        }
    };

    const removeFromCart = (id: string) => {
        setCart(prev => prev.filter(item => item.id !== id));
    };

    const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    const processOrder = () => {
        if (cart.length === 0) return;

        const newOrder: Order = {
            id: `ORD-${Date.now()}`,
            items: [...cart],
            total: cartTotal,
            status: 'pending',
            tableNumber: currentTable || undefined,
            customerName: customerName || undefined,
            timestamp: new Date()
        };

        setOrders(prev => [newOrder, ...prev]);
        setCart([]);
        setCurrentTable(null);
        setCustomerName("");
        setShowPayment(false);
    };

    const updateOrderStatus = (orderId: string, status: Order['status']) => {
        setOrders(prev =>
            prev.map(order =>
                order.id === orderId ? { ...order, status } : order
            )
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-white mb-2">Point of Sale</h1>
                                <p className="text-white/70">Welcome back, {user.firstName}</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="bg-green-500/20 px-4 py-2 rounded-lg border border-green-500/30">
                                    <div className="flex items-center gap-2 text-green-400">
                                        <Zap className="w-4 h-4" />
                                        <span className="text-sm font-medium">System Online</span>
                                    </div>
                                </div>
                                <div className="bg-blue-500/20 px-4 py-2 rounded-lg border border-blue-500/30">
                                    <div className="flex items-center gap-2 text-blue-400">
                                        <Clock className="w-4 h-4" />
                                        <span className="text-sm font-medium">{new Date().toLocaleTimeString()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Menu Section */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Search and Filters */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20"
                        >
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-5 h-5" />
                                    <input
                                        type="text"
                                        placeholder="Search menu items..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                </div>
                                <div className="flex gap-2 overflow-x-auto">
                                    {categories.map((category) => {
                                        const Icon = categoryIcons[category];
                                        return (
                                            <button
                                                key={category}
                                                onClick={() => setSelectedCategory(category)}
                                                className={`flex items-center gap-2 px-4 py-3 rounded-xl whitespace-nowrap transition-all ${
                                                    selectedCategory === category
                                                        ? "bg-purple-500 text-white"
                                                        : "bg-white/10 text-white/70 hover:bg-white/20"
                                                }`}
                                            >
                                                <Icon className="w-4 h-4" />
                                                {category}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </motion.div>

                        {/* Menu Items Grid */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
                        >
                            <AnimatePresence>
                                {filteredItems.map((item, index) => (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/20 transition-all cursor-pointer group"
                                        onClick={() => addToCart(item)}
                                    >
                                        <div className="text-center mb-3">
                                            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">
                                                {item.image}
                                            </div>
                                            <h3 className="font-semibold text-white mb-1">{item.name}</h3>
                                            <p className="text-white/60 text-sm mb-2">{item.description}</p>
                                            <div className="flex items-center justify-center gap-2 mb-2">
                                                <div className="flex items-center gap-1">
                                                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                                                    <span className="text-white/80 text-sm">{item.rating}</span>
                                                </div>
                                                <div className="flex items-center gap-1 text-white/60">
                                                    <Clock className="w-4 h-4" />
                                                    <span className="text-sm">{item.prepTime}m</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-xl font-bold text-white">${item.price}</span>
                                                <button className="bg-purple-500 hover:bg-purple-600 text-white p-2 rounded-lg transition-colors">
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </motion.div>
                    </div>

                    {/* Cart and Orders Section */}
                    <div className="space-y-6">
                        {/* Current Order */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    <ShoppingCart className="w-5 h-5" />
                                    Current Order
                                </h2>
                                <span className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-sm">
                                    {cartItemCount} items
                                </span>
                            </div>

                            {/* Table and Customer Info */}
                            <div className="space-y-3 mb-4">
                                <div>
                                    <label className="block text-white/70 text-sm mb-1">Table Number</label>
                                    <input
                                        type="number"
                                        placeholder="Optional"
                                        value={currentTable || ""}
                                        onChange={(e) => setCurrentTable(e.target.value ? parseInt(e.target.value) : null)}
                                        className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-white/70 text-sm mb-1">Customer Name</label>
                                    <input
                                        type="text"
                                        placeholder="Optional"
                                        value={customerName}
                                        onChange={(e) => setCustomerName(e.target.value)}
                                        className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                </div>
                            </div>

                            {/* Cart Items */}
                            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                                <AnimatePresence>
                                    {cart.map((item) => (
                                        <motion.div
                                            key={item.id}
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="bg-white/5 rounded-lg p-3 border border-white/10"
                                        >
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-lg">{item.image}</span>
                                                    <div>
                                                        <h4 className="text-white font-medium text-sm">{item.name}</h4>
                                                        <p className="text-white/60 text-xs">${item.price}</p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => removeFromCart(item.id)}
                                                    className="text-red-400 hover:text-red-300 p-1"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                        className="bg-white/10 hover:bg-white/20 text-white p-1 rounded"
                                                    >
                                                        <Minus className="w-3 h-3" />
                                                    </button>
                                                    <span className="text-white font-medium w-8 text-center">{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        className="bg-white/10 hover:bg-white/20 text-white p-1 rounded"
                                                    >
                                                        <Plus className="w-3 h-3" />
                                                    </button>
                                                </div>
                                                <span className="text-white font-bold">
                                                    ${(item.price * item.quantity).toFixed(2)}
                                                </span>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>

                            {cart.length === 0 && (
                                <div className="text-center py-8 text-white/50">
                                    <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                    <p>No items in cart</p>
                                </div>
                            )}

                            {/* Total and Checkout */}
                            {cart.length > 0 && (
                                <div className="border-t border-white/20 pt-4">
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-white font-bold text-lg">Total:</span>
                                        <span className="text-white font-bold text-xl">${cartTotal.toFixed(2)}</span>
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setPaymentMethod('card')}
                                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg transition-all ${
                                                    paymentMethod === 'card'
                                                        ? 'bg-purple-500 text-white'
                                                        : 'bg-white/10 text-white/70 hover:bg-white/20'
                                                }`}
                                            >
                                                <CreditCard className="w-4 h-4" />
                                                Card
                                            </button>
                                            <button
                                                onClick={() => setPaymentMethod('cash')}
                                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg transition-all ${
                                                    paymentMethod === 'cash'
                                                        ? 'bg-purple-500 text-white'
                                                        : 'bg-white/10 text-white/70 hover:bg-white/20'
                                                }`}
                                            >
                                                <DollarSign className="w-4 h-4" />
                                                Cash
                                            </button>
                                        </div>
                                        
                                        <button
                                            onClick={processOrder}
                                            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
                                        >
                                            <Receipt className="w-4 h-4" />
                                            Process Order
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>

                        {/* Recent Orders */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20"
                        >
                            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                <Users className="w-5 h-5" />
                                Recent Orders
                            </h2>
                            
                            <div className="space-y-3 max-h-96 overflow-y-auto">
                                {orders.length === 0 ? (
                                    <div className="text-center py-8 text-white/50">
                                        <Receipt className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                        <p>No recent orders</p>
                                    </div>
                                ) : (
                                    orders.map((order) => (
                                        <motion.div
                                            key={order.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="bg-white/5 rounded-lg p-4 border border-white/10"
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <p className="text-white font-medium">{order.id}</p>
                                                    {order.tableNumber && (
                                                        <p className="text-white/60 text-sm">Table {order.tableNumber}</p>
                                                    )}
                                                    {order.customerName && (
                                                        <p className="text-white/60 text-sm">{order.customerName}</p>
                                                    )}
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-white font-bold">${order.total.toFixed(2)}</p>
                                                    <p className="text-white/60 text-xs">
                                                        {order.timestamp.toLocaleTimeString()}
                                                    </p>
                                                </div>
                                            </div>
                                            
                                            <div className="flex items-center justify-between">
                                                <span className="text-white/70 text-sm">
                                                    {order.items.length} items
                                                </span>
                                                <select
                                                    value={order.status}
                                                    onChange={(e) => updateOrderStatus(order.id, e.target.value as Order['status'])}
                                                    className={`px-3 py-1 rounded-full text-xs font-medium border-0 focus:outline-none ${
                                                        order.status === 'pending' ? 'bg-yellow-500/20 text-yellow-300' :
                                                        order.status === 'preparing' ? 'bg-blue-500/20 text-blue-300' :
                                                        order.status === 'ready' ? 'bg-green-500/20 text-green-300' :
                                                        'bg-gray-500/20 text-gray-300'
                                                    }`}
                                                >
                                                    <option value="pending">Pending</option>
                                                    <option value="preparing">Preparing</option>
                                                    <option value="ready">Ready</option>
                                                    <option value="served">Served</option>
                                                </select>
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
}