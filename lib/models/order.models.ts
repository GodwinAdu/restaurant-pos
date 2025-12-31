import { Model, model, models, Schema } from "mongoose";
import { IOrder } from "../types";

const OrderSchema: Schema<IOrder> = new Schema({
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
    orderNumber: {
        type: String,
        required: true,
        unique: true,
    },
    tableId: {
        type: Schema.Types.ObjectId,
        ref: "Table",
        default: null,
    },
    customerName: {
        type: String,
        default: null,
    },
    customerPhone: {
        type: String,
        default: null,
    },
    orderType: {
        type: String,
        enum: ['dine-in', 'takeaway', 'delivery'],
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'preparing', 'ready', 'served', 'completed', 'cancelled'],
        default: 'pending',
    },
    items: [{
        menuItemId: {
            type: Schema.Types.ObjectId,
            ref: "MenuItem",
            required: true,
        },
        name: {
            type: String,
            required: true,
        },
        price: {
            type: Number,
            required: true,
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
        },
        variations: [{
            type: String,
        }],
        specialInstructions: {
            type: String,
            default: null,
        },
        station: {
            type: String,
            default: 'general',
        },
        status: {
            type: String,
            enum: ['pending', 'preparing', 'ready', 'served'],
            default: 'pending',
        },
    }],
    subtotal: {
        type: Number,
        required: true,
        min: 0,
    },
    tax: {
        type: Number,
        default: 0,
        min: 0,
    },
    discount: {
        type: Number,
        default: 0,
        min: 0,
    },
    total: {
        type: Number,
        required: true,
        min: 0,
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'partial', 'paid'],
        default: 'pending',
    },
    paymentMethod: {
        type: String,
        default: null,
    },
    notes: {
        type: String,
        default: null,
    },
    waiterId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },
    kitchenNotes: {
        type: String,
        default: null,
    },
    estimatedTime: {
        type: Number,
        default: null, // in minutes
    },
}, {
    timestamps: true,
    versionKey: false,
});

// Pre-save middleware to generate order number
OrderSchema.pre('save', async function() {
    if (this.isNew && !this.orderNumber) {
        const today = new Date();
        const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
        const OrderModel = this.constructor as Model<IOrder>;
        const count = await OrderModel.countDocuments({
            branchId: this.branchId,
            createdAt: {
                $gte: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
                $lt: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
            }
        });
        this.orderNumber = `ORD-${dateStr}-${String(count + 1).padStart(4, '0')}`;
    }
});

type OrderModel = Model<IOrder>;
const Order: OrderModel = models.Order || model<IOrder>("Order", OrderSchema);

export default Order;