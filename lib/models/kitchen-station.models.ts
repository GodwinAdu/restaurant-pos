import mongoose, { Schema, Document } from "mongoose";

export interface IKitchenStation extends Document {
  _id: string;
  storeId: Schema.Types.ObjectId;
  branchId: Schema.Types.ObjectId;
  name: string;
  type: 'grill' | 'fryer' | 'salad' | 'dessert' | 'beverage' | 'pizza' | 'general';
  capacity: number;
  currentLoad: number;
  avgTime: number;
  status: 'active' | 'maintenance' | 'offline';
  temperature?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const KitchenStationSchema = new Schema<IKitchenStation>({
  storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
  name: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['grill', 'fryer', 'salad', 'dessert', 'beverage', 'pizza', 'general'],
    required: true 
  },
  capacity: { type: Number, required: true, default: 5 },
  currentLoad: { type: Number, default: 0 },
  avgTime: { type: Number, default: 10 },
  status: { 
    type: String, 
    enum: ['active', 'maintenance', 'offline'],
    default: 'active'
  },
  temperature: { type: Number },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

const KitchenStation = mongoose.models.KitchenStation || mongoose.model<IKitchenStation>('KitchenStation', KitchenStationSchema);

export default KitchenStation;