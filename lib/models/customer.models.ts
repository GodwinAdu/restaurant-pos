import { Model, model, models, Schema } from "mongoose";

export interface ICustomer extends Document {
    _id: string;
    storeId: Schema.Types.ObjectId;
    branchId: Schema.Types.ObjectId;
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    visits: number;
    totalSpent: number;
    lastVisit: Date;
    loyalty: number;
    notes?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const CustomerSchema: Schema<ICustomer> = new Schema({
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
        trim: true,
    },
    phone: {
        type: String,
        trim: true,
        default: null,
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        default: null,
    },
    address: {
        type: String,
        trim: true,
        default: null,
    },
    visits: {
        type: Number,
        default: 0,
        min: 0,
    },
    totalSpent: {
        type: Number,
        default: 0,
        min: 0,
    },
    lastVisit: {
        type: Date,
        default: Date.now,
    },
    loyalty: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
    },
    notes: {
        type: String,
        trim: true,
        default: null,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
    versionKey: false,
});

// Indexes for better query performance
CustomerSchema.index({ branchId: 1, phone: 1 });
CustomerSchema.index({ branchId: 1, email: 1 });
CustomerSchema.index({ branchId: 1, name: 1 });

type CustomerModel = Model<ICustomer>;
const Customer: CustomerModel = models.Customer || model<ICustomer>("Customer", CustomerSchema);

export default Customer;