import { Model, model, models, Schema } from "mongoose";
import { IBranch } from "../types";

const BranchSchema: Schema<IBranch> = new Schema({
    storeId: {
        type: Schema.Types.ObjectId,
        ref: "Store",
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    location: {
        type: String,
        default: null,
    },
    manager: {
        type: String,
        default: null,
    },
    phone: {
        type: String,
        default: null,
    },
    email: {
        type: String,
        default: null,
    },
    operatingHours: [{
        day: {
            type: String,
            enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
            required: false,
        },
        openingTime: {
            type: String,
            required: false,
        },
        closingTime: {
            type: String,
            required: false,
        },
    }],
    tableSettings: {
        totalTables: {
            type: Number,
            default: 10,
        },
        tableLayout: {
            type: String,
            enum: ['grid', 'custom'],
            default: 'grid',
        },
    },
    kitchenSettings: {
        kitchenDisplayEnabled: {
            type: Boolean,
            default: true,
        },
        orderPrintingEnabled: {
            type: Boolean,
            default: true,
        },
        soundVolume: {
            type: Number,
            default: 0.7,
            min: 0,
            max: 1,
        },
        autoAcceptOrders: {
            type: Boolean,
            default: false,
        },
        showTimers: {
            type: Boolean,
            default: true,
        },
        compactView: {
            type: Boolean,
            default: false,
        },
        orderTimeout: {
            type: Number,
            default: 30,
            min: 5,
            max: 60,
        },
        stationAlerts: {
            type: Boolean,
            default: true,
        },
        temperatureAlerts: {
            type: Boolean,
            default: true,
        },
        notificationTypes: {
            newOrder: {
                type: Boolean,
                default: true,
            },
            orderReady: {
                type: Boolean,
                default: true,
            },
            orderDelayed: {
                type: Boolean,
                default: true,
            },
            stationOverload: {
                type: Boolean,
                default: true,
            },
        },
    },
    posSettings: {
        autoReceiptPrint: {
            type: Boolean,
            default: true,
        },
        showItemImages: {
            type: Boolean,
            default: true,
        },
        quickPayEnabled: {
            type: Boolean,
            default: true,
        },
        taxIncluded: {
            type: Boolean,
            default: false,
        },
        defaultTaxRate: {
            type: Number,
            default: 0.15,
            min: 0,
            max: 1,
        },
        allowDiscounts: {
            type: Boolean,
            default: true,
        },
        maxDiscountPercent: {
            type: Number,
            default: 20,
            min: 0,
            max: 100,
        },
        requireCustomerInfo: {
            type: Boolean,
            default: false,
        },
        soundEffects: {
            type: Boolean,
            default: true,
        },
        compactMode: {
            type: Boolean,
            default: false,
        },
    },
}, {
    timestamps: true,
    versionKey: false,
});

type BranchModel = Model<IBranch>;
const Branch: BranchModel = models.Branch || model<IBranch>("Branch", BranchSchema);

export default Branch;