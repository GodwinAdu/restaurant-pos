import { Model, model, models, Schema } from "mongoose";
import { IMenuCategory } from "../types";

const MenuCategorySchema: Schema<IMenuCategory> = new Schema({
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
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        default: null,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    sortOrder: {
        type: Number,
        default: 0,
    },
}, {
    timestamps: true,
    versionKey: false,
});

type MenuCategoryModel = Model<IMenuCategory>;
const MenuCategory: MenuCategoryModel = models.MenuCategory || model<IMenuCategory>("MenuCategory", MenuCategorySchema);

export default MenuCategory;