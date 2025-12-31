import { Model, model, models, Schema } from "mongoose";
import { IMenuItem } from "../types";

const MenuItemSchema: Schema<IMenuItem> = new Schema({
    storeId: {
        type: Schema.Types.ObjectId,
        ref: "Store",
        required: true,
    },
    branchId: {
        type: Schema.Types.ObjectId,
        ref: "Branch",
        required: true,
    },
    categoryId: {
        type: Schema.Types.ObjectId,
        ref: "MenuCategory",
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        default: null,
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    image: {
        type: String,
        default: null,
    },
    isAvailable: {
        type: Boolean,
        default: true,
    },
    preparationTime: {
        type: Number,
        default: 15, // minutes
    },
    station: {
        type: String,
        enum: ['grill', 'fryer', 'salad', 'dessert', 'beverage', 'pizza', 'general'],
        default: 'general'
    },
    ingredients: [{
        type: String,
    }],
    allergens: [{
        type: String,
    }],
    nutritionalInfo: {
        calories: {
            type: Number,
            default: 0,
        },
        protein: {
            type: Number,
            default: 0,
        },
        carbs: {
            type: Number,
            default: 0,
        },
        fat: {
            type: Number,
            default: 0,
        },
    },
    variations: [{
        name: {
            type: String,
            required: true,
        },
        price: {
            type: Number,
            required: true,
        },
        isAvailable: {
            type: Boolean,
            default: true,
        },
    }],
}, {
    timestamps: true,
    versionKey: false,
});

type MenuItemModel = Model<IMenuItem>;
const MenuItem: MenuItemModel = models.MenuItem || model<IMenuItem>("MenuItem", MenuItemSchema);

export default MenuItem;