"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User } from "@/lib/types";
import { 
    getStaffMembers, createStaffMember, updateStaffMember, 
    deleteStaffMember, updateStaffStatus 
} from "@/lib/actions/staff.actions";
import { 
    Plus, Edit3, Trash2, Search, Users, Clock, DollarSign, Phone, Mail, 
    Calendar, MapPin, Shield, Award, AlertCircle, CheckCircle, X, Save,
    UserPlus, UserCheck, UserX, Settings, MoreVertical, Eye, EyeOff, ArrowLeft
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ROLES, type Role } from "@/lib/permissions";
import PermissionGate from "@/components/PermissionGate";
import { PERMISSIONS } from "@/lib/permissions";
import { usePermissions } from "@/lib/hooks/usePermissions";

interface StaffClientProps {
    params: { storeId: string; branchId: string; };
    user: User;
}

interface StaffMember {
    id: string; firstName: string; lastName: string; email: string; phone: string;
    role: Role;
    status: 'active' | 'inactive' | 'on-break' | 'clocked-out';
    hourlyRate: number; hoursWorked: number; totalEarnings: number;
    hireDate: Date; lastLogin: Date; permissions: string[];
    address?: string; emergencyContact?: string; notes?: string;
    schedule: { day: string; start: string; end: string; }[];
}



const roleColors: Record<Role, string> = {
    [ROLES.OWNER]: "bg-purple-100 text-purple-800 border-purple-200",
    [ROLES.ADMIN]: "bg-indigo-100 text-indigo-800 border-indigo-200",
    [ROLES.MANAGER]: "bg-blue-100 text-blue-800 border-blue-200",
    [ROLES.WAITER]: "bg-green-100 text-green-800 border-green-200",
    [ROLES.CHEF]: "bg-orange-100 text-orange-800 border-orange-200",
    [ROLES.CASHIER]: "bg-yellow-100 text-yellow-800 border-yellow-200",
    [ROLES.HOST]: "bg-pink-100 text-pink-800 border-pink-200"
};

const statusColors = {
    active: "bg-green-100 text-green-800",
    inactive: "bg-red-100 text-red-800",
    "on-break": "bg-yellow-100 text-yellow-800",
    "clocked-out": "bg-gray-100 text-gray-800"
};

