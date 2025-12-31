"use client"

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CreditCard, Building2, Calendar, CheckCircle, AlertCircle } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { getBillingInfo } from "@/lib/actions/billing.actions";
import { getBranches } from "@/lib/actions/branch.actions";
import PaystackButton from "@/components/PaystackButton";

interface BillingClientProps {
    params: {
        storeId: string;
    };
    user: any;
}

export default function BillingClient({ params, user }: BillingClientProps) {
    const [billingInfo, setBillingInfo] = useState<any>(null);
    const [branches, setBranches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [billing, branchData] = await Promise.all([
                    getBillingInfo(params.storeId),
                    getBranches(params.storeId)
                ]);
                setBillingInfo(billing);
                setBranches(branchData);
            } catch (error) {
                console.error("Error fetching billing data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [params.storeId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading billing information...</p>
                </div>
            </div>
        );
    }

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
                                <CreditCard className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Billing & Subscription</h1>
                                <p className="text-gray-600">Manage your monthly subscription</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-4xl mx-auto px-6 py-8">
                {/* Current Bill */}
                <motion.div 
                    className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-lg mb-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="text-center mb-8">
                        {billingInfo?.status === 'trial' ? (
                            <>
                                <h2 className="text-3xl font-bold text-green-600 mb-2">
                                    Free Trial
                                </h2>
                                <p className="text-gray-600">30-Day Free Trial Active</p>
                                <p className="text-sm text-gray-500 mt-2">
                                    Trial ends: {billingInfo?.trialEndsAt ? new Date(billingInfo.trialEndsAt).toLocaleDateString() : 'N/A'}
                                </p>
                                <p className="text-sm text-blue-600 mt-1">
                                    After trial: {billingInfo?.currency}{billingInfo?.monthlyTotal}/month
                                </p>
                            </>
                        ) : (
                            <>
                                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                                    {billingInfo?.currency}{billingInfo?.monthlyTotal}
                                </h2>
                                <p className="text-gray-600">Monthly Subscription</p>
                                <p className="text-sm text-gray-500 mt-2">
                                    Next billing date: {billingInfo?.nextBillingDate ? new Date(billingInfo.nextBillingDate).toLocaleDateString() : 'N/A'}
                                </p>
                            </>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="text-center p-4 bg-blue-50 rounded-xl">
                            <Building2 className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-blue-900">{billingInfo?.branchCount}</div>
                            <p className="text-blue-700 text-sm">Active Branches</p>
                        </div>
                        <div className="text-center p-4 bg-green-50 rounded-xl">
                            <CreditCard className="w-8 h-8 text-green-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-green-900">{billingInfo?.currency}{billingInfo?.pricePerBranch}</div>
                            <p className="text-green-700 text-sm">Per Branch/Month</p>
                        </div>
                        <div className="text-center p-4 bg-purple-50 rounded-xl">
                            <Calendar className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-purple-900">30</div>
                            <p className="text-purple-700 text-sm">Days in Cycle</p>
                        </div>
                    </div>

                    <div className="text-center">
                        {billingInfo?.isBlocked && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                                <div className="flex items-center justify-center mb-2">
                                    <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
                                    <span className="font-semibold text-red-800">Account Blocked</span>
                                </div>
                                <p className="text-red-700 text-sm">Your account has been blocked due to overdue payment. Please pay to restore access.</p>
                            </div>
                        )}
                        
                        <PaystackButton
                            amount={billingInfo?.monthlyTotal || 0}
                            email={user.email}
                            storeId={params.storeId}
                            onSuccess={(reference) => {
                                console.log('Payment successful:', reference);
                                window.location.reload();
                            }}
                            onError={(error) => {
                                console.error('Payment failed:', error);
                                alert('Payment failed: ' + error);
                            }}
                            className="px-8 py-3 text-lg"
                        >
                            Pay {billingInfo?.currency}{billingInfo?.monthlyTotal}
                        </PaystackButton>
                    </div>
                </motion.div>

                {/* Branch Breakdown */}
                <motion.div 
                    className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg mb-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <h3 className="text-xl font-semibold text-gray-900 mb-6">Branch Breakdown</h3>
                    <div className="space-y-4">
                        {branches.map((branch, index) => (
                            <div key={branch._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                <div className="flex items-center space-x-3">
                                    <Building2 className="w-5 h-5 text-gray-600" />
                                    <div>
                                        <p className="font-medium text-gray-900">{branch.name}</p>
                                        <p className="text-sm text-gray-600">{branch.address}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold text-gray-900">{billingInfo?.currency}{billingInfo?.pricePerBranch}</p>
                                    <p className="text-sm text-gray-600">per month</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Payment History */}
                <motion.div 
                    className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <h3 className="text-xl font-semibold text-gray-900 mb-6">Payment History</h3>
                    <div className="space-y-4">
                        {billingInfo?.paymentHistory && billingInfo.paymentHistory.length > 0 ? (
                            billingInfo.paymentHistory
                                .sort((a: any, b: any) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime())
                                .map((payment: any, index: number) => (
                                <div key={payment.reference} className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
                                    <div className="flex items-center space-x-3">
                                        <CheckCircle className="w-5 h-5 text-green-600" />
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                {new Date(payment.paidAt).toLocaleDateString('en-US', { 
                                                    year: 'numeric', 
                                                    month: 'long' 
                                                })}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                Paid on {new Date(payment.paidAt).toLocaleDateString()}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {payment.paymentMethod} • {payment.reference}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold text-gray-900">
                                            {billingInfo?.currency}{payment.amount}
                                        </p>
                                        <p className={`text-xs ${
                                            payment.status === 'success' ? 'text-green-600' : 'text-red-600'
                                        }`}>
                                            {payment.status}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8 text-gray-500">
                                <CreditCard className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                <p>No payment history yet</p>
                                <p className="text-sm mt-1">Your payments will appear here once made</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}