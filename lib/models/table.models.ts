import mongoose, { Schema, Document } from 'mongoose';

export interface ITable extends Document {
    _id: string;
    branchId: string;
    number: number;
    seats: number;
    section: string;
    status: 'available' | 'occupied' | 'reserved' | 'cleaning' | 'out-of-order';
    currentOrder?: string;
    server?: string;
    partySize?: number;
    seatedAt?: Date;
    totalBill?: number;
    notes?: string;
    reservationName?: string;
    reservationTime?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const TableSchema = new Schema<ITable>({
    branchId: { type: String, required: true, index: true },
    number: { type: Number, required: true },
    seats: { type: Number, required: true, min: 1, max: 20 },
    section: { type: String, required: true },
    status: { 
        type: String, 
        enum: ['available', 'occupied', 'reserved', 'cleaning', 'out-of-order'],
        default: 'available'
    },
    currentOrder: { type: String },
    server: { type: String },
    partySize: { type: Number, min: 1 },
    seatedAt: { type: Date },
    totalBill: { type: Number, min: 0 },
    notes: { type: String },
    reservationName: { type: String },
    reservationTime: { type: Date }
}, {
    timestamps: true
});

TableSchema.index({ branchId: 1, number: 1 }, { unique: true });

export const Table = mongoose.models.Table || mongoose.model<ITable>('Table', TableSchema);