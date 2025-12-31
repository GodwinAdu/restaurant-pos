"use client"

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Store, Building2, Users, CreditCard } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";

interface StoreSettingsClientProps {
    params: {
        storeId: string;
    };
    user: any;
}

export default function StoreSettingsClient({ params, user }: StoreSettingsClientProps) {
    const [activeTab, setActiveTab] = useState('general');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    
    const [storeData, setStoreData] = useState({
        name: 'My Restaurant Chain',
        description: 'Premium dining experience',
        website: 'https://myrestaurant.com',
        email: 'contact@myrestaurant.com',
        phone: '+1 (555) 123-4567'
    });

    const handleStoreUpdate = async () => {
        setLoading(true);
        try {
            // Store update logic here
            setMessage('Store settings updated successfully!');
        } catch (error) {
            setMessage('Failed to update store settings');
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
                            <Link href={`/dashboard/${params.storeId}`}>
                                <Button variant="outline" size="sm">
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Back to Dashboard
                                </Button>
                            </Link>
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center">
                                <Store className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Store Settings</h1>
                                <p className="text-gray-600">Manage your restaurant chain settings</p>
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
                                    onClick={() => setActiveTab('general')}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                                        activeTab === 'general' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'
                                    }`}
                                >
                                    <Store className="w-5 h-5" />
                                    <span>General</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('branches')}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                                        activeTab === 'branches' ? 'bg-green-100 text-green-700' : 'hover:bg-gray-100'
                                    }`}
                                >
                                    <Building2 className="w-5 h-5" />
                                    <span>Branches</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('users')}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                                        activeTab === 'users' ? 'bg-purple-100 text-purple-700' : 'hover:bg-gray-100'
                                    }`}
                                >
                                    <Users className="w-5 h-5" />
                                    <span>Users & Roles</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('billing')}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                                        activeTab === 'billing' ? 'bg-yellow-100 text-yellow-700' : 'hover:bg-gray-100'
                                    }`}
                                >
                                    <CreditCard className="w-5 h-5" />
                                    <span>Billing</span>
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

                        {/* General Tab */}
                        {activeTab === 'general' && (
                            <motion.div 
                                className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                            >
                                <h3 className="text-xl font-semibold text-gray-900 mb-6">Store Information</h3>
                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="storeName">Store Name</Label>
                                        <Input
                                            id="storeName"
                                            value={storeData.name}
                                            onChange={(e) => setStoreData({...storeData, name: e.target.value})}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="description">Description</Label>
                                        <Input
                                            id="description"
                                            value={storeData.description}
                                            onChange={(e) => setStoreData({...storeData, description: e.target.value})}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="website">Website</Label>
                                        <Input
                                            id="website"
                                            value={storeData.website}
                                            onChange={(e) => setStoreData({...storeData, website: e.target.value})}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="email">Contact Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={storeData.email}
                                            onChange={(e) => setStoreData({...storeData, email: e.target.value})}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="phone">Phone</Label>
                                        <Input
                                            id="phone"
                                            value={storeData.phone}
                                            onChange={(e) => setStoreData({...storeData, phone: e.target.value})}
                                            className="mt-1"
                                        />
                                    </div>
                                    <Button onClick={handleStoreUpdate} disabled={loading} className="w-full">
                                        {loading ? 'Saving...' : 'Save Changes'}
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {/* Other tabs content */}
                        {activeTab !== 'general' && (
                            <motion.div 
                                className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                            >
                                <div className="text-center py-12">
                                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        {activeTab === 'branches' && <Building2 className="w-8 h-8 text-gray-400" />}
                                        {activeTab === 'users' && <Users className="w-8 h-8 text-gray-400" />}
                                        {activeTab === 'billing' && <CreditCard className="w-8 h-8 text-gray-400" />}
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                        {activeTab === 'branches' && 'Branch Management'}
                                        {activeTab === 'users' && 'User Management'}
                                        {activeTab === 'billing' && 'Billing & Subscription'}
                                    </h3>
                                    <p className="text-gray-600">
                                        {activeTab === 'branches' && 'Manage all your restaurant branches from here.'}
                                        {activeTab === 'users' && 'Control user access and permissions across your organization.'}
                                        {activeTab === 'billing' && 'View and manage your subscription and billing information.'}
                                    </p>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}