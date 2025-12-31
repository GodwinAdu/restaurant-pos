import { Document, Schema } from "mongoose";

// User Types
export interface IUser extends Document {
  _id: string;
  username: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  password: string;
  role: string;
  avatarUrl?: string;
  isActive: boolean;
  storeId: Schema.Types.ObjectId;
  accessLocation: Schema.Types.ObjectId[];
  isVerified: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Store Types
export interface IStore extends Document {
  _id: string;
  name: string;
  avatar?: string;
  owner: Schema.Types.ObjectId;
  storeEmail: string;
  storePhone?: string;
  storeAddress?: string;
  numberOfBranches: number;
  subscriptionPlan: {
    period: { name: string; value: number };
    subscriptionExpiry: Date;
    paymentStatus: string;
    trialEndsAt: Date;
    isBlocked: boolean;
    blockedAt?: Date;
  };
  paymentHistory: {
    reference: string;
    amount: number;
    status: string;
    paidAt: Date;
    paymentMethod: string;
    transactionId: string;
  }[];
  banned: boolean;
  branchIds: Schema.Types.ObjectId[];
  paymentHistory: {
    reference: string;
    amount: number;
    status: string;
    paidAt: Date;
    paymentMethod: string;
    transactionId: string;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

// Branch Types
export interface IBranch extends Document {
  _id: Schema.Types.ObjectId;
  storeId: Schema.Types.ObjectId;
  name: string;
  location?: string;
  manager?: string;
  phone?: string;
  email?: string;
  operatingHours: {
    day: string;
    openingTime: string;
    closingTime: string;
  }[];
  tableSettings: {
    totalTables: number;
    tableLayout: string;
  };
  kitchenSettings: {
    kitchenDisplayEnabled: boolean;
    orderPrintingEnabled: boolean;
    soundVolume: number;
    autoAcceptOrders: boolean;
    showTimers: boolean;
    compactView: boolean;
    orderTimeout: number;
    stationAlerts: boolean;
    temperatureAlerts: boolean;
    notificationTypes: {
      newOrder: boolean;
      orderReady: boolean;
      orderDelayed: boolean;
      stationOverload: boolean;
    };
  };
  posSettings: {
    autoReceiptPrint: boolean;
    showItemImages: boolean;
    quickPayEnabled: boolean;
    taxIncluded: boolean;
    defaultTaxRate: number;
    allowDiscounts: boolean;
    maxDiscountPercent: number;
    requireCustomerInfo: boolean;
    soundEffects: boolean;
    compactMode: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Menu Category Types
export interface IMenuCategory extends Document {
  _id: string;
  storeId: Schema.Types.ObjectId;
  branchId: Schema.Types.ObjectId;
  name: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

// Menu Item Types
export interface IMenuItem extends Document {
  _id: string;
  storeId: Schema.Types.ObjectId;
  branchId: Schema.Types.ObjectId;
  categoryId: Schema.Types.ObjectId;
  name: string;
  description?: string;
  price: number;
  image?: string;
  isAvailable: boolean;
  preparationTime: number; // in minutes
  station: 'grill' | 'fryer' | 'salad' | 'dessert' | 'beverage' | 'pizza' | 'general';
  ingredients: string[];
  allergens: string[];
  nutritionalInfo?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  variations: {
    name: string;
    price: number;
    isAvailable: boolean;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

// Table Types
export interface ITable extends Document {
  _id: string;
  storeId: Schema.Types.ObjectId;
  branchId: Schema.Types.ObjectId;
  tableNumber: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  currentOrderId?: Schema.Types.ObjectId;
  qrCode?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Order Types
export interface IOrder extends Document {
  _id: string;
  storeId: Schema.Types.ObjectId;
  branchId: Schema.Types.ObjectId;
  orderNumber: string;
  tableId?: Schema.Types.ObjectId;
  customerName?: string;
  customerPhone?: string;
  orderType: 'dine-in' | 'takeaway' | 'delivery';
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';
  items: {
    menuItemId: Schema.Types.ObjectId;
    name: string;
    price: number;
    quantity: number;
    variations?: string[];
    specialInstructions?: string;
    station?: string;
    status: 'pending' | 'preparing' | 'ready' | 'served';
  }[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentStatus: 'pending' | 'partial' | 'paid';
  paymentMethod?: string;
  notes?: string;
  waiterId?: Schema.Types.ObjectId;
  kitchenNotes?: string;
  estimatedTime?: number;
  createdAt: Date;
  updatedAt: Date;
}

// Payment Types
export interface IPayment extends Document {
  _id: string;
  storeId: Schema.Types.ObjectId;
  branchId: Schema.Types.ObjectId;
  orderId: Schema.Types.ObjectId;
  amount: number;
  paymentMethod: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  transactionId?: string;
  processedBy: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

// Reservation Types
export interface IReservation extends Document {
  _id: string;
  storeId: Schema.Types.ObjectId;
  branchId: Schema.Types.ObjectId;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  partySize: number;
  reservationDate: Date;
  reservationTime: string;
  tableId?: Schema.Types.ObjectId;
  status: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'no-show';
  specialRequests?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Inventory Types
export interface IInventoryItem extends Document {
  _id: string;
  storeId: Schema.Types.ObjectId;
  branchId: Schema.Types.ObjectId;
  name: string;
  category: string;
  unit: string;
  currentStock: number;
  minimumStock: number;
  maximumStock: number;
  unitCost: number;
  supplier?: string;
  expiryDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Staff Types
export interface IStaff extends Document {
  _id: string;
  storeId: Schema.Types.ObjectId;
  branchId: Schema.Types.ObjectId;
  employeeId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: 'manager' | 'waiter' | 'chef' | 'cashier' | 'host';
  isActive: boolean;
  workSchedule: {
    day: string;
    startTime: string;
    endTime: string;
  }[];
  hourlyRate?: number;
  createdAt: Date;
  updatedAt: Date;
}

// Kitchen Station Types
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