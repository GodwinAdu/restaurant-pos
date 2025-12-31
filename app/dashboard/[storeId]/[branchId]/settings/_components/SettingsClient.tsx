"use client"

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Settings, User, Bell, Shield, Database, Save, Download, ChefHat, CreditCard } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { updateProfile, changePassword, updateNotificationSettings, exportData } from "@/lib/actions/settings.actions";
import { getKitchenSettings, updateKitchenSettings } from "@/lib/actions/kitchen-settings.actions";
import { getPosSettings, updatePosSettings } from "@/lib/actions/pos-settings.actions";

interface SettingsClientProps {
    params: {
        storeId: string;
        branchId: string;
    };
    user: any;
}

export default function SettingsClient({ params, user }: SettingsClientProps) {
    const [activeTab, setActiveTab] = useState('profile');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [settingsLoaded, setSettingsLoaded] = useState(false);
    
    const [profileData, setProfileData] = useState({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || ''
    });
    
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    
    const [notifications, setNotifications] = useState({
        emailNotifications: true,
        pushNotifications: true,
        orderAlerts: true,
        lowStockAlerts: true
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

    // Load kitchen settings on component mount
    useEffect(() => {
        const loadKitchenSettings = async () => {
            try {
                const settings = await getKitchenSettings(params.branchId);
                setKitchenSettings(settings);
                setSettingsLoaded(true);
            } catch (error) {
                console.error('Failed to load kitchen settings:', error);
                setSettingsLoaded(true);
            }
        };
        
        if (activeTab === 'kitchen' && !settingsLoaded) {
            loadKitchenSettings();
        }
        
        if (activeTab === 'pos' && !settingsLoaded) {
            const loadPosSettings = async () => {
                try {
                    const settings = await getPosSettings(params.branchId);
                    setPosSettings(settings);
                    setSettingsLoaded(true);
                } catch (error) {
                    console.error('Failed to load POS settings:', error);
                    setSettingsLoaded(true);
                }
            };
            loadPosSettings();
        }
    }, [activeTab, params.branchId, settingsLoaded]);

    const handleProfileUpdate = async () => {
        setLoading(true);
        try {
            await updateProfile(user._id, profileData);
            setMessage('Profile updated successfully!');
        } catch (error) {
            setMessage('Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setMessage('Passwords do not match');
            return;
        }
        
        setLoading(true);
        try {
            await changePassword(user._id, {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            setMessage('Password changed successfully!');
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            setMessage('Failed to change password');
        } finally {
            setLoading(false);
        }
    };

    const handleNotificationUpdate = async () => {
        setLoading(true);
        try {
            await updateNotificationSettings(user._id, notifications);
            setMessage('Notification settings updated!');
        } catch (error) {
            setMessage('Failed to update notifications');
        } finally {
            setLoading(false);
        }
    };

    const handleKitchenUpdate = async () => {
        setLoading(true);
        try {
            await updateKitchenSettings(params.branchId, kitchenSettings);
            setMessage('Kitchen settings updated successfully!');
        } catch (error) {
            setMessage('Failed to update kitchen settings');
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async (type: 'orders' | 'menu' | 'staff' | 'all') => {
        setLoading(true);
        try {
            const result = await exportData(params.branchId, type);
            setMessage(result.message);
        } catch (error) {
            setMessage('Failed to export data');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            {/* Header */}
            <div className="bg-white/80 backdrop-blur-md border-b border-white/20 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <Link href={`/dashboard/${params.storeId}/${params.branchId}`}>
                                <Button variant="outline" size="sm">
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Back to Dashboard
                                </Button>
                            </Link>
                            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center">
                                <Settings className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                                <p className="text-gray-600">Manage your restaurant preferences</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-6xl mx-auto px-6 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-4 border border-white/20 shadow-lg">
                            <nav className="space-y-2">
                                <button
                                    onClick={() => setActiveTab('profile')}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                                        activeTab === 'profile' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'
                                    }`}
                                >
                                    <User className="w-5 h-5" />
                                    <span>Profile</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('security')}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                                        activeTab === 'security' ? 'bg-red-100 text-red-700' : 'hover:bg-gray-100'
                                    }`}
                                >
                                    <Shield className="w-5 h-5" />
                                    <span>Security</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('notifications')}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                                        activeTab === 'notifications' ? 'bg-yellow-100 text-yellow-700' : 'hover:bg-gray-100'
                                    }`}
                                >
                                    <Bell className="w-5 h-5" />
                                    <span>Notifications</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('kitchen')}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                                        activeTab === 'kitchen' ? 'bg-orange-100 text-orange-700' : 'hover:bg-gray-100'
                                    }`}
                                >
                                    <ChefHat className="w-5 h-5" />
                                    <span>Kitchen</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('pos')}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                                        activeTab === 'pos' ? 'bg-purple-100 text-purple-700' : 'hover:bg-gray-100'
                                    }`}
                                >
                                    <CreditCard className="w-5 h-5" />
                                    <span>POS System</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('data')}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                                        activeTab === 'data' ? 'bg-green-100 text-green-700' : 'hover:bg-gray-100'
                                    }`}
                                >
                                    <Database className="w-5 h-5" />
                                    <span>Data & Export</span>
                                </button>
                            </nav>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="lg:col-span-3">
                        {message && (
                            <div className="mb-6 p-4 bg-blue-100 border border-blue-200 rounded-xl text-blue-800">
                                {message}
                            </div>
                        )}

                        {/* Profile Tab */}
                        {activeTab === 'profile' && (
                            <motion.div 
                                className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                            >
                                <h3 className="text-xl font-semibold text-gray-900 mb-6">Profile Information</h3>
                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="fullName">Full Name</Label>
                                        <Input
                                            id="fullName"
                                            value={profileData.fullName}
                                            onChange={(e) => setProfileData({...profileData, fullName: e.target.value})}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={profileData.email}
                                            onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="phone">Phone</Label>
                                        <Input
                                            id="phone"
                                            value={profileData.phone}
                                            onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                                            className="mt-1"
                                        />
                                    </div>
                                    <Button onClick={handleProfileUpdate} disabled={loading} className="w-full">
                                        <Save className="w-4 h-4 mr-2" />
                                        {loading ? 'Saving...' : 'Save Changes'}
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {/* Security Tab */}
                        {activeTab === 'security' && (
                            <motion.div 
                                className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                            >
                                <h3 className="text-xl font-semibold text-gray-900 mb-6">Change Password</h3>
                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="currentPassword">Current Password</Label>
                                        <Input
                                            id="currentPassword"
                                            type="password"
                                            value={passwordData.currentPassword}
                                            onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="newPassword">New Password</Label>
                                        <Input
                                            id="newPassword"
                                            type="password"
                                            value={passwordData.newPassword}
                                            onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="confirmPassword">Confirm New Password</Label>
                                        <Input
                                            id="confirmPassword"
                                            type="password"
                                            value={passwordData.confirmPassword}
                                            onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                                            className="mt-1"
                                        />
                                    </div>
                                    <Button onClick={handlePasswordChange} disabled={loading} className="w-full">
                                        <Shield className="w-4 h-4 mr-2" />
                                        {loading ? 'Changing...' : 'Change Password'}
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {/* Notifications Tab */}
                        {activeTab === 'notifications' && (
                            <motion.div 
                                className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                            >
                                <h3 className="text-xl font-semibold text-gray-900 mb-6">Notification Preferences</h3>
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Email Notifications</Label>
                                            <p className="text-sm text-gray-600">Receive updates via email</p>
                                        </div>
                                        <Switch
                                            checked={notifications.emailNotifications}
                                            onCheckedChange={(checked) => setNotifications({...notifications, emailNotifications: checked})}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Push Notifications</Label>
                                            <p className="text-sm text-gray-600">Browser push notifications</p>
                                        </div>
                                        <Switch
                                            checked={notifications.pushNotifications}
                                            onCheckedChange={(checked) => setNotifications({...notifications, pushNotifications: checked})}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Order Alerts</Label>
                                            <p className="text-sm text-gray-600">New order notifications</p>
                                        </div>
                                        <Switch
                                            checked={notifications.orderAlerts}
                                            onCheckedChange={(checked) => setNotifications({...notifications, orderAlerts: checked})}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Low Stock Alerts</Label>
                                            <p className="text-sm text-gray-600">Inventory warnings</p>
                                        </div>
                                        <Switch
                                            checked={notifications.lowStockAlerts}
                                            onCheckedChange={(checked) => setNotifications({...notifications, lowStockAlerts: checked})}
                                        />
                                    </div>
                                    <Button onClick={handleNotificationUpdate} disabled={loading} className="w-full">
                                        <Bell className="w-4 h-4 mr-2" />
                                        {loading ? 'Saving...' : 'Save Preferences'}
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {/* Kitchen Tab */}
                        {activeTab === 'kitchen' && (
                            <motion.div 
                                className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                            >
                                <h3 className="text-xl font-semibold text-gray-900 mb-6">Kitchen Display Settings</h3>
                                <div className="space-y-6">
                                    <div>
                                        <Label className="text-sm font-medium mb-2 block">Sound Volume</Label>
                                        <input 
                                            type="range" 
                                            min="0" 
                                            max="1" 
                                            step="0.1" 
                                            value={kitchenSettings.soundVolume}
                                            onChange={(e) => setKitchenSettings(prev => ({ ...prev, soundVolume: parseFloat(e.target.value) }))}
                                            className="w-full" 
                                        />
                                        <div className="flex justify-between text-xs text-gray-600 mt-1">
                                            <span>Silent</span>
                                            <span>Loud</span>
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <Label className="text-sm font-medium mb-2 block">Order Timeout (minutes)</Label>
                                        <Input
                                            type="number"
                                            min="5"
                                            max="60"
                                            value={kitchenSettings.orderTimeout}
                                            onChange={(e) => setKitchenSettings(prev => ({ ...prev, orderTimeout: parseInt(e.target.value) }))}
                                            className="w-full"
                                        />
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Auto Accept Orders</Label>
                                            <p className="text-sm text-gray-600">Automatically confirm new orders</p>
                                        </div>
                                        <Switch
                                            checked={kitchenSettings.autoAcceptOrders}
                                            onCheckedChange={(checked) => setKitchenSettings(prev => ({ ...prev, autoAcceptOrders: checked }))}
                                        />
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Show Timers</Label>
                                            <p className="text-sm text-gray-600">Display cooking timers on orders</p>
                                        </div>
                                        <Switch
                                            checked={kitchenSettings.showTimers}
                                            onCheckedChange={(checked) => setKitchenSettings(prev => ({ ...prev, showTimers: checked }))}
                                        />
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Compact View</Label>
                                            <p className="text-sm text-gray-600">Use smaller order cards</p>
                                        </div>
                                        <Switch
                                            checked={kitchenSettings.compactView}
                                            onCheckedChange={(checked) => setKitchenSettings(prev => ({ ...prev, compactView: checked }))}
                                        />
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Station Alerts</Label>
                                            <p className="text-sm text-gray-600">Alert when stations are overloaded</p>
                                        </div>
                                        <Switch
                                            checked={kitchenSettings.stationAlerts}
                                            onCheckedChange={(checked) => setKitchenSettings(prev => ({ ...prev, stationAlerts: checked }))}
                                        />
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Temperature Alerts</Label>
                                            <p className="text-sm text-gray-600">Monitor station temperatures</p>
                                        </div>
                                        <Switch
                                            checked={kitchenSettings.temperatureAlerts}
                                            onCheckedChange={(checked) => setKitchenSettings(prev => ({ ...prev, temperatureAlerts: checked }))}
                                        />
                                    </div>
                                    
                                    <div>
                                        <h4 className="text-lg font-medium text-gray-900 mb-3">Kitchen Notifications</h4>
                                        <div className="space-y-3">
                                            {Object.entries(kitchenSettings.notificationTypes).map(([key, value]) => (
                                                <div key={key} className="flex items-center justify-between">
                                                    <div>
                                                        <Label className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</Label>
                                                        <p className="text-sm text-gray-600">
                                                            {key === 'newOrder' && 'Sound when new orders arrive'}
                                                            {key === 'orderReady' && 'Alert when orders are ready'}
                                                            {key === 'orderDelayed' && 'Warning for delayed orders'}
                                                            {key === 'stationOverload' && 'Alert when stations are full'}
                                                        </p>
                                                    </div>
                                                    <Switch
                                                        checked={value}
                                                        onCheckedChange={(checked) => setKitchenSettings(prev => ({
                                                            ...prev,
                                                            notificationTypes: { ...prev.notificationTypes, [key]: checked }
                                                        }))}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    
                                    <Button onClick={handleKitchenUpdate} disabled={loading} className="w-full">
                                        <ChefHat className="w-4 h-4 mr-2" />
                                        {loading ? 'Saving...' : 'Save Kitchen Settings'}
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {/* POS Tab */}
                        {activeTab === 'pos' && (
                            <motion.div 
                                className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                            >
                                <h3 className="text-xl font-semibold text-gray-900 mb-6">POS System Settings</h3>
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Auto Print Receipts</Label>
                                            <p className="text-sm text-gray-600">Automatically print receipts after payment</p>
                                        </div>
                                        <Switch
                                            checked={posSettings.autoReceiptPrint}
                                            onCheckedChange={(checked) => setPosSettings(prev => ({ ...prev, autoReceiptPrint: checked }))}
                                        />
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Show Item Images</Label>
                                            <p className="text-sm text-gray-600">Display menu item photos in POS</p>
                                        </div>
                                        <Switch
                                            checked={posSettings.showItemImages}
                                            onCheckedChange={(checked) => setPosSettings(prev => ({ ...prev, showItemImages: checked }))}
                                        />
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Quick Pay</Label>
                                            <p className="text-sm text-gray-600">Enable one-tap payment buttons</p>
                                        </div>
                                        <Switch
                                            checked={posSettings.quickPayEnabled}
                                            onCheckedChange={(checked) => setPosSettings(prev => ({ ...prev, quickPayEnabled: checked }))}
                                        />
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Tax Included in Prices</Label>
                                            <p className="text-sm text-gray-600">Prices include tax (vs. added at checkout)</p>
                                        </div>
                                        <Switch
                                            checked={posSettings.taxIncluded}
                                            onCheckedChange={(checked) => setPosSettings(prev => ({ ...prev, taxIncluded: checked }))}
                                        />
                                    </div>
                                    
                                    <div>
                                        <Label className="text-sm font-medium mb-2 block">Default Tax Rate (%)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="100"
                                            step="0.01"
                                            value={posSettings.defaultTaxRate * 100}
                                            onChange={(e) => setPosSettings(prev => ({ ...prev, defaultTaxRate: parseFloat(e.target.value) / 100 }))}
                                            className="w-full"
                                        />
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Allow Discounts</Label>
                                            <p className="text-sm text-gray-600">Staff can apply discounts to orders</p>
                                        </div>
                                        <Switch
                                            checked={posSettings.allowDiscounts}
                                            onCheckedChange={(checked) => setPosSettings(prev => ({ ...prev, allowDiscounts: checked }))}
                                        />
                                    </div>
                                    
                                    <div>
                                        <Label className="text-sm font-medium mb-2 block">Max Discount (%)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={posSettings.maxDiscountPercent}
                                            onChange={(e) => setPosSettings(prev => ({ ...prev, maxDiscountPercent: parseInt(e.target.value) }))}
                                            className="w-full"
                                            disabled={!posSettings.allowDiscounts}
                                        />
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Require Customer Info</Label>
                                            <p className="text-sm text-gray-600">Mandatory customer details for orders</p>
                                        </div>
                                        <Switch
                                            checked={posSettings.requireCustomerInfo}
                                            onCheckedChange={(checked) => setPosSettings(prev => ({ ...prev, requireCustomerInfo: checked }))}
                                        />
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Sound Effects</Label>
                                            <p className="text-sm text-gray-600">Button clicks and notifications</p>
                                        </div>
                                        <Switch
                                            checked={posSettings.soundEffects}
                                            onCheckedChange={(checked) => setPosSettings(prev => ({ ...prev, soundEffects: checked }))}
                                        />
                                    </div>
                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Compact Mode</Label>
                                            <p className="text-sm text-gray-600">Smaller interface for tablets</p>
                                        </div>
                                        <Switch
                                            checked={posSettings.compactMode}
                                            onCheckedChange={(checked) => setPosSettings(prev => ({ ...prev, compactMode: checked }))}
                                        />
                                    </div>
                                    
                                    <Button onClick={async () => {
                                        setLoading(true);
                                        try {
                                            await updatePosSettings(params.branchId, posSettings);
                                            setMessage('POS settings updated successfully!');
                                        } catch (error) {
                                            setMessage('Failed to update POS settings');
                                        } finally {
                                            setLoading(false);
                                        }
                                    }} disabled={loading} className="w-full">
                                        <CreditCard className="w-4 h-4 mr-2" />
                                        {loading ? 'Saving...' : 'Save POS Settings'}
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {/* Data & Export Tab */}
                        {activeTab === 'data' && (
                            <motion.div 
                                className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                            >
                                <h3 className="text-xl font-semibold text-gray-900 mb-6">Data Management</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Button 
                                        onClick={() => handleExport('orders')} 
                                        disabled={loading} 
                                        variant="outline" 
                                        className="h-20 flex-col space-y-2"
                                    >
                                        <Download className="w-5 h-5" />
                                        <span>Export Orders</span>
                                    </Button>
                                    <Button 
                                        onClick={() => handleExport('menu')} 
                                        disabled={loading} 
                                        variant="outline" 
                                        className="h-20 flex-col space-y-2"
                                    >
                                        <Download className="w-5 h-5" />
                                        <span>Export Menu</span>
                                    </Button>
                                    <Button 
                                        onClick={() => handleExport('staff')} 
                                        disabled={loading} 
                                        variant="outline" 
                                        className="h-20 flex-col space-y-2"
                                    >
                                        <Download className="w-5 h-5" />
                                        <span>Export Staff</span>
                                    </Button>
                                    <Button 
                                        onClick={() => handleExport('all')} 
                                        disabled={loading} 
                                        variant="outline" 
                                        className="h-20 flex-col space-y-2"
                                    >
                                        <Download className="w-5 h-5" />
                                        <span>Export All Data</span>
                                    </Button>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}