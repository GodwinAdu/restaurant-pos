"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User } from "@/lib/types";
import { 
    getMenuItems, getMenuCategories, createMenuItem, updateMenuItem, 
    deleteMenuItem, toggleMenuItemAvailability 
} from "@/lib/actions/menu.actions";
import { 
    Plus, Edit3, Trash2, Search, Filter, Eye, EyeOff, DollarSign, Clock, 
    Star, Package, AlertTriangle, CheckCircle, Upload, Download, Save, X, ArrowLeft
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface MenuClientProps {
    params: { storeId: string; branchId: string; };
    user: User;
}

interface MenuItem {
    _id: string; storeId: string; branchId: string; categoryId: string;
    name: string; description: string; price: number; image?: string;
    isAvailable: boolean; preparationTime: number; station: string;
    ingredients: string[]; allergens: string[];
    nutritionalInfo: { calories: number; protein: number; carbs: number; fat: number; };
    variations: { name: string; price: number; isAvailable: boolean; }[];
    createdAt: Date; updatedAt: Date;
}

interface Category {
    _id: string; name: string; description: string; isActive: boolean; sortOrder: number;
}





export default function MenuClient({ params, user }: MenuClientProps) {
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [showUnavailable, setShowUnavailable] = useState(false);
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [newCategory, setNewCategory] = useState({ name: '', description: '' });
    const [newItem, setNewItem] = useState({
        name: "", description: "", price: 0, categoryId: "", isAvailable: true,
        preparationTime: 15, station: "general", ingredients: [], allergens: [],
        nutritionalInfo: { calories: 0, protein: 0, carbs: 0, fat: 0 },
        variations: [], image: ""
    });
    
    useEffect(() => {
        loadData();
    }, [params.branchId]);
    
    const loadData = async () => {
        try {
            setLoading(true);
            const [itemsData, categoriesData] = await Promise.all([
                getMenuItems(params.branchId),
                getMenuCategories(params.branchId)
            ]);
            
            setMenuItems(itemsData);
            setCategories(categoriesData);
        } catch (error) {
            console.error('Error loading menu data:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredItems = menuItems
        .filter(item => {
            if (selectedCategory === "all") return true;
            const category = categories.find(cat => cat._id === item.categoryId);
            return category?.name === selectedCategory;
        })
        .filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
        .filter(item => showUnavailable || item.isAvailable);

    const handleToggleAvailability = async (id: string) => {
        try {
            await toggleMenuItemAvailability(id);
            await loadData();
        } catch (error) {
            console.error('Error toggling availability:', error);
        }
    };

    const handleDeleteItem = async (id: string) => {
        try {
            await deleteMenuItem(id);
            await loadData();
        } catch (error) {
            console.error('Error deleting item:', error);
        }
    };

    const handleSaveItem = async () => {
        try {
            if (editingItem) {
                await updateMenuItem(editingItem._id, {
                    name: editingItem.name,
                    description: editingItem.description,
                    price: editingItem.price,
                    isAvailable: editingItem.isAvailable,
                    preparationTime: editingItem.preparationTime,
                    station: editingItem.station,
                    ingredients: editingItem.ingredients,
                    allergens: editingItem.allergens,
                    nutritionalInfo: editingItem.nutritionalInfo,
                    variations: editingItem.variations,
                    image: editingItem.image
                });
            } else if (newItem.name && newItem.price && newItem.categoryId) {
                await createMenuItem({
                    storeId: params.storeId,
                    branchId: params.branchId,
                    categoryId: newItem.categoryId,
                    name: newItem.name,
                    description: newItem.description,
                    price: newItem.price,
                    isAvailable: newItem.isAvailable,
                    preparationTime: newItem.preparationTime,
                    station: newItem.station,
                    ingredients: newItem.ingredients,
                    allergens: newItem.allergens,
                    nutritionalInfo: newItem.nutritionalInfo,
                    variations: newItem.variations,
                    image: newItem.image
                });
            }
            
            setEditingItem(null);
            setShowAddModal(false);
            setNewItem({
                name: "", description: "", price: 0, categoryId: "", isAvailable: true,
                preparationTime: 15, station: "general", ingredients: [], allergens: [],
                nutritionalInfo: { calories: 0, protein: 0, carbs: 0, fat: 0 },
                variations: [], image: ""
            });
            await loadData();
        } catch (error) {
            console.error('Error saving item:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading menu...</p>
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
                                <h1 className="text-3xl font-bold text-gray-900 mb-2">Menu Management</h1>
                                <p className="text-gray-600">{menuItems.length} items • {categories.length} categories</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <button onClick={() => setShowCategoryModal(true)} className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2">
                                <Plus className="w-4 h-4" /> Add Category
                            </button>
                            <button onClick={() => setShowAddModal(true)} disabled={categories.length === 0} className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2">
                                <Plus className="w-4 h-4" /> Add Item
                            </button>
                            <button className="bg-white/60 hover:bg-white/80 text-gray-700 px-4 py-2 rounded-lg border border-gray-200 transition-all flex items-center gap-2">
                                <Upload className="w-4 h-4" /> Import
                            </button>
                            <button className="bg-white/60 hover:bg-white/80 text-gray-700 px-4 py-2 rounded-lg border border-gray-200 transition-all flex items-center gap-2">
                                <Download className="w-4 h-4" /> Export
                            </button>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white/80 backdrop-blur-md rounded-2xl p-4 border border-white/20 mb-6">
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="relative flex-1 min-w-64">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input type="text" placeholder="Search menu items..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-white/60 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}
                            className="bg-white/60 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="all">All Categories</option>
                            {categories.map(cat => <option key={cat._id} value={cat.name}>{cat.name}</option>)}
                        </select>
                        <button onClick={() => setShowUnavailable(!showUnavailable)}
                            className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${showUnavailable ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-white/60 text-gray-700 border border-gray-200'}`}>
                            {showUnavailable ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            {showUnavailable ? 'Hide Unavailable' : 'Show Unavailable'}
                        </button>
                    </div>
                </div>

                {/* Menu Items Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {filteredItems.map((item, index) => {
                            const category = categories.find(cat => cat._id === item.categoryId);
                            return (
                                <motion.div key={item._id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: index * 0.05 }}
                                    className={`bg-white/80 backdrop-blur-md rounded-2xl p-6 border transition-all hover:shadow-lg ${
                                        item.isAvailable ? 'border-white/20' : 'border-red-200 bg-red-50/50'
                                    }`}>
                                    
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-gray-900">{item.name}</h3>
                                            {!item.isAvailable && <AlertTriangle className="w-4 h-4 text-red-500" />}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button onClick={() => setEditingItem(item)} className="text-blue-600 hover:text-blue-800 p-1">
                                                <Edit3 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleToggleAvailability(item._id)} className={`p-1 ${item.isAvailable ? 'text-green-600 hover:text-green-800' : 'text-red-600 hover:text-red-800'}`}>
                                                {item.isAvailable ? <CheckCircle className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                            </button>
                                            <button onClick={() => handleDeleteItem(item._id)} className="text-red-600 hover:text-red-800 p-1">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <p className="text-gray-600 text-sm mb-4">{item.description}</p>

                                    <div className="space-y-3 mb-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-2xl font-bold text-gray-900">₵{item.price}</span>
                                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">{category?.name}</span>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <Clock className="w-4 h-4" />
                                                <span>{item.preparationTime}m</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <Package className="w-4 h-4" />
                                                <span className="capitalize">{item.station}</span>
                                            </div>
                                        </div>

                                        {item.nutritionalInfo?.calories > 0 && (
                                            <div className="text-sm text-gray-600">{item.nutritionalInfo.calories} calories</div>
                                        )}

                                        {item.variations.length > 0 && (
                                            <div className="text-sm text-gray-600">{item.variations.length} variations</div>
                                        )}

                                        {item.allergens.length > 0 && (
                                            <div className="flex flex-wrap gap-1">
                                                {item.allergens.map(allergen => (
                                                    <span key={allergen} className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs">{allergen}</span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>

                {categories.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-8 border border-white/20">
                            <Package className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                            <h3 className="text-xl font-bold text-gray-900 mb-2">No Categories Found</h3>
                            <p className="text-gray-600 mb-4">Create your first category to start adding menu items.</p>
                            <button onClick={() => setShowCategoryModal(true)} className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2 mx-auto">
                                <Plus className="w-4 h-4" /> Create First Category
                            </button>
                        </div>
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-8 border border-white/20">
                            <Package className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                            <h3 className="text-xl font-bold text-gray-900 mb-2">No Items Found</h3>
                            <p className="text-gray-600">No menu items match your current filters.</p>
                        </div>
                    </div>
                ) : null}
            </div>

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {(showAddModal || editingItem) && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-gray-900">{editingItem ? 'Edit Item' : 'Add New Item'}</h2>
                                <button onClick={() => { setEditingItem(null); setShowAddModal(false); }} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                                        <input type="text" required value={editingItem?.name || newItem.name} onChange={(e) => editingItem ? setEditingItem({...editingItem, name: e.target.value}) : setNewItem({...newItem, name: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                                        <select required value={editingItem ? categories.find(c => c._id === editingItem.categoryId)?._id || '' : newItem.categoryId} 
                                            onChange={(e) => editingItem ? setEditingItem({...editingItem, categoryId: e.target.value}) : setNewItem({...newItem, categoryId: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                            <option value="">Select category</option>
                                            {categories.map(cat => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                                        </select>
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                    <textarea value={editingItem?.description || newItem.description} onChange={(e) => editingItem ? setEditingItem({...editingItem, description: e.target.value}) : setNewItem({...newItem, description: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" rows={3} />
                                </div>
                                
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Price (₵) *</label>
                                        <input type="number" step="0.01" min="0" required value={editingItem?.price || newItem.price} onChange={(e) => editingItem ? setEditingItem({...editingItem, price: parseFloat(e.target.value) || 0}) : setNewItem({...newItem, price: parseFloat(e.target.value) || 0})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Prep Time (min)</label>
                                        <input type="number" min="1" value={editingItem?.preparationTime || newItem.preparationTime} onChange={(e) => editingItem ? setEditingItem({...editingItem, preparationTime: parseInt(e.target.value) || 15}) : setNewItem({...newItem, preparationTime: parseInt(e.target.value) || 15})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Kitchen Station</label>
                                        <select value={editingItem?.station || newItem.station} onChange={(e) => editingItem ? setEditingItem({...editingItem, station: e.target.value}) : setNewItem({...newItem, station: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                            <option value="general">General</option>
                                            <option value="grill">Grill</option>
                                            <option value="fryer">Fryer</option>
                                            <option value="salad">Salad</option>
                                            <option value="dessert">Dessert</option>
                                            <option value="beverage">Beverage</option>
                                            <option value="pizza">Pizza</option>
                                        </select>
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                                    <input type="url" value={editingItem?.image || newItem.image} onChange={(e) => editingItem ? setEditingItem({...editingItem, image: e.target.value}) : setNewItem({...newItem, image: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="https://example.com/image.jpg" />
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Ingredients</label>
                                        <div className="space-y-2">
                                            {(editingItem?.ingredients || newItem.ingredients).map((ingredient, index) => (
                                                <div key={index} className="flex gap-2">
                                                    <input type="text" value={ingredient} onChange={(e) => {
                                                        const newIngredients = [...(editingItem?.ingredients || newItem.ingredients)];
                                                        newIngredients[index] = e.target.value;
                                                        editingItem ? setEditingItem({...editingItem, ingredients: newIngredients}) : setNewItem({...newItem, ingredients: newIngredients});
                                                    }} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                                    <button type="button" onClick={() => {
                                                        const newIngredients = (editingItem?.ingredients || newItem.ingredients).filter((_, i) => i !== index);
                                                        editingItem ? setEditingItem({...editingItem, ingredients: newIngredients}) : setNewItem({...newItem, ingredients: newIngredients});
                                                    }} className="text-red-600 hover:text-red-800 px-2">
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ))}
                                            <button type="button" onClick={() => {
                                                const newIngredients = [...(editingItem?.ingredients || newItem.ingredients), ''];
                                                editingItem ? setEditingItem({...editingItem, ingredients: newIngredients}) : setNewItem({...newItem, ingredients: newIngredients});
                                            }} className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1">
                                                <Plus className="w-4 h-4" /> Add Ingredient
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Allergens</label>
                                        <div className="space-y-2">
                                            {(editingItem?.allergens || newItem.allergens).map((allergen, index) => (
                                                <div key={index} className="flex gap-2">
                                                    <input type="text" value={allergen} onChange={(e) => {
                                                        const newAllergens = [...(editingItem?.allergens || newItem.allergens)];
                                                        newAllergens[index] = e.target.value;
                                                        editingItem ? setEditingItem({...editingItem, allergens: newAllergens}) : setNewItem({...newItem, allergens: newAllergens});
                                                    }} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                                    <button type="button" onClick={() => {
                                                        const newAllergens = (editingItem?.allergens || newItem.allergens).filter((_, i) => i !== index);
                                                        editingItem ? setEditingItem({...editingItem, allergens: newAllergens}) : setNewItem({...newItem, allergens: newAllergens});
                                                    }} className="text-red-600 hover:text-red-800 px-2">
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ))}
                                            <button type="button" onClick={() => {
                                                const newAllergens = [...(editingItem?.allergens || newItem.allergens), ''];
                                                editingItem ? setEditingItem({...editingItem, allergens: newAllergens}) : setNewItem({...newItem, allergens: newAllergens});
                                            }} className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1">
                                                <Plus className="w-4 h-4" /> Add Allergen
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Nutritional Information</label>
                                    <div className="grid grid-cols-4 gap-4">
                                        <div>
                                            <label className="block text-xs text-gray-600 mb-1">Calories</label>
                                            <input type="number" min="0" value={editingItem?.nutritionalInfo?.calories || newItem.nutritionalInfo.calories} onChange={(e) => {
                                                const calories = parseInt(e.target.value) || 0;
                                                editingItem ? setEditingItem({...editingItem, nutritionalInfo: {...editingItem.nutritionalInfo, calories}}) : setNewItem({...newItem, nutritionalInfo: {...newItem.nutritionalInfo, calories}});
                                            }} className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-600 mb-1">Protein (g)</label>
                                            <input type="number" min="0" step="0.1" value={editingItem?.nutritionalInfo?.protein || newItem.nutritionalInfo.protein} onChange={(e) => {
                                                const protein = parseFloat(e.target.value) || 0;
                                                editingItem ? setEditingItem({...editingItem, nutritionalInfo: {...editingItem.nutritionalInfo, protein}}) : setNewItem({...newItem, nutritionalInfo: {...newItem.nutritionalInfo, protein}});
                                            }} className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-600 mb-1">Carbs (g)</label>
                                            <input type="number" min="0" step="0.1" value={editingItem?.nutritionalInfo?.carbs || newItem.nutritionalInfo.carbs} onChange={(e) => {
                                                const carbs = parseFloat(e.target.value) || 0;
                                                editingItem ? setEditingItem({...editingItem, nutritionalInfo: {...editingItem.nutritionalInfo, carbs}}) : setNewItem({...newItem, nutritionalInfo: {...newItem.nutritionalInfo, carbs}});
                                            }} className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-600 mb-1">Fat (g)</label>
                                            <input type="number" min="0" step="0.1" value={editingItem?.nutritionalInfo?.fat || newItem.nutritionalInfo.fat} onChange={(e) => {
                                                const fat = parseFloat(e.target.value) || 0;
                                                editingItem ? setEditingItem({...editingItem, nutritionalInfo: {...editingItem.nutritionalInfo, fat}}) : setNewItem({...newItem, nutritionalInfo: {...newItem.nutritionalInfo, fat}});
                                            }} className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                        </div>
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Variations</label>
                                    <div className="space-y-2">
                                        {(editingItem?.variations || newItem.variations).map((variation, index) => (
                                            <div key={index} className="flex gap-2 items-center p-3 bg-gray-50 rounded-lg">
                                                <input type="text" placeholder="Variation name" value={variation.name} onChange={(e) => {
                                                    const newVariations = [...(editingItem?.variations || newItem.variations)];
                                                    newVariations[index] = { ...newVariations[index], name: e.target.value };
                                                    editingItem ? setEditingItem({...editingItem, variations: newVariations}) : setNewItem({...newItem, variations: newVariations});
                                                }} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                                <input type="number" step="0.01" placeholder="Price" value={variation.price} onChange={(e) => {
                                                    const newVariations = [...(editingItem?.variations || newItem.variations)];
                                                    newVariations[index] = { ...newVariations[index], price: parseFloat(e.target.value) || 0 };
                                                    editingItem ? setEditingItem({...editingItem, variations: newVariations}) : setNewItem({...newItem, variations: newVariations});
                                                }} className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                                <label className="flex items-center gap-1">
                                                    <input type="checkbox" checked={variation.isAvailable} onChange={(e) => {
                                                        const newVariations = [...(editingItem?.variations || newItem.variations)];
                                                        newVariations[index] = { ...newVariations[index], isAvailable: e.target.checked };
                                                        editingItem ? setEditingItem({...editingItem, variations: newVariations}) : setNewItem({...newItem, variations: newVariations});
                                                    }} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                                    <span className="text-xs text-gray-600">Available</span>
                                                </label>
                                                <button type="button" onClick={() => {
                                                    const newVariations = (editingItem?.variations || newItem.variations).filter((_, i) => i !== index);
                                                    editingItem ? setEditingItem({...editingItem, variations: newVariations}) : setNewItem({...newItem, variations: newVariations});
                                                }} className="text-red-600 hover:text-red-800 px-2">
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                        <button type="button" onClick={() => {
                                            const newVariations = [...(editingItem?.variations || newItem.variations), { name: '', price: 0, isAvailable: true }];
                                            editingItem ? setEditingItem({...editingItem, variations: newVariations}) : setNewItem({...newItem, variations: newVariations});
                                        }} className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1">
                                            <Plus className="w-4 h-4" /> Add Variation
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-4">
                                    <label className="flex items-center gap-2">
                                        <input type="checkbox" checked={editingItem?.isAvailable ?? newItem.isAvailable} onChange={(e) => editingItem ? setEditingItem({...editingItem, isAvailable: e.target.checked}) : setNewItem({...newItem, isAvailable: e.target.checked})}
                                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                        <span className="text-sm font-medium text-gray-700">Available</span>
                                    </label>
                                </div>
                            </div>
                            
                            <div className="flex gap-3 mt-6">
                                <button onClick={() => { setEditingItem(null); setShowAddModal(false); }} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-lg font-medium transition-all">
                                    Cancel
                                </button>
                                <button onClick={handleSaveItem} disabled={!((editingItem?.name && editingItem?.price && editingItem?.categoryId) || (newItem.name && newItem.price && newItem.categoryId))} className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2">
                                    <Save className="w-4 h-4" />
                                    {editingItem ? 'Update' : 'Create'} Item
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            {/* Add Category Modal */}
            <AnimatePresence>
                {showCategoryModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl p-6 w-full max-w-md">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-gray-900">Add New Category</h2>
                                <button onClick={() => { setShowCategoryModal(false); setNewCategory({ name: '', description: '' }); }} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Category Name *</label>
                                    <input type="text" value={newCategory.name} onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                                        placeholder="e.g., Appetizers, Main Courses" />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                    <textarea value={newCategory.description} onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                                        rows={3} placeholder="Brief description of this category" />
                                </div>
                            </div>
                            
                            <div className="flex gap-3 mt-6">
                                <button onClick={() => { setShowCategoryModal(false); setNewCategory({ name: '', description: '' }); }} 
                                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-lg font-medium transition-all">
                                    Cancel
                                </button>
                                <button onClick={async () => {
                                    if (!newCategory.name.trim()) return;
                                    try {
                                        const { createMenuCategory } = await import('@/lib/actions/menu.actions');
                                        const createdCategory = await createMenuCategory({
                                            storeId: params.storeId,
                                            branchId: params.branchId,
                                            name: newCategory.name,
                                            description: newCategory.description
                                        });
                                        await loadData();
                                        setShowCategoryModal(false);
                                        setNewCategory({ name: '', description: '' });
                                        // Set the new category as default for new items
                                        setNewItem(prev => ({ ...prev, categoryId: createdCategory._id }));
                                    } catch (error) {
                                        console.error('Error creating category:', error);
                                    }
                                }} disabled={!newCategory.name.trim()}
                                    className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2">
                                    <Save className="w-4 h-4" />
                                    Create Category
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}