export default function StaffClient({ params, user }: StaffClientProps) {
    const [staff, setStaff] = useState<StaffMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterRole, setFilterRole] = useState<string>("all");
    const [filterStatus, setFilterStatus] = useState<string>("all");
    const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newStaff, setNewStaff] = useState<Partial<StaffMember>>({
        firstName: "", lastName: "", email: "", phone: "", role: ROLES.WAITER,
        status: "active", hourlyRate: 15, permissions: [], schedule: []
    });
    
    const { hasPermission, canAccessRole } = usePermissions(user);
    
    useEffect(() => {
        loadData();
    }, [params.branchId]);
    
    const loadData = async () => {
        try {
            setLoading(true);
            const staffData = await getStaffMembers(params.branchId);
            setStaff(staffData.map((member: any) => ({
                ...member,
                id: member._id,
                hireDate: new Date(member.createdAt),
                lastLogin: new Date(member.lastLogin || member.updatedAt),
                hoursWorked: member.hoursWorked || 0,
                totalEarnings: member.totalEarnings || 0,
                schedule: member.schedule || []
            })));
        } catch (error) {
            console.error('Error loading staff data:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredStaff = staff
        .filter(member => 
            `${member.firstName} ${member.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
            member.email.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .filter(member => filterRole === "all" || member.role === filterRole)
        .filter(member => filterStatus === "all" || member.status === filterStatus);

    const handleUpdateStatus = async (id: string, status: StaffMember['status']) => {
        try {
            await updateStaffStatus(id, status);
            await loadData();
        } catch (error) {
            console.error('Error updating staff status:', error);
        }
    };

    const handleDeleteStaff = async (id: string) => {
        try {
            await deleteStaffMember(id);
            await loadData();
        } catch (error) {
            console.error('Error deleting staff member:', error);
        }
    };

    const handleSaveStaff = async () => {
        try {
            if (editingStaff) {
                await updateStaffMember(editingStaff.id, {
                    firstName: editingStaff.firstName,
                    lastName: editingStaff.lastName,
                    email: editingStaff.email,
                    phone: editingStaff.phone,
                    role: editingStaff.role,
                    hourlyRate: editingStaff.hourlyRate,
                    status: editingStaff.status
                });
            } else if (newStaff.firstName && newStaff.lastName && newStaff.email) {
                await createStaffMember({
                    branchId: params.branchId,
                    firstName: newStaff.firstName!,
                    lastName: newStaff.lastName!,
                    email: newStaff.email!,
                    phone: newStaff.phone,
                    role: newStaff.role!,
                    hourlyRate: newStaff.hourlyRate!,
                    status: newStaff.status!
                });
            }
            
            setEditingStaff(null);
            setShowAddModal(false);
            setNewStaff({ firstName: "", lastName: "", email: "", phone: "", role: "server", status: "active", hourlyRate: 15, permissions: [], schedule: [] });
            await loadData();
        } catch (error) {
            console.error('Error saving staff member:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading staff...</p>
                </div>
            </div>
        );
    }
    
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
                                <h1 className="text-3xl font-bold text-gray-900 mb-2">Staff Management</h1>
                                <p className="text-gray-600">{staff.length} team members • {staff.filter(s => s.status === 'active').length} active</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <PermissionGate user={user} requiredPermissions={[PERMISSIONS.MANAGE_STAFF]}>
                                <button onClick={() => setShowAddModal(true)} className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2">
                                    <UserPlus className="w-4 h-4" /> Add Staff
                                </button>
                            </PermissionGate>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <Users className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{staff.length}</p>
                                <p className="text-gray-600 text-sm">Total Staff</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                <UserCheck className="w-6 h-6 text-green-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{staff.filter(s => s.status === 'active').length}</p>
                                <p className="text-gray-600 text-sm">Active Now</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                <Clock className="w-6 h-6 text-orange-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{staff.reduce((sum, s) => sum + s.hoursWorked, 0)}</p>
                                <p className="text-gray-600 text-sm">Total Hours</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                <DollarSign className="w-6 h-6 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">${staff.reduce((sum, s) => sum + s.totalEarnings, 0).toLocaleString()}</p>
                                <p className="text-gray-600 text-sm">Total Payroll</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white/80 backdrop-blur-md rounded-2xl p-4 border border-white/20 mb-6">
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="relative flex-1 min-w-64">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input type="text" placeholder="Search staff..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-white/60 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}
                            className="bg-white/60 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="all">All Roles</option>
                            <option value={ROLES.OWNER}>Owner</option>
                            <option value={ROLES.ADMIN}>Admin</option>
                            <option value={ROLES.MANAGER}>Manager</option>
                            <option value={ROLES.WAITER}>Waiter</option>
                            <option value={ROLES.CHEF}>Chef</option>
                            <option value={ROLES.CASHIER}>Cashier</option>
                            <option value={ROLES.HOST}>Host</option>
                        </select>
                        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
                            className="bg-white/60 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="on-break">On Break</option>
                            <option value="clocked-out">Clocked Out</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                </div>

                {/* Staff Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {filteredStaff.map((member, index) => (
                            <motion.div key={member.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: index * 0.05 }}
                                className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:shadow-lg transition-all">
                                
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold">
                                            {member.firstName[0]}{member.lastName[0]}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">{member.firstName} {member.lastName}</h3>
                                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium border ${roleColors[member.role]}`}>
                                                {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                                            </span>
                                        </div>
                                    </div>
                                    <PermissionGate user={user} requiredPermissions={[PERMISSIONS.MANAGE_STAFF]}>
                                        <div className="flex items-center gap-1">
                                            {canAccessRole(member.role) && (
                                                <>
                                                    <button onClick={() => setEditingStaff(member)} className="text-blue-600 hover:text-blue-800 p-1">
                                                        <Edit3 className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => handleDeleteStaff(member.id)} className="text-red-600 hover:text-red-800 p-1">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </PermissionGate>
                                </div>

                                <div className="space-y-3 mb-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600 text-sm">Status:</span>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[member.status]}`}>
                                            {member.status.replace('-', ' ').toUpperCase()}
                                        </span>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 text-gray-600 text-sm">
                                        <Mail className="w-4 h-4" />
                                        <span>{member.email}</span>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 text-gray-600 text-sm">
                                        <Phone className="w-4 h-4" />
                                        <span>{member.phone}</span>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 text-gray-600 text-sm">
                                        <DollarSign className="w-4 h-4" />
                                        <span>${member.hourlyRate}/hr</span>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 text-gray-600 text-sm">
                                        <Clock className="w-4 h-4" />
                                        <span>{member.hoursWorked}h worked</span>
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 pt-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-gray-600 text-sm">Total Earnings:</span>
                                        <span className="font-bold text-gray-900">${member.totalEarnings.toLocaleString()}</span>
                                    </div>
                                    
                                    <div className="flex gap-2">
                                        {member.status === 'clocked-out' && (
                                            <button onClick={() => handleUpdateStatus(member.id, 'active')} className="flex-1 bg-green-100 hover:bg-green-200 text-green-800 py-2 px-3 rounded-lg text-sm font-medium transition-all">
                                                Clock In
                                            </button>
                                        )}
                                        {member.status === 'active' && (
                                            <>
                                                <button onClick={() => handleUpdateStatus(member.id, 'on-break')} className="flex-1 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 py-2 px-3 rounded-lg text-sm font-medium transition-all">
                                                    Break
                                                </button>
                                                <button onClick={() => handleUpdateStatus(member.id, 'clocked-out')} className="flex-1 bg-red-100 hover:bg-red-200 text-red-800 py-2 px-3 rounded-lg text-sm font-medium transition-all">
                                                    Clock Out
                                                </button>
                                            </>
                                        )}
                                        {member.status === 'on-break' && (
                                            <button onClick={() => handleUpdateStatus(member.id, 'active')} className="flex-1 bg-blue-100 hover:bg-blue-200 text-blue-800 py-2 px-3 rounded-lg text-sm font-medium transition-all">
                                                Return
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {filteredStaff.length === 0 && (
                    <div className="text-center py-12">
                        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-8 border border-white/20">
                            <Users className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                            <h3 className="text-xl font-bold text-gray-900 mb-2">No Staff Found</h3>
                            <p className="text-gray-600">No staff members match your current filters.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {(showAddModal || editingStaff) && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-gray-900">{editingStaff ? 'Edit Staff Member' : 'Add New Staff'}</h2>
                                <button onClick={() => { setEditingStaff(null); setShowAddModal(false); }} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                                        <input type="text" value={editingStaff?.firstName || newStaff.firstName} onChange={(e) => editingStaff ? setEditingStaff({...editingStaff, firstName: e.target.value}) : setNewStaff({...newStaff, firstName: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                                        <input type="text" value={editingStaff?.lastName || newStaff.lastName} onChange={(e) => editingStaff ? setEditingStaff({...editingStaff, lastName: e.target.value}) : setNewStaff({...newStaff, lastName: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                        <input type="email" value={editingStaff?.email || newStaff.email} onChange={(e) => editingStaff ? setEditingStaff({...editingStaff, email: e.target.value}) : setNewStaff({...newStaff, email: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                        <input type="tel" value={editingStaff?.phone || newStaff.phone} onChange={(e) => editingStaff ? setEditingStaff({...editingStaff, phone: e.target.value}) : setNewStaff({...newStaff, phone: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                                        <select value={editingStaff?.role || newStaff.role} onChange={(e) => editingStaff ? setEditingStaff({...editingStaff, role: e.target.value as Role}) : setNewStaff({...newStaff, role: e.target.value as Role})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                            {Object.entries(ROLES)
                                                .filter(([_, role]) => canAccessRole(role))
                                                .map(([key, role]) => (
                                                    <option key={role} value={role}>
                                                        {key.charAt(0) + key.slice(1).toLowerCase()}
                                                    </option>
                                                ))
                                            }
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                        <select value={editingStaff?.status || newStaff.status} onChange={(e) => editingStaff ? setEditingStaff({...editingStaff, status: e.target.value as any}) : setNewStaff({...newStaff, status: e.target.value as any})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                            <option value="clocked-out">Clocked Out</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Hourly Rate ($)</label>
                                        <input type="number" step="0.01" value={editingStaff?.hourlyRate || newStaff.hourlyRate} onChange={(e) => editingStaff ? setEditingStaff({...editingStaff, hourlyRate: parseFloat(e.target.value) || 0}) : setNewStaff({...newStaff, hourlyRate: parseFloat(e.target.value) || 0})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex gap-3 mt-6">
                                <button onClick={() => { setEditingStaff(null); setShowAddModal(false); }} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-lg font-medium transition-all">
                                    Cancel
                                </button>
                                <button onClick={handleSaveStaff} className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2">
                                    <Save className="w-4 h-4" />
                                    {editingStaff ? 'Update' : 'Add'} Staff
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}