import mongoose, { Schema, Document } from 'mongoose';

export interface IReservation extends Document {
    _id: string;
    branchId: string;
    tableNumber: number;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    partySize: number;
    reservationTime: Date;
    status: 'confirmed' | 'seated' | 'cancelled' | 'no-show' | 'completed';
    notes?: string;
    specialRequests?: string[];
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
}

const ReservationSchema = new Schema<IReservation>({
    branchId: { type: String, required: true, index: true },
    tableNumber: { type: Number, required: true },
    customerName: { type: String, required: true },
    customerPhone: { type: String, required: true },
    customerEmail: { type: String },
    partySize: { type: Number, required: true, min: 1 },
    reservationTime: { type: Date, required: true },
    status: { 
        type: String, 
        enum: ['confirmed', 'seated', 'cancelled', 'no-show', 'completed'],
        default: 'confirmed'
    },
    notes: { type: String },
    specialRequests: [{ type: String }],
    createdBy: { type: String, required: true }
}, {
    timestamps: true
});

ReservationSchema.index({ branchId: 1, reservationTime: 1 });
ReservationSchema.index({ branchId: 1, status: 1 });

export const Reservation = mongoose.models.Reservation || mongoose.model<IReservation>('Reservation', ReservationSchema);