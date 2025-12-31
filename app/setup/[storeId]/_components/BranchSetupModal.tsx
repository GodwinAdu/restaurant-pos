"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Building, MapPin, User, Phone, Mail, Clock, Sparkles, Trash2, Plus } from "lucide-react";
import { createBranch } from "@/lib/actions/branch.actions";
import { motion } from "framer-motion";

interface BranchSetupModalProps {
    storeId: string;
}

export default function BranchSetupModal({ storeId }: BranchSetupModalProps) {
    const [formData, setFormData] = useState({
        name: "",
        location: "",
        manager: "",
        phone: "",
        email: "",
        operatingHours: [
            { day: "Monday", openingTime: "09:00", closingTime: "22:00", isOpen: true },
            { day: "Tuesday", openingTime: "09:00", closingTime: "22:00", isOpen: true },
            { day: "Wednesday", openingTime: "09:00", closingTime: "22:00", isOpen: true },
            { day: "Thursday", openingTime: "09:00", closingTime: "22:00", isOpen: true },
            { day: "Friday", openingTime: "09:00", closingTime: "22:00", isOpen: true },
            { day: "Saturday", openingTime: "09:00", closingTime: "22:00", isOpen: true },
            { day: "Sunday", openingTime: "10:00", closingTime: "21:00", isOpen: true },
        ],
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        // Get current user from cookies
        const token = document.cookie.split(';').find(c => c.trim().startsWith('token='))?.split('=')[1];
        let userId = null;
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                userId = payload.userId;
            } catch (e) {
                console.error('Error parsing token:', e);
            }
        }
        
        const data = {
            storeId,
            name: formData.name,
            location: formData.location,
            phone: formData.phone,
            email: formData.email,
            manager: formData.manager,
            operatingHours: formData.operatingHours,
            userId
        };

        console.log("Submitting branch data:", data);

        try {
            const result = await createBranch(data);
            console.log("Branch created successfully:", result);
            if (result.success) {
                window.location.href = `/dashboard/${storeId}/${result._id}`;
            }
        } catch (error: any) {
            setError(error.message || "An error occurred while creating the branch");
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleHoursChange = (dayIndex: number, field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            operatingHours: prev.operatingHours.map((hour, index) => 
                index === dayIndex ? { ...hour, [field]: value } : hour
            )
        }));
    };

    const toggleDayStatus = (dayIndex: number) => {
        setFormData(prev => ({
            ...prev,
            operatingHours: prev.operatingHours.map((hour, index) => 
                index === dayIndex ? { ...hour, isOpen: !hour.isOpen } : hour
            )
        }));
    };

    const removeDayHours = (dayIndex: number) => {
        setFormData(prev => ({
            ...prev,
            operatingHours: prev.operatingHours.filter((_, index) => index !== dayIndex)
        }));
    };

    const addDayHours = () => {
        const availableDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        const usedDays = formData.operatingHours.map(h => h.day);
        const nextDay = availableDays.find(day => !usedDays.includes(day));
        
        if (nextDay) {
            setFormData(prev => ({
                ...prev,
                operatingHours: [...prev.operatingHours, {
                    day: nextDay,
                    openingTime: "09:00",
                    closingTime: "22:00",
                    isOpen: true
                }]
            }));
        }
    };

    return (
        <div className="fixed inset-0 bg-gradient-to-br from-slate-900/95 via-purple-900/95 to-slate-900/95 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden">
                <motion.div 
                    className="absolute top-20 left-20 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl"
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.6, 0.3],
                    }}
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                />
                <motion.div 
                    className="absolute bottom-20 right-20 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl"
                    animate={{
                        scale: [1.2, 1, 1.2],
                        opacity: [0.4, 0.7, 0.4],
                    }}
                    transition={{
                        duration: 10,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                />
            </div>

            <motion.div 
                className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 shadow-2xl"
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                {/* Header */}
                <div className="relative p-8 text-center border-b border-white/20">
                    <motion.div 
                        className="absolute top-4 right-4 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    >
                        <Sparkles className="w-4 h-4 text-yellow-800" />
                    </motion.div>
                    
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <h2 className="text-4xl font-bold text-white mb-2">Create Your First Branch</h2>
                        <p className="text-gray-300 text-lg">
                            Set up your restaurant branch to start managing operations
                        </p>
                    </motion.div>
                </div>

                {/* Form Content */}
                <div className="p-8">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {error && (
                            <motion.div 
                                className="bg-red-500/20 border border-red-500/30 rounded-xl p-4"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                            >
                                <p className="text-red-300">{error}</p>
                            </motion.div>
                        )}

                        {/* Basic Information */}
                        <motion.div 
                            className="space-y-6"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <h3 className="text-xl font-semibold text-white border-b border-white/20 pb-3">
                                Basic Information
                            </h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-white font-medium">Branch Name *</Label>
                                    <div className="relative">
                                        <Building className="absolute left-3 top-3 h-5 w-5 text-gray-300" />
                                        <Input
                                            id="name"
                                            name="name"
                                            type="text"
                                            placeholder="e.g., Main Branch, Downtown Location"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className="pl-12 bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:border-orange-400 rounded-xl h-12"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="location" className="text-white font-medium">Location</Label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-300" />
                                        <Input
                                            id="location"
                                            name="location"
                                            type="text"
                                            placeholder="Branch address or area"
                                            value={formData.location}
                                            onChange={handleChange}
                                            className="pl-12 bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:border-orange-400 rounded-xl h-12"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="manager" className="text-white font-medium">Manager Name</Label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-3 h-5 w-5 text-gray-300" />
                                        <Input
                                            id="manager"
                                            name="manager"
                                            type="text"
                                            placeholder="Branch manager name"
                                            value={formData.manager}
                                            onChange={handleChange}
                                            className="pl-12 bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:border-orange-400 rounded-xl h-12"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="phone" className="text-white font-medium">Phone Number</Label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-300" />
                                        <Input
                                            id="phone"
                                            name="phone"
                                            type="tel"
                                            placeholder="Branch phone number"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            className="pl-12 bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:border-orange-400 rounded-xl h-12"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="email" className="text-white font-medium">Email</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-300" />
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            placeholder="Branch email address"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="pl-12 bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:border-orange-400 rounded-xl h-12"
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Operating Hours */}
                        <motion.div 
                            className="space-y-6"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            <div className="flex items-center space-x-3">
                                <Clock className="w-6 h-6 text-orange-400" />
                                <h3 className="text-xl font-semibold text-white">Operating Hours</h3>
                            </div>
                            
                            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                                <div className="grid gap-4">
                                    {formData.operatingHours.map((hour, index) => (
                                        <motion.div 
                                            key={hour.day} 
                                            className={`flex items-center space-x-4 p-4 rounded-xl border transition-all duration-300 ${
                                                hour.isOpen 
                                                    ? 'bg-white/10 border-white/20' 
                                                    : 'bg-red-500/10 border-red-500/30'
                                            }`}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.5 + index * 0.1 }}
                                        >
                                            <div className="w-24 font-medium text-white">{hour.day}</div>
                                            
                                            {hour.isOpen ? (
                                                <div className="flex items-center space-x-2 flex-1">
                                                    <Input
                                                        type="time"
                                                        value={hour.openingTime}
                                                        onChange={(e) => handleHoursChange(index, 'openingTime', e.target.value)}
                                                        className="bg-white/10 border-white/20 text-white rounded-lg h-10"
                                                    />
                                                    <span className="text-gray-400 font-medium">to</span>
                                                    <Input
                                                        type="time"
                                                        value={hour.closingTime}
                                                        onChange={(e) => handleHoursChange(index, 'closingTime', e.target.value)}
                                                        className="bg-white/10 border-white/20 text-white rounded-lg h-10"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="flex-1 text-red-300 font-medium">Closed</div>
                                            )}
                                            
                                            <div className="flex items-center space-x-2">
                                                <button
                                                    type="button"
                                                    onClick={() => toggleDayStatus(index)}
                                                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                                                        hour.isOpen
                                                            ? 'bg-green-500/20 text-green-300 hover:bg-green-500/30'
                                                            : 'bg-red-500/20 text-red-300 hover:bg-red-500/30'
                                                    }`}
                                                >
                                                    {hour.isOpen ? 'Open' : 'Closed'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => removeDayHours(index)}
                                                    className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded-lg transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}
                                    
                                    {formData.operatingHours.length < 7 && (
                                        <motion.button
                                            type="button"
                                            onClick={addDayHours}
                                            className="flex items-center justify-center space-x-2 p-4 border-2 border-dashed border-white/30 rounded-xl text-white hover:border-orange-400 hover:bg-orange-500/10 transition-all duration-300"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: 0.8 }}
                                        >
                                            <Plus className="w-5 h-5" />
                                            <span>Add Day</span>
                                        </motion.button>
                                    )}
                                </div>
                            </div>
                        </motion.div>

                        {/* Submit Button */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                        >
                            <Button 
                                type="submit" 
                                className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-semibold py-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl text-lg" 
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                                        Creating Branch...
                                    </>
                                ) : (
                                    <>
                                        <Building className="mr-3 h-5 w-5" />
                                        Create Branch & Continue
                                    </>
                                )}
                            </Button>
                        </motion.div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
}