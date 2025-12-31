"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User } from "@/lib/types";
import { 
    getTables, createTable, updateTableStatus, seatParty, updateTableBill, deleteTable,
    getReservations, createReservation
} from "@/lib/actions/table.actions";
import { getStaffMembers } from "@/lib/actions/staff.actions";
import { 
    Plus, Users, Clock, DollarSign, CheckCircle, XCircle, AlertTriangle, 
    Edit3, Trash2, Eye, RotateCcw, Coffee, Utensils, Receipt, Timer,
    Calendar, Save, X, UserPlus, Phone, Mail, MapPin, Settings
} from "lucide-react";

interface TablesClientProps {
    params: { storeId: string; branchId: string; };
    user: User;
}

interface Table {
    id: string; number: number; seats: number; section: string;
    status: 'available' | 'occupied' | 'reserved' | 'cleaning' | 'out-of-order';
    currentOrder?: string; server?: string; partySize?: number;
    seatedAt?: Date; estimatedTurnover?: Date; totalBill?: number;
    notes?: string; reservationName?: string; reservationTime?: Date;
}

interface Reservation {
    id: string; tableNumber: number; customerName: string; customerPhone: string;
    partySize: number; reservationTime: Date; status: 'confirmed' | 'seated' | 'cancelled' | 'no-show';
    notes?: string; specialRequests?: string[];
}



const statusColors = {
    available: "bg-green-100 text-green-800 border-green-200",
    occupied: "bg-blue-100 text-blue-800 border-blue-200",
    reserved: "bg-yellow-100 text-yellow-800 border-yellow-200",
    cleaning: "bg-orange-100 text-orange-800 border-orange-200",
    "out-of-order": "bg-red-100 text-red-800 border-red-200"
};

const sectionColors = {
    Window: "bg-blue-50 border-blue-200",
    Center: "bg-gray-50 border-gray-200",
    Patio: "bg-green-50 border-green-200",
    Private: "bg-purple-50 border-purple-200",
    Bar: "bg-orange-50 border-orange-200"
};

