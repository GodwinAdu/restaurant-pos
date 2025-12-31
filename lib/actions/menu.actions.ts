"use server";

import MenuCategory from "../models/menu-category.models";
import MenuItem from "../models/menu-item.models";
import { connectToDB } from "../mongoose";
import { Types } from "mongoose";



export async function getMenuItems(branchId: string) {
    try {
        await connectToDB();
        const items = await MenuItem.find({ branchId: new Types.ObjectId(branchId) }).sort({ category: 1, name: 1 });
        return JSON.parse(JSON.stringify(items));
    } catch (error) {
        console.error("Error fetching menu items:", error);
        throw new Error("Failed to fetch menu items");
    }
}

export async function getMenuCategories(branchId: string) {
    try {
        await connectToDB();
        const categories = await MenuCategory.find({ branchId: new Types.ObjectId(branchId) }).sort({ sortOrder: 1 });
        return JSON.parse(JSON.stringify(categories));
    } catch (error) {
        console.error("Error fetching menu categories:", error);
        throw new Error("Failed to fetch menu categories");
    }
}

export async function createMenuItem(data: {
    storeId: string;
    branchId: string;
    categoryId: string;
    name: string;
    description: string;
    price: number;
    isAvailable: boolean;
    preparationTime: number;
    station: string;
    ingredients: string[];
    allergens: string[];
    nutritionalInfo: { calories: number; protein: number; carbs: number; fat: number; };
    variations: { name: string; price: number; isAvailable: boolean; }[];
    image?: string;
}) {
    try {
        await connectToDB();
        const item = await MenuItem.create({
            storeId: new Types.ObjectId(data.storeId),
            branchId: new Types.ObjectId(data.branchId),
            categoryId: new Types.ObjectId(data.categoryId),
            name: data.name,
            description: data.description,
            price: data.price,
            image: data.image || null,
            isAvailable: data.isAvailable,
            preparationTime: data.preparationTime,
            station: data.station,
            ingredients: data.ingredients,
            allergens: data.allergens,
            nutritionalInfo: data.nutritionalInfo,
            variations: data.variations
        });
        return JSON.parse(JSON.stringify(item));
    } catch (error) {
        console.error("Error creating menu item:", error);
        throw new Error("Failed to create menu item");
    }
}

export async function updateMenuItem(itemId: string, data: Partial<{
    name: string;
    description: string;
    price: number;
    image: string;
    isAvailable: boolean;
    preparationTime: number;
    station: string;
    ingredients: string[];
    allergens: string[];
    nutritionalInfo: { calories: number; protein: number; carbs: number; fat: number; };
    variations: { name: string; price: number; isAvailable: boolean; }[];
}>) {
    try {
        await connectToDB();
        const updateData: any = {};
        
        if (data.name !== undefined) updateData.name = data.name;
        if (data.description !== undefined) updateData.description = data.description;
        if (data.price !== undefined) updateData.price = data.price;
        if (data.image !== undefined) updateData.image = data.image || null;
        if (data.isAvailable !== undefined) updateData.isAvailable = data.isAvailable;
        if (data.preparationTime !== undefined) updateData.preparationTime = data.preparationTime;
        if (data.station !== undefined) updateData.station = data.station;
        if (data.ingredients !== undefined) updateData.ingredients = data.ingredients;
        if (data.allergens !== undefined) updateData.allergens = data.allergens;
        if (data.nutritionalInfo !== undefined) updateData.nutritionalInfo = data.nutritionalInfo;
        if (data.variations !== undefined) updateData.variations = data.variations;
        
        const item = await MenuItem.findByIdAndUpdate(itemId, updateData, { new: true });
        return JSON.parse(JSON.stringify(item));
    } catch (error) {
        console.error("Error updating menu item:", error);
        throw new Error("Failed to update menu item");
    }
}

export async function deleteMenuItem(itemId: string) {
    try {
        await connectToDB();
        await MenuItem.findByIdAndDelete(itemId);
        return { success: true };
    } catch (error) {
        console.error("Error deleting menu item:", error);
        throw new Error("Failed to delete menu item");
    }
}

export async function toggleMenuItemAvailability(itemId: string) {
    try {
        await connectToDB();
        const item = await MenuItem.findById(itemId);
        if (!item) throw new Error("Menu item not found");
        
        const updatedItem = await MenuItem.findByIdAndUpdate(
            itemId,
            { isAvailable: !item.isAvailable },
            { new: true }
        );
        
        return JSON.parse(JSON.stringify(updatedItem));
    } catch (error) {
        console.error("Error toggling menu item availability:", error);
        throw new Error("Failed to toggle menu item availability");
    }
}

export async function createMenuCategory(data: {
    storeId: string;
    branchId: string;
    name: string;
    description?: string;
}) {
    try {
        await connectToDB();
        
        // Get the highest sort order for this branch
        const lastCategory = await MenuCategory.findOne({ branchId: new Types.ObjectId(data.branchId) }).sort({ sortOrder: -1 });
        const sortOrder = lastCategory ? lastCategory.sortOrder + 1 : 1;
        
        const category = await MenuCategory.create({
            storeId: new Types.ObjectId(data.storeId),
            branchId: new Types.ObjectId(data.branchId),
            name: data.name,
            description: data.description,
            sortOrder,
            isActive: true
        });
        
        return JSON.parse(JSON.stringify(category));
    } catch (error) {
        console.error("Error creating menu category:", error);
        throw new Error("Failed to create menu category");
    }
}