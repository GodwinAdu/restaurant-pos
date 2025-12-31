"use server";

import { Table, ITable } from "@/lib/models/table.models";
import { Reservation, IReservation } from "@/lib/models/reservation.models";
import { connectToDB } from "../mongoose";

export async function getTables(branchId: string) {
    try {
        await connectToDB();
        const tables = await Table.find({ branchId }).sort({ number: 1 });
        return JSON.parse(JSON.stringify(tables));
    } catch (error) {
        console.error("Error fetching tables:", error);
        throw new Error("Failed to fetch tables");
    }
}

export async function createTable(data: {
    branchId: string;
    number: number;
    seats: number;
    section: string;
}) {
    try {
        await connectToDB();
        
        const existingTable = await Table.findOne({ 
            branchId: data.branchId, 
            number: data.number 
        });
        
        if (existingTable) {
            throw new Error("Table number already exists");
        }
        
        const table = await Table.create(data);
        return JSON.parse(JSON.stringify(table));
    } catch (error) {
        console.error("Error creating table:", error);
        throw new Error("Failed to create table");
    }
}

export async function updateTableStatus(
    tableId: string, 
    status: ITable['status'],
    updateData?: Partial<ITable>
) {
    try {
        await connectToDB();
        
        const updateFields: Partial<ITable> = { status, ...updateData };
        
        if (status === 'available') {
            updateFields.currentOrder = undefined;
            updateFields.server = undefined;
            updateFields.partySize = undefined;
            updateFields.seatedAt = undefined;
            updateFields.totalBill = undefined;
            updateFields.notes = undefined;
        }
        
        const table = await Table.findByIdAndUpdate(
            tableId,
            updateFields,
            { new: true }
        );
        
        return JSON.parse(JSON.stringify(table));
    } catch (error) {
        console.error("Error updating table status:", error);
        throw new Error("Failed to update table status");
    }
}

export async function seatParty(tableId: string, data: {
    partySize: number;
    server: string;
    notes?: string;
}) {
    try {
        await connectToDB();
        
        const table = await Table.findByIdAndUpdate(
            tableId,
            {
                status: 'occupied',
                partySize: data.partySize,
                server: data.server,
                seatedAt: new Date(),
                currentOrder: `ORD-${Date.now()}`,
                totalBill: 0,
                notes: data.notes
            },
            { new: true }
        );
        
        return JSON.parse(JSON.stringify(table));
    } catch (error) {
        console.error("Error seating party:", error);
        throw new Error("Failed to seat party");
    }
}

export async function updateTableBill(tableId: string, amount: number) {
    try {
        await connectToDB();
        
        const table = await Table.findById(tableId);
        if (!table) throw new Error("Table not found");
        
        const updatedTable = await Table.findByIdAndUpdate(
            tableId,
            { totalBill: (table.totalBill || 0) + amount },
            { new: true }
        );
        
        return JSON.parse(JSON.stringify(updatedTable));
    } catch (error) {
        console.error("Error updating table bill:", error);
        throw new Error("Failed to update table bill");
    }
}

export async function deleteTable(tableId: string) {
    try {
        await connectToDB();
        await Table.findByIdAndDelete(tableId);
        return { success: true };
    } catch (error) {
        console.error("Error deleting table:", error);
        throw new Error("Failed to delete table");
    }
}

export async function getReservations(branchId: string, date?: Date) {
    try {
        await connectToDB();
        
        const startDate = date ? new Date(date) : new Date();
        startDate.setHours(0, 0, 0, 0);
        
        const endDate = new Date(startDate);
        endDate.setHours(23, 59, 59, 999);
        
        const reservations = await Reservation.find({
            branchId,
            reservationTime: {
                $gte: startDate,
                $lte: endDate
            }
        }).sort({ reservationTime: 1 });
        
        return JSON.parse(JSON.stringify(reservations));
    } catch (error) {
        console.error("Error fetching reservations:", error);
        throw new Error("Failed to fetch reservations");
    }
}

export async function createReservation(data: {
    branchId: string;
    tableNumber: number;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    partySize: number;
    reservationTime: Date;
    notes?: string;
    specialRequests?: string;
    createdBy: string;
}) {
    try {
        await connectToDB();
        
        const reservationData = {
            ...data,
            specialRequests: data.specialRequests ? [data.specialRequests] : undefined
        };
        
        const reservation = await Reservation.create(reservationData);
        
        // Update table status to reserved
        await Table.findOneAndUpdate(
            { branchId: data.branchId, number: data.tableNumber },
            {
                status: 'reserved',
                reservationName: data.customerName,
                reservationTime: data.reservationTime
            }
        );
        
        return JSON.parse(JSON.stringify(reservation));
    } catch (error) {
        console.error("Error creating reservation:", error);
        throw new Error("Failed to create reservation");
    }
}