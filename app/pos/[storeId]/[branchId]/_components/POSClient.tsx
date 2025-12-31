"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User } from "@/lib/types";
import { getMenuItems } from "@/lib/actions/menu.actions";
import { getStaffMembers } from "@/lib/actions/staff.actions";
import { useCartStore } from "@/lib/stores/cart-store";
import { 
    ShoppingCart, Plus, Minus, Trash2, CreditCard, DollarSign, Search, Clock, Users, Receipt, Zap, Star, ChefHat, Coffee, Utensils, Pizza, IceCream,
    Percent, Gift, Split, Printer, Wifi, WifiOff, AlertTriangle, CheckCircle, XCircle, Pause, Play, RotateCcw, Calculator, Tag, Package,
    Bell, Settings, LogOut, User as UserIcon, Phone, Mail, MapPin, Calendar, TrendingUp, BarChart3, PieChart, Filter, SortAsc, Eye, Edit3, ArrowLeft
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface POSClientProps {
    params: { storeId: string; branchId: string; };
    user: User;
}

interface MenuItem {
    _id: string; name: string; price: number; category: string; image: string;
    description: string; isAvailable: boolean; preparationTime: number; rating: number;
}

interface CartItem extends MenuItem { 
    quantity: number; 
    selectedVariation?: { name: string; price: number; isAvailable: boolean; };
    finalPrice: number;
}

interface Order {
    id: string; items: CartItem[]; subtotal: number; tax: number; discount: number; tip: number; total: number;
    status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'cancelled' | 'refunded';
    tableNumber?: number; customerName?: string; customerPhone?: string; customerEmail?: string;
    paymentMethod: 'cash' | 'card' | 'split' | 'comp'; paymentStatus: 'pending' | 'paid' | 'refunded';
    orderType: 'dine-in' | 'takeaway' | 'delivery'; priority: 'normal' | 'high' | 'urgent';
    notes?: string; timestamp: Date; completedAt?: Date; estimatedTime: number;
    discountType?: 'percentage' | 'fixed' | 'comp'; discountReason?: string;
    splitPayments?: { method: string; amount: number; }[];
}

interface Customer {
    id: string; name: string; phone?: string; email?: string; address?: string;
    visits: number; totalSpent: number; lastVisit: Date; loyalty: number;
}

interface Discount {
    id: string; name: string; type: 'percentage' | 'fixed'; value: number;
    minOrder?: number; maxDiscount?: number; active: boolean;
}

interface KitchenTicket {
    orderId: string; items: CartItem[]; tableNumber?: number;
    priority: 'normal' | 'high' | 'urgent'; timestamp: Date; estimatedTime: number;
    status: 'new' | 'acknowledged' | 'preparing' | 'ready';
}

const getItemEmoji = (category: string, name: string) => {
    if (name.toLowerCase().includes('burger')) return '🍔';
    if (name.toLowerCase().includes('pizza')) return '🍕';
    if (name.toLowerCase().includes('salad')) return '🥗';
    if (name.toLowerCase().includes('coffee') || name.toLowerCase().includes('cappuccino')) return '☕';
    if (name.toLowerCase().includes('cake')) return '🍰';
    if (name.toLowerCase().includes('fish')) return '🐟';
    if (name.toLowerCase().includes('salmon')) return '🐟';
    if (name.toLowerCase().includes('wings') || name.toLowerCase().includes('chicken')) return '🍗';
    if (name.toLowerCase().includes('beer')) return '🍺';
    if (name.toLowerCase().includes('tiramisu')) return '🍮';
    
    switch (category.toLowerCase()) {
        case 'mains': return '🍽️';
        case 'pizza': return '🍕';
        case 'salads': return '🥗';
        case 'beverages': return '🥤';
        case 'desserts': return '🍰';
        case 'appetizers': return '🍤';
        default: return '🍽️';
    }
};

const mockDiscounts: Discount[] = [
    { id: "1", name: "Senior Discount", type: "percentage", value: 10, active: true },
    { id: "2", name: "Happy Hour", type: "percentage", value: 15, minOrder: 20, active: true },
    { id: "3", name: "Staff Meal", type: "percentage", value: 50, active: true },
    { id: "4", name: "$5 Off", type: "fixed", value: 5, minOrder: 25, active: true }
];



const getCategoryIcon = (category: string) => {
    switch (category) {
        case "All": return Utensils;
        case "Appetizers": return Utensils;
        case "Mains": return ChefHat;
        case "Pizza": return Pizza;
        case "Salads": return Utensils;
        case "Beverages": return Coffee;
        case "Desserts": return IceCream;
        default: return Utensils;
    }
};

export default function POSClient({ params, user }: POSClientProps) {
    const { 
        cart, customer, currentTable, orderNotes, orderType,
        addToCart, updateQuantity, removeFromCart, clearCart,
        setCustomer, setCurrentTable, setOrderNotes, setOrderType,
        getCartTotal, getCartItemCount
    } = useCartStore();
    
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [orders, setOrders] = useState<Order[]>([]);
    const [kitchenTickets, setKitchenTickets] = useState<KitchenTicket[]>([]);
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [staff, setStaff] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [customerSearch, setCustomerSearch] = useState("");
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'split'>('card');
    const [selectedDiscount, setSelectedDiscount] = useState<Discount | null>(null);
    const [customDiscount, setCustomDiscount] = useState({ type: 'percentage' as const, value: 0, reason: '' });
    const [tipAmount, setTipAmount] = useState(0);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showDiscountModal, setShowDiscountModal] = useState(false);
    const [showCustomerModal, setShowCustomerModal] = useState(false);
    const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [newCustomerForm, setNewCustomerForm] = useState({
        name: '',
        phone: '',
        email: '',
        address: ''
    });
    const [showKitchenView, setShowKitchenView] = useState(false);
    const [showVariationModal, setShowVariationModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
    const [showTransactionHistory, setShowTransactionHistory] = useState(false);
    const [transactionFilter, setTransactionFilter] = useState('today');
    const [processing, setProcessing] = useState(false);
    const [lastOrderId, setLastOrderId] = useState<string | null>(null);
    const [splitPayments, setSplitPayments] = useState<{ method: string; amount: number; }[]>([]);
    const [isOnline, setIsOnline] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    const receiptRef = useRef<HTMLDivElement>(null);
    const [posSettings, setPosSettings] = useState({
        autoReceiptPrint: true,
        showItemImages: true,
        quickPayEnabled: true,
        taxIncluded: false,
        defaultTaxRate: 0.15,
        allowDiscounts: true,
        maxDiscountPercent: 20,
        requireCustomerInfo: false,
        soundEffects: true,
        compactMode: false
    });
    
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        
        loadMenuItems();
        loadOrders();
        
        return () => {
            clearInterval(timer);
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [params.branchId]);
    
    const loadMenuItems = async () => {
        try {
            setLoading(true);
            const { getPosSettings } = await import("@/lib/actions/pos-settings.actions");
            const { getCustomers } = await import("@/lib/actions/customer.actions");
            const [items, staffData, settings, customersData] = await Promise.all([
                getMenuItems(params.branchId),
                getStaffMembers(params.branchId),
                getPosSettings(params.branchId),
                getCustomers(params.branchId)
            ]);
            
            setPosSettings(settings);
            setCustomers(customersData);
            
            const { getMenuCategories } = await import("@/lib/actions/menu.actions");
            const categories = await getMenuCategories(params.branchId);
            
            setMenuItems(items.map((item: any) => {
                const category = categories.find((cat: any) => cat._id === item.categoryId);
                return {
                    ...item,
                    category: category?.name || 'Uncategorized',
                    image: getItemEmoji(category?.name || 'Uncategorized', item.name),
                    rating: 4.5 + Math.random() * 0.5
                };
            }));
            setStaff(staffData);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };
    
    const loadOrders = async () => {
        try {
            const { getOrders } = await import("@/lib/actions/order.actions");
            const ordersData = await getOrders(params.branchId, 20);
            
            const formattedOrders = ordersData.map((order: any) => ({
                id: order._id,
                items: order.items.map((item: any) => ({
                    _id: item.menuItemId,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    finalPrice: item.price,
                    preparationTime: 15,
                    image: '🍽️'
                })),
                subtotal: order.subtotal,
                tax: order.tax,
                discount: order.discount,
                tip: 0,
                total: order.total,
                status: order.status,
                tableNumber: order.tableId ? parseInt(order.tableId) : undefined,
                customerName: order.customerName,
                customerPhone: order.customerPhone,
                paymentMethod: order.paymentMethod,
                paymentStatus: order.paymentStatus,
                orderType: order.orderType,
                priority: 'normal',
                notes: order.notes,
                timestamp: new Date(order.createdAt),
                estimatedTime: order.estimatedTime
            }));
            
            setOrders(formattedOrders);
        } catch (error) {
            console.error('Error loading orders:', error);
        }
    };

    const filteredItems = menuItems.filter(item => {
        const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch && item.isAvailable;
    });
    
    const categories = ["All", ...Array.from(new Set(menuItems.map(item => item.category)))];

    const handleAddToCart = (item: MenuItem, variation?: { name: string; price: number; isAvailable: boolean; }) => {
        if (item.variations && item.variations.length > 0 && !variation) {
            setSelectedItem(item);
            setShowVariationModal(true);
            return;
        }
        
        addToCart(item, variation);
    };

    const subtotal = getCartTotal();
    const cartItemCount = getCartItemCount();
    const taxRate = posSettings.defaultTaxRate;
    const discountAmount = selectedDiscount ? 
        (selectedDiscount.type === 'percentage' ? subtotal * (selectedDiscount.value / 100) : selectedDiscount.value) :
        (customDiscount.value > 0 ? 
            (customDiscount.type === 'percentage' ? subtotal * (customDiscount.value / 100) : customDiscount.value) : 0);
    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const taxAmount = posSettings.taxIncluded ? 0 : discountedSubtotal * taxRate;
    const cartTotal = discountedSubtotal + taxAmount + tipAmount;

    const processOrder = async () => {
        if (cart.length === 0 || processing) return;
        
        setProcessing(true);
        
        try {
            const estimatedTime = Math.max(...cart.map(item => item.preparationTime)) + 5;
            const orderNumber = `ORD-${Date.now()}`;
            
            // Create order in database
            const { createOrder } = await import("@/lib/actions/order.actions");
            const dbOrder = await createOrder({
                storeId: params.storeId,
                branchId: params.branchId,
                orderNumber,
                tableId: currentTable?.toString(),
                customerName: customer?.name,
                customerPhone: customer?.phone,
                orderType,
                items: cart.map(item => ({
                    menuItemId: item._id,
                    name: item.name + (item.selectedVariation ? ` (${item.selectedVariation.name})` : ''),
                    price: item.finalPrice,
                    quantity: item.quantity,
                    variations: item.selectedVariation ? [item.selectedVariation.name] : [],
                    station: item.station
                })),
                subtotal,
                tax: taxAmount,
                discount: discountAmount,
                total: cartTotal,
                paymentMethod,
                notes: orderNotes,
                waiterId: user._id,
                estimatedTime
            });
            
            const newOrder: Order = {
                id: dbOrder._id, items: [...cart], subtotal, tax: taxAmount, discount: discountAmount, tip: tipAmount, total: cartTotal,
                status: 'confirmed', tableNumber: currentTable || undefined, customerName: customer?.name, customerPhone: customer?.phone, customerEmail: customer?.email,
                paymentMethod, paymentStatus: 'paid', orderType, priority: 'normal', notes: orderNotes, timestamp: new Date(dbOrder.createdAt), estimatedTime,
                discountType: selectedDiscount?.type || (customDiscount.value > 0 ? customDiscount.type : undefined),
                discountReason: selectedDiscount?.name || customDiscount.reason,
                splitPayments: paymentMethod === 'split' ? splitPayments : undefined
            };
            
            const kitchenTicket: KitchenTicket = {
                orderId: newOrder.id, items: [...cart], tableNumber: currentTable || undefined,
                priority: 'normal', timestamp: new Date(), estimatedTime, status: 'new'
            };
            
            setOrders(prev => [newOrder, ...prev]);
            setKitchenTickets(prev => [kitchenTicket, ...prev]);
            
            // Print receipt automatically if enabled
            if (posSettings.autoReceiptPrint) {
                setTimeout(() => printReceipt(newOrder), 500);
            }
            
            // Update customer data
            if (customer && customer.id !== 'walk-in') {
                try {
                    const { updateCustomerStats } = await import("@/lib/actions/customer.actions");
                    await updateCustomerStats(customer.id, cartTotal);
                } catch (error) {
                    console.error('Error updating customer stats:', error);
                }
            }
            
            setLastOrderId(newOrder.id);
            
            // Reset form
            clearCart(); setSelectedDiscount(null);
            setCustomDiscount({ type: 'percentage', value: 0, reason: '' }); setTipAmount(0);
            setShowPaymentModal(false); setSplitPayments([]);
            
        } catch (error) {
            console.error('Error processing order:', error);
            alert('Failed to process order. Please try again.');
        } finally {
            setProcessing(false);
        }
    };
    
    const printReceipt = (order: Order) => {
        const receiptWindow = window.open('', '_blank', 'width=300,height=600');
        if (!receiptWindow) return;
        
        const receiptHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Receipt - ${order.id}</title>
                <style>
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body { 
                        font-family: 'Courier New', monospace; 
                        font-size: 12px; 
                        line-height: 1.4; 
                        padding: 10px; 
                        background: white;
                        color: black;
                        width: 280px;
                    }
                    .header { text-align: center; margin-bottom: 15px; border-bottom: 2px solid #000; padding-bottom: 10px; }
                    .restaurant-name { font-size: 16px; font-weight: bold; margin-bottom: 5px; }
                    .restaurant-info { font-size: 10px; margin-bottom: 2px; }
                    .order-info { margin-bottom: 15px; }
                    .order-info div { display: flex; justify-content: space-between; margin-bottom: 3px; }
                    .items { margin-bottom: 15px; }
                    .item { margin-bottom: 8px; }
                    .item-name { font-weight: bold; }
                    .item-details { display: flex; justify-content: space-between; font-size: 11px; }
                    .totals { border-top: 1px solid #000; padding-top: 8px; margin-bottom: 15px; }
                    .totals div { display: flex; justify-content: space-between; margin-bottom: 3px; }
                    .total-line { font-weight: bold; font-size: 14px; border-top: 1px solid #000; padding-top: 5px; }
                    .footer { text-align: center; font-size: 10px; margin-top: 15px; border-top: 1px solid #000; padding-top: 10px; }
                    .thank-you { font-weight: bold; margin-bottom: 5px; }
                    .dashed { border-top: 1px dashed #000; margin: 10px 0; }
                    @media print {
                        body { width: auto; }
                        .no-print { display: none; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="restaurant-name">RESTAURANT POS</div>
                    <div class="restaurant-info">123 Main Street</div>
                    <div class="restaurant-info">City, State 12345</div>
                    <div class="restaurant-info">Phone: (555) 123-4567</div>
                </div>
                
                <div class="order-info">
                    <div><span>Order #:</span><span>${order.id}</span></div>
                    <div><span>Date:</span><span>${order.timestamp.toLocaleDateString()}</span></div>
                    <div><span>Time:</span><span>${order.timestamp.toLocaleTimeString()}</span></div>
                    <div><span>Type:</span><span>${order.orderType.toUpperCase()}</span></div>
                    ${order.tableNumber ? `<div><span>Table:</span><span>${order.tableNumber}</span></div>` : ''}
                    ${order.customerName ? `<div><span>Customer:</span><span>${order.customerName}</span></div>` : ''}
                    <div><span>Server:</span><span>${user.firstName} ${user.lastName}</span></div>
                </div>
                
                <div class="dashed"></div>
                
                <div class="items">
                    ${order.items.map(item => `
                        <div class="item">
                            <div class="item-name">${item.name}</div>
                            <div class="item-details">
                                <span>${item.quantity} x $${item.price.toFixed(2)}</span>
                                <span>$${(item.quantity * item.price).toFixed(2)}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="dashed"></div>
                
                <div class="totals">
                    <div><span>Subtotal:</span><span>$${order.subtotal.toFixed(2)}</span></div>
                    ${order.discount > 0 ? `
                        <div><span>Discount (${order.discountReason}):</span><span>-$${order.discount.toFixed(2)}</span></div>
                    ` : ''}
                    <div><span>Tax (8%):</span><span>$${order.tax.toFixed(2)}</span></div>
                    ${order.tip > 0 ? `
                        <div><span>Tip:</span><span>$${order.tip.toFixed(2)}</span></div>
                    ` : ''}
                    <div class="total-line"><span>TOTAL:</span><span>$${order.total.toFixed(2)}</span></div>
                </div>
                
                <div class="dashed"></div>
                
                <div class="order-info">
                    <div><span>Payment:</span><span>${order.paymentMethod.toUpperCase()}</span></div>
                    ${order.splitPayments ? `
                        ${order.splitPayments.map(payment => `
                            <div style="margin-left: 10px;"><span>${payment.method}:</span><span>$${payment.amount.toFixed(2)}</span></div>
                        `).join('')}
                    ` : ''}
                    <div><span>Status:</span><span>PAID</span></div>
                </div>
                
                ${order.notes ? `
                    <div class="dashed"></div>
                    <div style="margin-bottom: 15px;">
                        <div style="font-weight: bold; margin-bottom: 5px;">Notes:</div>
                        <div style="font-size: 11px;">${order.notes}</div>
                    </div>
                ` : ''}
                
                <div class="footer">
                    <div class="thank-you">THANK YOU FOR YOUR VISIT!</div>
                    <div>Please come again soon</div>
                    <div style="margin-top: 8px;">Estimated ready time: ${order.estimatedTime} minutes</div>
                    ${customer ? `
                        <div style="margin-top: 8px; border-top: 1px dashed #000; padding-top: 8px;">
                            <div>Loyalty Points: ${customer.loyalty}%</div>
                            <div>Total Visits: ${customer.visits}</div>
                        </div>
                    ` : ''}
                </div>
                
                <div class="no-print" style="margin-top: 20px; text-align: center;">
                    <button onclick="window.print()" style="padding: 10px 20px; font-size: 14px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer;">Print Receipt</button>
                    <button onclick="window.close()" style="padding: 10px 20px; font-size: 14px; background: #6c757d; color: white; border: none; border-radius: 5px; cursor: pointer; margin-left: 10px;">Close</button>
                </div>
            </body>
            </html>
        `;
        
        receiptWindow.document.write(receiptHTML);
        receiptWindow.document.close();
        
        // Auto-print after a short delay
        setTimeout(() => {
            receiptWindow.print();
        }, 1000);
    };

    const updateOrderStatus = async (orderId: string, status: Order['status']) => {
        try {
            const { updateOrderStatus: updateDbOrderStatus } = await import("@/lib/actions/order.actions");
            await updateDbOrderStatus(orderId, status);
            
            setOrders(prev => prev.map(order => {
                if (order.id === orderId) {
                    const updatedOrder = { ...order, status };
                    if (status === 'served' || status === 'cancelled') {
                        updatedOrder.completedAt = new Date();
                    }
                    return updatedOrder;
                }
                return order;
            }));
            
            // Update kitchen ticket status
            if (status === 'preparing') {
                setKitchenTickets(prev => prev.map(ticket => 
                    ticket.orderId === orderId ? { ...ticket, status: 'preparing' } : ticket
                ));
            }
        } catch (error) {
            console.error('Error updating order status:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
                    <p className="text-white/70">Loading menu...</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
            <div className="max-w-7xl mx-auto">
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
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
                                    <h1 className="text-3xl font-bold text-white mb-2">Point of Sale</h1>
                                    <p className="text-white/70">Welcome back, {user.firstName} • {orderType.charAt(0).toUpperCase() + orderType.slice(1)} Orders</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className={`px-4 py-2 rounded-lg border ${isOnline ? 'bg-green-500/20 border-green-500/30' : 'bg-red-500/20 border-red-500/30'}`}>
                                    <div className={`flex items-center gap-2 ${isOnline ? 'text-green-400' : 'text-red-400'}`}>
                                        {isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
                                        <span className="text-sm font-medium">{isOnline ? 'Online' : 'Offline'}</span>
                                    </div>
                                </div>
                                <div className="bg-blue-500/20 px-4 py-2 rounded-lg border border-blue-500/30">
                                    <div className="flex items-center gap-2 text-blue-400">
                                        <Clock className="w-4 h-4" />
                                        <span className="text-sm font-medium">{currentTime.toLocaleTimeString()}</span>
                                    </div>
                                </div>
                                <button onClick={() => setShowKitchenView(!showKitchenView)} className={`px-4 py-2 rounded-lg border transition-all ${showKitchenView ? 'bg-orange-500/20 border-orange-500/30 text-orange-400' : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'}`}>
                                    <div className="flex items-center gap-2">
                                        <ChefHat className="w-4 h-4" />
                                        <span className="text-sm font-medium">Kitchen</span>
                                        {kitchenTickets.filter(t => t.status === 'new').length > 0 && (
                                            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">{kitchenTickets.filter(t => t.status === 'new').length}</span>
                                        )}
                                    </div>
                                </button>
                                <button onClick={() => setShowTransactionHistory(!showTransactionHistory)} className={`px-4 py-2 rounded-lg border transition-all ${showTransactionHistory ? 'bg-blue-500/20 border-blue-500/30 text-blue-400' : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'}`}>
                                    <div className="flex items-center gap-2">
                                        <Receipt className="w-4 h-4" />
                                        <span className="text-sm font-medium">History</span>
                                    </div>
                                </button>
                            </div>
                        </div>
                        
                        {/* Order Type Selector */}
                        <div className="flex gap-2 mt-4">
                            {(['dine-in', 'takeaway', 'delivery'] as const).map((type) => (
                                <button key={type} onClick={() => setOrderType(type)}
                                    className={`px-4 py-2 rounded-lg transition-all ${orderType === type ? 'bg-purple-500 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}>
                                    {type === 'takeaway' ? 'Takeout' : type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ')}
                                </button>
                            ))}
                        </div>
                    </div>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-5 h-5" />
                                    <input type="text" placeholder="Search menu items..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                                </div>
                                <div className="flex gap-2 overflow-x-auto">
                                    {categories.map((category) => {
                                        const Icon = getCategoryIcon(category);
                                        return (
                                            <button key={category} onClick={() => setSelectedCategory(category)}
                                                className={`flex items-center gap-2 px-4 py-3 rounded-xl whitespace-nowrap transition-all ${selectedCategory === category ? "bg-purple-500 text-white" : "bg-white/10 text-white/70 hover:bg-white/20"}`}>
                                                <Icon className="w-4 h-4" /> {category}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </motion.div>

                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                            <AnimatePresence>
                                {filteredItems.map((item, index) => (
                                    <motion.div key={item._id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                                        transition={{ delay: index * 0.05 }} onClick={() => handleAddToCart(item)}
                                        className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/20 transition-all cursor-pointer group">
                                        <div className="text-center mb-3">
                                            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">{item.image}</div>
                                            <h3 className="font-semibold text-white mb-1">{item.name}</h3>
                                            <p className="text-white/60 text-sm mb-2">{item.description}</p>
                                            <div className="flex items-center justify-center gap-2 mb-2">
                                                <div className="flex items-center gap-1">
                                                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                                                    <span className="text-white/80 text-sm">{item.rating}</span>
                                                </div>
                                                <div className="flex items-center gap-1 text-white/60">
                                                    <Clock className="w-4 h-4" />
                                                    <span className="text-sm">{item.preparationTime}m</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <span className="text-xl font-bold text-white">₵{item.price}</span>
                                                    {item.variations && item.variations.length > 0 && (
                                                        <p className="text-xs text-white/60">{item.variations.length} sizes</p>
                                                    )}
                                                </div>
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

                    <div className="space-y-6">
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    <ShoppingCart className="w-5 h-5" /> Current Order
                                </h2>
                                <span className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-sm">{cartItemCount} items</span>
                            </div>

                            <div className="space-y-3 mb-4">
                                {orderType === 'dine-in' && (
                                    <div>
                                        <label className="block text-white/70 text-sm mb-1">Table Number</label>
                                        <input type="number" placeholder="Required for dine-in" value={currentTable || ""} onChange={(e) => setCurrentTable(e.target.value ? parseInt(e.target.value) : null)}
                                            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                                    </div>
                                )}
                                
                                <div>
                                    <label className="block text-white/70 text-sm mb-1">Customer</label>
                                    <div className="flex gap-2">
                                        <input type="text" placeholder="Search by name or phone" value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)}
                                            className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                                        <div className="flex gap-1">
                                            <button onClick={() => setShowCustomerModal(true)} className="bg-purple-500 hover:bg-purple-600 text-white px-3 py-2 rounded-lg transition-colors">
                                                <UserIcon className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => setCustomer({ id: 'walk-in', name: 'Walk-in Customer', visits: 0, totalSpent: 0, lastVisit: new Date(), loyalty: 0 })} 
                                                className="bg-gray-500 hover:bg-gray-600 text-white px-2 py-2 rounded-lg transition-colors text-xs">
                                                Walk-in
                                            </button>
                                        </div>
                                    </div>
                                    {customer && (
                                        <div className={`mt-2 p-2 rounded-lg border ${customer.id === 'walk-in' ? 'bg-gray-500/20 border-gray-500/30' : 'bg-green-500/20 border-green-500/30'}`}>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className={`font-medium ${customer.id === 'walk-in' ? 'text-gray-300' : 'text-green-300'}`}>{customer.name}</p>
                                                    {customer.id !== 'walk-in' && (
                                                        <p className="text-green-400/70 text-xs">{customer.visits} visits • ${customer.totalSpent.toFixed(2)} spent • {customer.loyalty}% loyalty</p>
                                                    )}
                                                </div>
                                                <button onClick={() => setCustomer(null)} className={`hover:opacity-75 ${customer.id === 'walk-in' ? 'text-gray-400' : 'text-green-400'}`}>
                                                    <XCircle className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                
                                <div>
                                    <label className="block text-white/70 text-sm mb-1">Order Notes</label>
                                    <textarea placeholder="Special instructions..." value={orderNotes} onChange={(e) => setOrderNotes(e.target.value)}
                                        className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none" rows={2} />
                                </div>
                            </div>

                            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                                <AnimatePresence>
                                    {cart.map((item) => (
                                        <motion.div key={item._id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                                            className="bg-white/5 rounded-lg p-3 border border-white/10">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-lg">{item.image}</span>
                                                    <div>
                                                        <h4 className="text-white font-medium text-sm">
                                                            {item.name}
                                                            {item.selectedVariation && <span className="text-xs text-blue-300"> ({item.selectedVariation.name})</span>}
                                                        </h4>
                                                        <p className="text-white/60 text-xs">₵{item.finalPrice}</p>
                                                    </div>
                                                </div>
                                                <button onClick={() => removeFromCart(item._id, item.selectedVariation?.name)} className="text-red-400 hover:text-red-300 p-1">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <button onClick={() => updateQuantity(item._id, item.selectedVariation?.name, item.quantity - 1)} className="bg-white/10 hover:bg-white/20 text-white p-1 rounded">
                                                        <Minus className="w-3 h-3" />
                                                    </button>
                                                    <span className="text-white font-medium w-8 text-center">{item.quantity}</span>
                                                    <button onClick={() => updateQuantity(item._id, item.selectedVariation?.name, item.quantity + 1)} className="bg-white/10 hover:bg-white/20 text-white p-1 rounded">
                                                        <Plus className="w-3 h-3" />
                                                    </button>
                                                </div>
                                                <span className="text-white font-bold">₵{(item.finalPrice * item.quantity).toFixed(2)}</span>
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

                            {cart.length > 0 && (
                                <div className="border-t border-white/20 pt-4">
                                    {/* Order Summary */}
                                    <div className="space-y-2 mb-4">
                                        <div className="flex justify-between text-white/80">
                                            <span>Subtotal:</span>
                                            <span>₵{subtotal.toFixed(2)}</span>
                                        </div>
                                        {discountAmount > 0 && (
                                            <div className="flex justify-between text-green-400">
                                                <span>Discount:</span>
                                                <span>-₵{discountAmount.toFixed(2)}</span>
                                            </div>
                                        )}
                                        {!posSettings.taxIncluded && (
                                            <div className="flex justify-between text-white/80">
                                                <span>Tax ({(posSettings.defaultTaxRate * 100).toFixed(1)}%):</span>
                                                <span>₵{taxAmount.toFixed(2)}</span>
                                            </div>
                                        )}
                                        {tipAmount > 0 && (
                                            <div className="flex justify-between text-blue-400">
                                                <span>Tip:</span>
                                                <span>₵{tipAmount.toFixed(2)}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between items-center border-t border-white/20 pt-2">
                                            <span className="text-white font-bold text-lg">Total:</span>
                                            <span className="text-white font-bold text-xl">₵{cartTotal.toFixed(2)}</span>
                                        </div>
                                    </div>
                                    
                                    {/* Action Buttons */}
                                    <div className="space-y-2">
                                        <div className="flex gap-2">
                                            {posSettings.allowDiscounts && (
                                                <button onClick={() => setShowDiscountModal(true)} className="flex-1 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 py-2 rounded-lg transition-all flex items-center justify-center gap-2">
                                                    <Percent className="w-4 h-4" /> Discount
                                                </button>
                                            )}
                                            <button onClick={() => setTipAmount(prev => prev + 5)} className="flex-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 py-2 rounded-lg transition-all flex items-center justify-center gap-2">
                                                <Gift className="w-4 h-4" /> +$5 Tip
                                            </button>
                                        </div>
                                        
                                        <button onClick={() => setShowPaymentModal(true)} 
                                            disabled={(orderType === 'dine-in' && !currentTable) || (posSettings.requireCustomerInfo && !customer)}
                                            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed text-white py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2">
                                            <Receipt className="w-4 h-4" /> Process Payment
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>

                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                <Users className="w-5 h-5" /> Recent Orders
                            </h2>
                            
                            <div className="space-y-3 max-h-96 overflow-y-auto">
                                {orders.length === 0 ? (
                                    <div className="text-center py-8 text-white/50">
                                        <Receipt className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                        <p>No recent orders</p>
                                    </div>
                                ) : (
                                    orders.map((order) => (
                                        <motion.div key={order.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/5 rounded-lg p-4 border border-white/10">
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <p className="text-white font-medium">{order.id}</p>
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            order.priority === 'urgent' ? 'bg-red-500/20 text-red-300' :
                                                            order.priority === 'high' ? 'bg-orange-500/20 text-orange-300' : 'bg-gray-500/20 text-gray-300'
                                                        }`}>
                                                            {order.priority}
                                                        </span>
                                                    </div>
                                                    {order.tableNumber && <p className="text-white/60 text-sm">Table {order.tableNumber}</p>}
                                                    {order.customerName && <p className="text-white/60 text-sm">{order.customerName}</p>}
                                                    <p className="text-white/50 text-xs">{order.orderType} • {order.paymentMethod}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-white font-bold">${order.total.toFixed(2)}</p>
                                                    <p className="text-white/60 text-xs">{order.timestamp.toLocaleTimeString()}</p>
                                                    <p className="text-white/50 text-xs">ETA: {order.estimatedTime}m</p>
                                                </div>
                                            </div>
                                            
                                            <div className="flex items-center justify-between">
                                                <span className="text-white/70 text-sm">{order.items.length} items</span>
                                                <div className="flex items-center gap-2">
                                                    <select value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value as Order['status'])}
                                                        className={`px-3 py-1 rounded-full text-xs font-medium border-0 focus:outline-none ${
                                                            order.status === 'pending' ? 'bg-yellow-500/20 text-yellow-300' :
                                                            order.status === 'confirmed' ? 'bg-blue-500/20 text-blue-300' :
                                                            order.status === 'preparing' ? 'bg-orange-500/20 text-orange-300' :
                                                            order.status === 'ready' ? 'bg-green-500/20 text-green-300' :
                                                            order.status === 'served' ? 'bg-gray-500/20 text-gray-300' :
                                                            order.status === 'cancelled' ? 'bg-red-500/20 text-red-300' : 'bg-purple-500/20 text-purple-300'
                                                        }`}>
                                                        <option value="pending">Pending</option>
                                                        <option value="confirmed">Confirmed</option>
                                                        <option value="preparing">Preparing</option>
                                                        <option value="ready">Ready</option>
                                                        <option value="served">Served</option>
                                                        <option value="cancelled">Cancelled</option>
                                                        <option value="refunded">Refunded</option>
                                                    </select>
                                                    <button onClick={() => printReceipt(order)} className="text-white/60 hover:text-white p-1" title="Print Receipt">
                                                        <Printer className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
            
            {/* Payment Modal */}
            <AnimatePresence>
                {showPaymentModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-white/20">
                            <h3 className="text-xl font-bold text-white mb-4">Payment Method</h3>
                            
                            <div className="space-y-3 mb-6">
                                {(['cash', 'card', 'split'] as const).map((method) => (
                                    <button key={method} onClick={() => setPaymentMethod(method)}
                                        className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${paymentMethod === method ? 'bg-purple-500 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}>
                                        {method === 'cash' && <DollarSign className="w-5 h-5" />}
                                        {method === 'card' && <CreditCard className="w-5 h-5" />}
                                        {method === 'split' && <Split className="w-5 h-5" />}
                                        <span className="capitalize">{method} Payment</span>
                                    </button>
                                ))}
                            </div>
                            
                            {paymentMethod === 'split' && (
                                <div className="mb-6">
                                    <h4 className="text-white font-medium mb-3">Split Payment</h4>
                                    <div className="space-y-2">
                                        {splitPayments.map((payment, index) => (
                                            <div key={index} className="flex items-center gap-2">
                                                <select value={payment.method} onChange={(e) => {
                                                    const newSplits = [...splitPayments];
                                                    newSplits[index].method = e.target.value;
                                                    setSplitPayments(newSplits);
                                                }} className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-sm">
                                                    <option value="cash">Cash</option>
                                                    <option value="card">Card</option>
                                                </select>
                                                <input type="number" step="0.01" value={payment.amount} onChange={(e) => {
                                                    const newSplits = [...splitPayments];
                                                    newSplits[index].amount = parseFloat(e.target.value) || 0;
                                                    setSplitPayments(newSplits);
                                                }} className="flex-1 bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-sm" placeholder="Amount" />
                                                <button onClick={() => setSplitPayments(prev => prev.filter((_, i) => i !== index))} className="text-red-400 hover:text-red-300">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                        <button onClick={() => setSplitPayments(prev => [...prev, { method: 'cash', amount: 0 }])} className="w-full bg-white/10 hover:bg-white/20 text-white/70 py-2 rounded-lg transition-all flex items-center justify-center gap-2">
                                            <Plus className="w-4 h-4" /> Add Payment
                                        </button>
                                    </div>
                                </div>
                            )}
                            
                            <div className="flex gap-3">
                                <button onClick={() => setShowPaymentModal(false)} className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-lg transition-all">
                                    Cancel
                                </button>
                                <button onClick={processOrder} className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-3 rounded-lg font-semibold transition-all">
                                    Complete Order
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            {/* Discount Modal */}
            <AnimatePresence>
                {showDiscountModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-white/20">
                            <h3 className="text-xl font-bold text-white mb-4">Apply Discount</h3>
                            
                            <div className="space-y-3 mb-6">
                                {mockDiscounts.filter(d => d.active).map((discount) => (
                                    <button key={discount.id} onClick={() => setSelectedDiscount(discount)}
                                        className={`w-full flex items-center justify-between p-3 rounded-lg transition-all ${selectedDiscount?.id === discount.id ? 'bg-purple-500 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}>
                                        <span>{discount.name}</span>
                                        <span>{discount.type === 'percentage' ? `${discount.value}%` : `$${discount.value}`}</span>
                                    </button>
                                ))}
                                
                                <div className="border-t border-white/20 pt-3">
                                    <h4 className="text-white font-medium mb-2">Custom Discount</h4>
                                    <div className="flex gap-2 mb-2">
                                        <select value={customDiscount.type} onChange={(e) => setCustomDiscount(prev => ({ ...prev, type: e.target.value as 'percentage' | 'fixed' }))}
                                            className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-sm">
                                            <option value="percentage">%</option>
                                            <option value="fixed">$</option>
                                        </select>
                                        <input type="number" step="0.01" value={customDiscount.value} onChange={(e) => setCustomDiscount(prev => ({ ...prev, value: parseFloat(e.target.value) || 0 }))}
                                            className="flex-1 bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-sm" placeholder="Amount" />
                                    </div>
                                    <input type="text" value={customDiscount.reason} onChange={(e) => setCustomDiscount(prev => ({ ...prev, reason: e.target.value }))}
                                        className="w-full bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-sm" placeholder="Reason (required)" />
                                </div>
                            </div>
                            
                            <div className="flex gap-3">
                                <button onClick={() => { setShowDiscountModal(false); setSelectedDiscount(null); setCustomDiscount({ type: 'percentage', value: 0, reason: '' }); }} className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-lg transition-all">
                                    Cancel
                                </button>
                                <button onClick={() => setShowDiscountModal(false)} className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-3 rounded-lg font-semibold transition-all">
                                    Apply
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            {/* Customer Modal */}
            <AnimatePresence>
                {showCustomerModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-white/20">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xl font-bold text-white">Select Customer</h3>
                                <button onClick={() => setShowNewCustomerModal(true)} className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-lg text-sm transition-all">
                                    + New
                                </button>
                            </div>
                            
                            <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
                                {customers.filter(c => 
                                    c.name.toLowerCase().includes(customerSearch.toLowerCase()) || 
                                    c.phone?.includes(customerSearch) ||
                                    c.email?.toLowerCase().includes(customerSearch.toLowerCase())
                                ).map((cust) => (
                                    <button key={cust._id} onClick={() => { setCustomer({...cust, id: cust._id}); setShowCustomerModal(false); }}
                                        className="w-full flex items-center justify-between p-3 rounded-lg bg-white/10 text-white/70 hover:bg-white/20 transition-all">
                                        <div className="text-left">
                                            <p className="font-medium text-white">{cust.name}</p>
                                            <p className="text-sm text-white/60">{cust.phone} • {cust.visits} visits</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm text-green-400">${cust.totalSpent.toFixed(2)}</p>
                                            <p className="text-xs text-white/50">{cust.loyalty}% loyalty</p>
                                        </div>
                                    </button>
                                ))}
                                {customers.length === 0 && (
                                    <div className="text-center py-8 text-white/50">
                                        <UserIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                        <p>No customers found</p>
                                    </div>
                                )}
                            </div>
                            
                            <button onClick={() => setShowCustomerModal(false)} className="w-full bg-white/10 hover:bg-white/20 text-white py-3 rounded-lg transition-all">
                                Cancel
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            {/* New Customer Modal */}
            <AnimatePresence>
                {showNewCustomerModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-white/20">
                            <h3 className="text-xl font-bold text-white mb-4">New Customer</h3>
                            
                            <div className="space-y-4 mb-6">
                                <div>
                                    <label className="block text-white/70 text-sm mb-1">Name *</label>
                                    <input type="text" value={newCustomerForm.name} onChange={(e) => setNewCustomerForm({...newCustomerForm, name: e.target.value})}
                                        className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500" 
                                        placeholder="Customer name" />
                                </div>
                                <div>
                                    <label className="block text-white/70 text-sm mb-1">Phone</label>
                                    <input type="tel" value={newCustomerForm.phone} onChange={(e) => setNewCustomerForm({...newCustomerForm, phone: e.target.value})}
                                        className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500" 
                                        placeholder="Phone number" />
                                </div>
                                <div>
                                    <label className="block text-white/70 text-sm mb-1">Email</label>
                                    <input type="email" value={newCustomerForm.email} onChange={(e) => setNewCustomerForm({...newCustomerForm, email: e.target.value})}
                                        className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500" 
                                        placeholder="Email address" />
                                </div>
                                <div>
                                    <label className="block text-white/70 text-sm mb-1">Address</label>
                                    <input type="text" value={newCustomerForm.address} onChange={(e) => setNewCustomerForm({...newCustomerForm, address: e.target.value})}
                                        className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500" 
                                        placeholder="Address" />
                                </div>
                            </div>
                            
                            <div className="flex gap-3">
                                <button onClick={() => { setShowNewCustomerModal(false); setNewCustomerForm({ name: '', phone: '', email: '', address: '' }); }} 
                                    className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-lg transition-all">
                                    Cancel
                                </button>
                                <button onClick={async () => {
                                    if (!newCustomerForm.name.trim()) return;
                                    try {
                                        const { createCustomer } = await import("@/lib/actions/customer.actions");
                                        const newCustomer = await createCustomer({
                                            storeId: params.storeId,
                                            branchId: params.branchId,
                                            ...newCustomerForm
                                        });
                                        setCustomers(prev => [newCustomer, ...prev]);
                                        setCustomer({...newCustomer, id: newCustomer._id});
                                        setShowNewCustomerModal(false);
                                        setShowCustomerModal(false);
                                        setNewCustomerForm({ name: '', phone: '', email: '', address: '' });
                                    } catch (error) {
                                        console.error('Error creating customer:', error);
                                    }
                                }} disabled={!newCustomerForm.name.trim()}
                                    className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-500 text-white py-3 rounded-lg transition-all">
                                    Create
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            {/* Variation Selection Modal */}
            <AnimatePresence>
                {showVariationModal && selectedItem && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-white/20">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xl font-bold text-white">Select Size</h3>
                                <button onClick={() => { setShowVariationModal(false); setSelectedItem(null); }} className="text-white/60 hover:text-white">
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>
                            
                            <div className="text-center mb-6">
                                <div className="text-4xl mb-2">{selectedItem.image}</div>
                                <h4 className="text-white font-semibold">{selectedItem.name}</h4>
                                <p className="text-white/60 text-sm">{selectedItem.description}</p>
                            </div>
                            
                            <div className="space-y-3 mb-6">
                                {selectedItem.variations?.filter(v => v.isAvailable).map((variation, index) => (
                                    <button key={index} onClick={() => {
                                        handleAddToCart(selectedItem, variation);
                                        setShowVariationModal(false);
                                        setSelectedItem(null);
                                    }} className="w-full flex items-center justify-between p-4 rounded-lg bg-white/10 hover:bg-white/20 transition-all border border-white/20">
                                        <div className="text-left">
                                            <p className="font-medium text-white">{variation.name}</p>
                                        </div>
                                        <p className="text-xl font-bold text-white">₵{variation.price}</p>
                                    </button>
                                ))}
                            </div>
                            
                            <button onClick={() => { setShowVariationModal(false); setSelectedItem(null); }} className="w-full bg-white/10 hover:bg-white/20 text-white py-3 rounded-lg transition-all">
                                Cancel
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            {/* Transaction History Modal */}
            <AnimatePresence>
                {showTransactionHistory && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 p-6">
                        <div className="max-w-6xl mx-auto">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-white">Transaction History</h2>
                                    <p className="text-white/60">Recent orders and transactions</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <select value={transactionFilter} onChange={(e) => setTransactionFilter(e.target.value)} className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white">
                                        <option value="today">Today</option>
                                        <option value="week">This Week</option>
                                        <option value="month">This Month</option>
                                        <option value="all">All Time</option>
                                    </select>
                                    <button onClick={() => setShowTransactionHistory(false)} className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-all">
                                        <XCircle className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>
                            
                            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 max-h-[70vh] overflow-y-auto">
                                <div className="grid gap-4">
                                    {orders.filter(order => {
                                        const orderDate = new Date(order.timestamp);
                                        const today = new Date();
                                        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
                                        const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
                                        
                                        switch (transactionFilter) {
                                            case 'today': return orderDate.toDateString() === today.toDateString();
                                            case 'week': return orderDate >= weekAgo;
                                            case 'month': return orderDate >= monthAgo;
                                            default: return true;
                                        }
                                    }).map((order) => (
                                        <div key={order.id} className="bg-white/5 rounded-lg p-4 border border-white/10">
                                            <div className="flex items-center justify-between mb-3">
                                                <div>
                                                    <h3 className="text-white font-semibold">{order.id}</h3>
                                                    <p className="text-white/60 text-sm">{order.timestamp.toLocaleString()}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-white font-bold text-lg">₵{order.total.toFixed(2)}</p>
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                        order.status === 'completed' || order.status === 'served' ? 'bg-green-500/20 text-green-300' :
                                                        order.status === 'preparing' ? 'bg-orange-500/20 text-orange-300' :
                                                        order.status === 'cancelled' ? 'bg-red-500/20 text-red-300' :
                                                        'bg-blue-500/20 text-blue-300'
                                                    }`}>
                                                        {order.status}
                                                    </span>
                                                </div>
                                            </div>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                                                <div>
                                                    <p className="text-white/60 text-xs mb-1">Customer</p>
                                                    <p className="text-white text-sm">{order.customerName || 'Walk-in'}</p>
                                                </div>
                                                <div>
                                                    <p className="text-white/60 text-xs mb-1">Type</p>
                                                    <p className="text-white text-sm capitalize">{order.orderType}</p>
                                                </div>
                                                <div>
                                                    <p className="text-white/60 text-xs mb-1">Payment</p>
                                                    <p className="text-white text-sm capitalize">{order.paymentMethod}</p>
                                                </div>
                                            </div>
                                            
                                            <div className="border-t border-white/10 pt-3">
                                                <p className="text-white/60 text-xs mb-2">Items ({order.items.length})</p>
                                                <div className="space-y-1">
                                                    {order.items.map((item, index) => (
                                                        <div key={index} className="flex justify-between text-sm">
                                                            <span className="text-white/80">{item.quantity}x {item.name}</span>
                                                            <span className="text-white">₵{(item.finalPrice * item.quantity).toFixed(2)}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                                
                                                <div className="mt-3 pt-2 border-t border-white/10 space-y-1 text-sm">
                                                    <div className="flex justify-between text-white/80">
                                                        <span>Subtotal:</span>
                                                        <span>₵{order.subtotal.toFixed(2)}</span>
                                                    </div>
                                                    {order.discount > 0 && (
                                                        <div className="flex justify-between text-green-400">
                                                            <span>Discount:</span>
                                                            <span>-₵{order.discount.toFixed(2)}</span>
                                                        </div>
                                                    )}
                                                    <div className="flex justify-between text-white/80">
                                                        <span>Tax:</span>
                                                        <span>₵{order.tax.toFixed(2)}</span>
                                                    </div>
                                                    <div className="flex justify-between text-white font-semibold border-t border-white/10 pt-1">
                                                        <span>Total:</span>
                                                        <span>₵{order.total.toFixed(2)}</span>
                                                    </div>
                                                </div>
                                                
                                                <div className="flex gap-2 mt-3">
                                                    <button onClick={() => printReceipt(order)} className="flex-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 py-2 rounded-lg transition-all flex items-center justify-center gap-2">
                                                        <Printer className="w-4 h-4" /> Reprint
                                                    </button>
                                                    {order.status !== 'cancelled' && order.status !== 'served' && (
                                                        <select value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value as Order['status'])} className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm">
                                                            <option value="pending">Pending</option>
                                                            <option value="confirmed">Confirmed</option>
                                                            <option value="preparing">Preparing</option>
                                                            <option value="ready">Ready</option>
                                                            <option value="served">Served</option>
                                                            <option value="cancelled">Cancelled</option>
                                                        </select>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    
                                    {orders.length === 0 && (
                                        <div className="text-center py-12 text-white/50">
                                            <Receipt className="w-16 h-16 mx-auto mb-4 opacity-50" />
                                            <h3 className="text-xl font-bold mb-2">No Transactions Found</h3>
                                            <p>No orders match the selected time period.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            {/* Kitchen View Overlay */}
            <AnimatePresence>
                {showKitchenView && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 p-6">
                        <div className="max-w-6xl mx-auto">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-white">Kitchen Display</h2>
                                <button onClick={() => setShowKitchenView(false)} className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-all">
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {kitchenTickets.filter(t => t.status !== 'ready').map((ticket) => (
                                    <motion.div key={ticket.orderId} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className={`p-4 rounded-lg border-2 ${
                                        ticket.status === 'new' ? 'bg-red-500/20 border-red-500' :
                                        ticket.status === 'acknowledged' ? 'bg-yellow-500/20 border-yellow-500' :
                                        'bg-blue-500/20 border-blue-500'
                                    }`}>
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="font-bold text-white">{ticket.orderId}</h3>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                ticket.priority === 'urgent' ? 'bg-red-500 text-white' :
                                                ticket.priority === 'high' ? 'bg-orange-500 text-white' : 'bg-gray-500 text-white'
                                            }`}>
                                                {ticket.priority}
                                            </span>
                                        </div>
                                        
                                        {ticket.tableNumber && (
                                            <p className="text-white/80 mb-2">Table {ticket.tableNumber}</p>
                                        )}
                                        
                                        <div className="space-y-2 mb-4">
                                            {ticket.items.map((item, index) => (
                                                <div key={index} className="flex justify-between text-white">
                                                    <span>{item.quantity}x {item.name}</span>
                                                    <span>{item.preparationTime}m</span>
                                                </div>
                                            ))}
                                        </div>
                                        
                                        <div className="flex items-center justify-between text-white/60 text-sm mb-3">
                                            <span>{ticket.timestamp.toLocaleTimeString()}</span>
                                            <span>ETA: {ticket.estimatedTime}m</span>
                                        </div>
                                        
                                        <div className="flex gap-2">
                                            {ticket.status === 'new' && (
                                                <button onClick={() => setKitchenTickets(prev => prev.map(t => t.orderId === ticket.orderId ? { ...t, status: 'acknowledged' } : t))}
                                                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded-lg transition-all">
                                                    Acknowledge
                                                </button>
                                            )}
                                            {ticket.status === 'acknowledged' && (
                                                <button onClick={() => setKitchenTickets(prev => prev.map(t => t.orderId === ticket.orderId ? { ...t, status: 'preparing' } : t))}
                                                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition-all">
                                                    Start Cooking
                                                </button>
                                            )}
                                            {ticket.status === 'preparing' && (
                                                <button onClick={() => {
                                                    setKitchenTickets(prev => prev.map(t => t.orderId === ticket.orderId ? { ...t, status: 'ready' } : t));
                                                    setOrders(prev => prev.map(o => o.id === ticket.orderId ? { ...o, status: 'ready' } : o));
                                                }} className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg transition-all">
                                                    Mark Ready
                                                </button>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}