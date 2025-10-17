// Type Definitions (Completed)
export interface BookingStatus {
  PENDING: 'pending';
  CONFIRMED: 'confirmed';
  CANCELLED: 'cancelled';
}

export interface PaymentStatus {
  PENDING: 'pending';
  COMPLETED: 'completed';
  FAILED: 'failed';
  REFUNDED: 'refunded';
}

export interface Customer {
  name: string;
  email: string;
  phone: string;
  lineUserId?: string;
}

export interface InventoryItem {
  id: number;
  name: string;
  description?: string;
  totalSeats: number;
  availableSeats: number;
  pricePerSeat: number;
  date: string;
  time: string;
  duration: number; // in minutes
  location: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  customer: Customer;
  inventoryId: number;
  inventory?: InventoryItem;
  seatCount: number;
  totalAmount: number;
  bookingDate: string;
  status: keyof BookingStatus;
  paymentStatus: keyof PaymentStatus;
  paymentId?: string;
  specialRequests?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentDetails {
  id: string;
  bookingId: string;
  amount: number;
  currency: string;
  provider: 'paypal' | 'stripe' | 'manual';
  providerId: string;
  status: keyof PaymentStatus;
  paidAt?: string;
  refundedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LINEUserSession {
  userId: string;
  displayName?: string;
  currentStep: 'start' | 'booking_selection' | 'customer_details' | 'seat_selection' | 'confirmation' | 'payment';
  sessionData: {
    selectedInventoryId?: number;
    customerInfo?: Partial<Customer>;
    seatCount?: number;
    totalAmount?: number;
  };
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'staff';
  permissions: string[];
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationTemplate {
  id: string;
  name: string;
  type: 'email' | 'sms' | 'line';
  subject?: string;
  template: string;
  variables: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T = any> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface BookingFilters {
  status?: keyof BookingStatus;
  paymentStatus?: keyof PaymentStatus;
  dateFrom?: string;
  dateTo?: string;
  customerEmail?: string;
  inventoryId?: number;
}

export interface InventoryFilters {
  isActive?: boolean;
  dateFrom?: string;
  dateTo?: string;
  hasAvailableSeats?: boolean;
}