export default function TablesClient({ params, user }: TablesClientProps) {
    const [tables, setTables] = useState<Table[]>([]);
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [staff, setStaff] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedSection, setSelectedSection] = useState<string>("all");
    const [selectedTable, setSelectedTable] = useState<Table | null>(null);
    const [showReservations, setShowReservations] = useState(false);
    const [showSeatModal, setShowSeatModal] = useState(false);
    const [showReservationModal, setShowReservationModal] = useState(false);
    const [showAddTableModal, setShowAddTableModal] = useState(false);
    const [seatForm, setSeatForm] = useState({ partySize: 2, server: 'Alice', notes: '' });
    const [reservationForm, setReservationForm] = useState({
        customerName: '', customerPhone: '', partySize: 2, reservationTime: '',
        tableNumber: 0, notes: '', specialRequests: ''
    });
    const [newTable, setNewTable] = useState({ number: 0, seats: 4, section: 'Center' });
    
    useEffect(() => {
        loadData();
    }, [params.branchId]);
    
    const loadData = async () => {
        try {
            setLoading(true);
            const [tablesData, reservationsData, staffData] = await Promise.all([
                getTables(params.branchId),
                getReservations(params.branchId),
                getStaffMembers(params.branchId)
            ]);
            
            setTables(tablesData.map((t: any) => ({ ...t, id: t._id })));
            setReservations(reservationsData.map((r: any) => ({ ...r, id: r._id })));
            setStaff(staffData);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const sections = ["all", ...Array.from(new Set(tables.map(t => t.section)))];
    const filteredTables = selectedSection === "all" ? tables : tables.filter(t => t.section === selectedSection);

    const handleUpdateTableStatus = async (id: string, status: Table['status']) => {
        try {
            await updateTableStatus(id, status);
            await loadData();
        } catch (error) {
            console.error('Error updating table status:', error);
        }
    };

    const handleSeatParty = async (tableId: string) => {
        try {
            await seatParty(tableId, {
                partySize: seatForm.partySize,
                server: seatForm.server,
                notes: seatForm.notes
            });
            setShowSeatModal(false);
            setSeatForm({ partySize: 2, server: staff[0]?.firstName || 'Staff', notes: '' });
            await loadData();
        } catch (error) {
            console.error('Error seating party:', error);
        }
    };
    
    const handleAddReservation = async () => {
        try {
            await createReservation({
                branchId: params.branchId,
                tableNumber: reservationForm.tableNumber,
                customerName: reservationForm.customerName,
                customerPhone: reservationForm.customerPhone,
                partySize: reservationForm.partySize,
                reservationTime: new Date(reservationForm.reservationTime),
                notes: reservationForm.notes,
                specialRequests: reservationForm.specialRequests,
                createdBy: user._id
            });
            
            setShowReservationModal(false);
            setReservationForm({ customerName: '', customerPhone: '', partySize: 2, reservationTime: '', tableNumber: 0, notes: '', specialRequests: '' });
            await loadData();
        } catch (error) {
            console.error('Error creating reservation:', error);
        }
    };
    
    const handleAddTable = async () => {
        try {
            await createTable({
                branchId: params.branchId,
                number: newTable.number,
                seats: newTable.seats,
                section: newTable.section
            });
            
            setShowAddTableModal(false);
            setNewTable({ number: 0, seats: 4, section: 'Center' });
            await loadData();
        } catch (error) {
            console.error('Error creating table:', error);
        }
    };
    
    const handleDeleteTable = async (id: string) => {
        try {
            await deleteTable(id);
            setSelectedTable(null);
            await loadData();
        } catch (error) {
            console.error('Error deleting table:', error);
        }
    };
    
    const handleUpdateBill = async (tableId: string, amount: number) => {
        try {
            await updateTableBill(tableId, amount);
            await loadData();
        } catch (error) {
            console.error('Error updating bill:', error);
        }
    };

    const getTableDuration = (table: Table) => {
        if (!table.seatedAt) return null;
        const duration = Date.now() - table.seatedAt.getTime();
        const minutes = Math.floor(duration / 60000);
        const hours = Math.floor(minutes / 60);
        return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
    };

    const occupiedTables = tables.filter(t => t.status === 'occupied').length;
    const availableTables = tables.filter(t => t.status === 'available').length;
    const totalRevenue = tables.reduce((sum, t) => sum + (t.totalBill || 0), 0);
    const avgPartySize = tables.filter(t => t.partySize).reduce((sum, t, _, arr) => sum + (t.partySize || 0) / arr.length, 0);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading tables...</p>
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
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">Table Management</h1>
                            <p className="text-gray-600">{tables.length} tables • {occupiedTables} occupied • {availableTables} available</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <button onClick={() => setShowAddTableModal(true)} className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2">
                                <Plus className="w-4 h-4" /> Add Table
                            </button>
                            <button onClick={() => setShowReservationModal(true)} className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2">
                                <Calendar className="w-4 h-4" /> New Reservation
                            </button>
                            <button onClick={() => setShowReservations(!showReservations)} className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${showReservations ? 'bg-blue-500 text-white' : 'bg-white/60 text-gray-700 border border-gray-200'}`}>
                                <Eye className="w-4 h-4" />
                                {showReservations ? 'Hide' : 'Show'} Reservations
                            </button>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <Users className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{occupiedTables}/{tables.length}</p>
                                <p className="text-gray-600 text-sm">Tables Occupied</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                <DollarSign className="w-6 h-6 text-green-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">${totalRevenue.toFixed(2)}</p>
                                <p className="text-gray-600 text-sm">Current Revenue</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                <Users className="w-6 h-6 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{avgPartySize.toFixed(1)}</p>
                                <p className="text-gray-600 text-sm">Avg Party Size</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                <Clock className="w-6 h-6 text-orange-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{reservations.length}</p>
                                <p className="text-gray-600 text-sm">Reservations Today</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section Filter */}
                <div className="bg-white/80 backdrop-blur-md rounded-2xl p-4 border border-white/20 mb-6">
                    <div className="flex flex-wrap gap-2">
                        {sections.map(section => (
                            <button key={section} onClick={() => setSelectedSection(section)}
                                className={`px-4 py-2 rounded-lg transition-all ${selectedSection === section ? 'bg-blue-500 text-white' : 'bg-white/60 text-gray-700 hover:bg-white/80'}`}>
                                {section === 'all' ? 'All Sections' : section}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Tables Grid */}
                    <div className="lg:col-span-2">
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            <AnimatePresence>
                                {filteredTables.map((table, index) => (
                                    <motion.div key={table.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: index * 0.05 }}
                                        onClick={() => setSelectedTable(table)}
                                        className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all hover:shadow-lg ${sectionColors[table.section]} ${statusColors[table.status]}`}>
                                        
                                        <div className="text-center">
                                            <div className="w-16 h-16 mx-auto mb-3 bg-white/50 rounded-full flex items-center justify-center">
                                                <span className="text-2xl font-bold text-gray-800">{table.number}</span>
                                            </div>
                                            
                                            <div className="space-y-1">
                                                <p className="font-medium text-gray-900">{table.seats} seats</p>
                                                <p className="text-xs text-gray-600">{table.section}</p>
                                                
                                                {table.status === 'occupied' && (
                                                    <>
                                                        <p className="text-xs font-medium text-blue-800">{table.partySize} guests</p>
                                                        <p className="text-xs text-blue-600">{getTableDuration(table)}</p>
                                                        {table.totalBill && <p className="text-xs font-bold text-green-600">${table.totalBill}</p>}
                                                    </>
                                                )}
                                                
                                                {table.status === 'reserved' && (
                                                    <p className="text-xs font-medium text-yellow-800">{table.reservationName}</p>
                                                )}
                                                
                                                {table.status === 'out-of-order' && table.notes && (
                                                    <p className="text-xs text-red-600">{table.notes}</p>
                                                )}
                                            </div>
                                        </div>
                                        
                                        <div className="absolute top-2 right-2">
                                            {table.status === 'occupied' && <Users className="w-4 h-4 text-blue-600" />}
                                            {table.status === 'available' && <CheckCircle className="w-4 h-4 text-green-600" />}
                                            {table.status === 'reserved' && <Clock className="w-4 h-4 text-yellow-600" />}
                                            {table.status === 'cleaning' && <RotateCcw className="w-4 h-4 text-orange-600" />}
                                            {table.status === 'out-of-order' && <XCircle className="w-4 h-4 text-red-600" />}
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Quick Actions */}
                        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
                            <div className="space-y-3">
                                <button onClick={() => { setSelectedTable(tables.find(t => t.status === 'available') || null); setShowSeatModal(true); }} disabled={!tables.some(t => t.status === 'available')} className="w-full bg-green-100 hover:bg-green-200 disabled:bg-gray-100 disabled:text-gray-400 text-green-800 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2">
                                    <UserPlus className="w-4 h-4" />
                                    Seat Walk-in
                                </button>
                                <button onClick={() => setShowReservationModal(true)} className="w-full bg-blue-100 hover:bg-blue-200 text-blue-800 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    New Reservation
                                </button>
                                <button onClick={() => { tables.filter(t => t.status === 'available').forEach(t => handleUpdateTableStatus(t.id, 'cleaning')); }} className="w-full bg-orange-100 hover:bg-orange-200 text-orange-800 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2">
                                    <RotateCcw className="w-4 h-4" />
                                    Clean All Available
                                </button>
                            </div>
                        </div>

                        {/* Reservations */}
                        {showReservations && (
                            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                                <h3 className="text-lg font-bold text-gray-900 mb-4">Today's Reservations</h3>
                                <div className="space-y-3">
                                    {reservations.map(reservation => (
                                        <div key={reservation.id} className="p-3 bg-white/50 rounded-lg border border-white/30">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="font-medium text-gray-900">{reservation.customerName}</span>
                                                <span className="text-sm text-gray-600">Table {reservation.tableNumber}</span>
                                            </div>
                                            <div className="text-sm text-gray-600">
                                                <p>{reservation.reservationTime.toLocaleTimeString()} • {reservation.partySize} guests</p>
                                                <p>{reservation.customerPhone}</p>
                                            </div>
                                            {reservation.specialRequests && (
                                                <div className="mt-2 text-xs text-yellow-700">
                                                    {reservation.specialRequests.join(', ')}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Table Details */}
                        {selectedTable && (
                            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                                <h3 className="text-lg font-bold text-gray-900 mb-4">Table {selectedTable.number}</h3>
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Status:</span>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[selectedTable.status]}`}>
                                            {selectedTable.status.replace('-', ' ').toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Seats:</span>
                                        <span className="font-medium">{selectedTable.seats}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Section:</span>
                                        <span className="font-medium">{selectedTable.section}</span>
                                    </div>
                                    
                                    {selectedTable.status === 'occupied' && (
                                        <>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Server:</span>
                                                <span className="font-medium">{selectedTable.server}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Party Size:</span>
                                                <span className="font-medium">{selectedTable.partySize}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Duration:</span>
                                                <span className="font-medium">{getTableDuration(selectedTable)}</span>
                                            </div>
                                            {selectedTable.totalBill && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Current Bill:</span>
                                                    <span className="font-bold text-green-600">${selectedTable.totalBill}</span>
                                                </div>
                                            )}
                                        </>
                                    )}
                                    
                                    <div className="pt-3 border-t border-gray-200 space-y-2">
                                        {selectedTable.status === 'available' && (
                                            <button onClick={() => setShowSeatModal(true)} className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg font-medium transition-all">
                                                Seat Party
                                            </button>
                                        )}
                                        {selectedTable.status === 'occupied' && (
                                            <>
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleUpdateBill(selectedTable.id, 25)} className="flex-1 bg-green-100 hover:bg-green-200 text-green-800 py-2 rounded-lg text-sm font-medium transition-all">
                                                        +$25
                                                    </button>
                                                    <button onClick={() => handleUpdateBill(selectedTable.id, 50)} className="flex-1 bg-green-100 hover:bg-green-200 text-green-800 py-2 rounded-lg text-sm font-medium transition-all">
                                                        +$50
                                                    </button>
                                                </div>
                                                <button onClick={() => handleUpdateTableStatus(selectedTable.id, 'cleaning')} className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg font-medium transition-all">
                                                    Clear Table
                                                </button>
                                                <button className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2">
                                                    <Receipt className="w-4 h-4" />
                                                    Print Bill
                                                </button>
                                            </>
                                        )}
                                        {selectedTable.status === 'cleaning' && (
                                            <button onClick={() => handleUpdateTableStatus(selectedTable.id, 'available')} className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg font-medium transition-all">
                                                Mark Clean
                                            </button>
                                        )}
                                        {selectedTable.status === 'out-of-order' && (
                                            <button onClick={() => handleUpdateTableStatus(selectedTable.id, 'available')} className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg font-medium transition-all">
                                                Mark Fixed
                                            </button>
                                        )}
                                        <button onClick={() => handleDeleteTable(selectedTable.id)} className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2">
                                            <Trash2 className="w-4 h-4" />
                                            Delete Table
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            
            {/* Seat Party Modal */}
            <AnimatePresence>
                {showSeatModal && selectedTable && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-2xl p-6 w-full max-w-md">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-gray-900">Seat Party - Table {selectedTable.number}</h2>
                                <button onClick={() => setShowSeatModal(false)} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Party Size</label>
                                    <input type="number" min="1" max={selectedTable.seats} value={seatForm.partySize} onChange={(e) => setSeatForm({...seatForm, partySize: parseInt(e.target.value) || 1})} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Server</label>
                                    <select value={seatForm.server} onChange={(e) => setSeatForm({...seatForm, server: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        {staff.filter(s => s.role === 'server' || s.role === 'manager').map(s => (
                                            <option key={s._id} value={s.firstName}>{s.firstName} {s.lastName}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                                    <textarea value={seatForm.notes} onChange={(e) => setSeatForm({...seatForm, notes: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" rows={2} placeholder="Special requests..." />
                                </div>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button onClick={() => setShowSeatModal(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-lg font-medium transition-all">Cancel</button>
                                <button onClick={() => handleSeatParty(selectedTable.id)} className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white py-3 rounded-lg font-medium transition-all">Seat Party</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            {/* New Reservation Modal */}
            <AnimatePresence>
                {showReservationModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-gray-900">New Reservation</h2>
                                <button onClick={() => setShowReservationModal(false)} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                                    <input type="text" value={reservationForm.customerName} onChange={(e) => setReservationForm({...reservationForm, customerName: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Full name" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                    <input type="tel" value={reservationForm.customerPhone} onChange={(e) => setReservationForm({...reservationForm, customerPhone: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="(555) 123-4567" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Party Size</label>
                                        <input type="number" min="1" value={reservationForm.partySize} onChange={(e) => setReservationForm({...reservationForm, partySize: parseInt(e.target.value) || 1})} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Table</label>
                                        <select value={reservationForm.tableNumber} onChange={(e) => setReservationForm({...reservationForm, tableNumber: parseInt(e.target.value)})} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                            <option value={0}>Select Table</option>
                                            {tables.filter(t => t.status === 'available' && t.seats >= reservationForm.partySize).map(table => (
                                                <option key={table.id} value={table.number}>Table {table.number} ({table.seats} seats)</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
                                    <input type="datetime-local" value={reservationForm.reservationTime} onChange={(e) => setReservationForm({...reservationForm, reservationTime: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests</label>
                                    <textarea value={reservationForm.specialRequests} onChange={(e) => setReservationForm({...reservationForm, specialRequests: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" rows={2} placeholder="Birthday, dietary restrictions..." />
                                </div>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button onClick={() => setShowReservationModal(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-lg font-medium transition-all">Cancel</button>
                                <button onClick={handleAddReservation} disabled={!reservationForm.customerName || !reservationForm.customerPhone || !reservationForm.tableNumber || !reservationForm.reservationTime} className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white py-3 rounded-lg font-medium transition-all">Create Reservation</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            {/* Add Table Modal */}
            <AnimatePresence>
                {showAddTableModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-2xl p-6 w-full max-w-md">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-gray-900">Add New Table</h2>
                                <button onClick={() => setShowAddTableModal(false)} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Table Number</label>
                                    <input type="number" min="1" value={newTable.number || ''} onChange={(e) => setNewTable({...newTable, number: parseInt(e.target.value) || 0})} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Number of Seats</label>
                                    <input type="number" min="1" max="12" value={newTable.seats} onChange={(e) => setNewTable({...newTable, seats: parseInt(e.target.value) || 1})} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
                                    <select value={newTable.section} onChange={(e) => setNewTable({...newTable, section: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value="Window">Window</option>
                                        <option value="Center">Center</option>
                                        <option value="Patio">Patio</option>
                                        <option value="Private">Private</option>
                                        <option value="Bar">Bar</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button onClick={() => setShowAddTableModal(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-lg font-medium transition-all">Cancel</button>
                                <button onClick={handleAddTable} disabled={!newTable.number || tables.some(t => t.number === newTable.number)} className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2">
                                    <Save className="w-4 h-4" /> Add Table
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}