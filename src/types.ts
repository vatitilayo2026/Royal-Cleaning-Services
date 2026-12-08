export type UserRole = 'customer' | 'admin';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export type ServiceCategory = 'Residential' | 'Commercial' | 'Additional';

export interface CleaningService {
  serviceId: string;
  serviceName: string;
  category: ServiceCategory;
  description: string;
  basePrice: number;
  duration: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type RequestStatus =
  | 'REQUESTED'
  | 'CONFIRMED'
  | 'SCHEDULED'
  | 'PAID'
  | 'IN PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export type PaymentStatus =
  | 'Pending'
  | 'Partially Paid'
  | 'Paid'
  | 'Refunded'
  | 'Failed';

export type PaymentMethod =
  | 'Bank Transfer'
  | 'Card'
  | 'Cash'
  | 'Online';

export interface ServiceRequest {
  requestId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  serviceId: string;
  serviceName: string;
  propertyType: string;
  address: string;
  preferredDate: string;
  preferredTime: string;
  roomsOrSpaces: string;
  specialInstructions: string;
  estimatedPrice: number;
  amountDue: number;
  amountPaid: number;
  balance: number;
  paymentStatus: PaymentStatus;
  requestStatus: RequestStatus;
  assignedDate?: string;
  completedDate?: string;
  sheetRowId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  paymentId: string;
  requestId: string;
  customerId: string;
  customerName?: string;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentReference: string;
  paidAt?: string;
  createdAt: string;
}

export interface ActivityLog {
  logId: string;
  requestId: string;
  action: string;
  oldStatus?: string;
  previousStatus?: string;
  newStatus?: string;
  performedBy: string;
  performedByName?: string;
  timestamp: string;
  notes?: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
  };
}
