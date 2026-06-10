/**
 * Daneyah's Place - Type Definitions
 * Core TypeScript interfaces for the booking platform
 */

// ============================================
// UNIT & PRICING TYPES
// ============================================

export type UnitType = 'AQUA' | 'SKY';
export type TourType = 'DAY' | 'NIGHT' | 'OVERNIGHT';
export type PaymentStatus = 'PENDING' | 'PAYMENT_AWAITING' | 'CONFIRMED' | 'CANCELLED' | 'REFUNDED';
export type BookingStatus = 'DRAFT' | 'LOCKED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface Unit {
  id: UnitType;
  name: string;
  tagline: string;
  description: string;
  floor: string;
  maxCapacity: number;
  baseCapacity: number;
  amenities: string[];
  images: string[];
}

export interface PricingTier {
  minPax: number;
  maxPax: number;
  dayPrice: number;
  nightPrice: number;
  overnightPrice: number;
}

export interface UnitPricing {
  unit: UnitType;
  tiers: PricingTier[];
  tourTimes: {
    [key in TourType]: {
      start: string;
      end: string;
      duration: string;
    };
  };
}

// ============================================
// BOOKING TYPES
// ============================================

export interface GuestInfo {
  fullName: string;
  email: string;
  phone: string;
  address?: string;
}

export interface BookingExtras {
  extraAdults: number;
  extraKids: number;
  pets: number;
  beerCases: number;
  hardLiquorBottles: number;
}

export interface BookingLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Booking {
  id: string;
  referenceId: string;
  unit: UnitType;
  tourType: TourType;
  date: Date;
  checkIn: Date;
  checkOut: Date;
  guestCount: number;
  guest: GuestInfo;
  extras: BookingExtras;
  lineItems: BookingLineItem[];
  subtotal: number;
  securityDeposit: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  gcashSourceId?: string;
  gcashPaymentId?: string;
  softLockExpiry?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  confirmedAt?: Date;
}

export interface BookingFormData {
  unit: UnitType;
  tourType: TourType;
  date: Date;
  guestCount: number;
  guest: GuestInfo;
  extras: BookingExtras;
  agreedToTerms: boolean;
}

// ============================================
// CALENDAR / AVAILABILITY TYPES
// ============================================

export interface DateAvailability {
  date: string; // ISO date string YYYY-MM-DD
  unit: UnitType;
  isAvailable: boolean;
  isLocked: boolean;
  bookingId?: string;
  lockExpiry?: Date;
}

export interface CalendarMonth {
  year: number;
  month: number;
  dates: DateAvailability[];
}

// ============================================
// PAYMENT TYPES (GCash API)
// ============================================

export interface PaymentSource {
  id: string;
  type: 'gcash';
  amount: number;
  currency: 'PHP';
  status: 'pending' | 'chargeable' | 'cancelled' | 'expired' | 'paid';
  checkoutUrl: string;
  redirectSuccess: string;
  redirectFailed: string;
  createdAt: Date;
  metadata?: Record<string, string>;
}

export interface PaymentCharge {
  id: string;
  sourceId: string;
  amount: number;
  currency: 'PHP';
  status: 'pending' | 'paid' | 'failed';
  fee: number;
  netAmount: number;
  paidAt?: Date;
}

export interface PaymentProvider {
  createSource(
    amount: number,
    currency: 'PHP',
    description: string,
    metadata?: Record<string, string>
  ): Promise<PaymentSource>;
  
  capturePayment(sourceId: string, amount: number): Promise<PaymentCharge>;
  
  handleWebhook(payload: unknown, signature: string): Promise<WebhookResult>;
  
  verifySignature(payload: string, signature: string): boolean;
}

export interface WebhookResult {
  success: boolean;
  event: string;
  sourceId?: string;
  bookingId?: string;
  error?: string;
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface CreateBookingResponse {
  booking: Booking;
  checkoutUrl: string;
}

export interface BookingConfirmationResponse {
  booking: Booking;
  receiptUrl: string;
}

// ============================================
// WEBHOOK PAYLOAD TYPES (GCash/PayMongo)
// ============================================

export interface GCashWebhookPayload {
  data: {
    id: string;
    type: 'source';
    attributes: {
      type: 'gcash';
      amount: number;
      currency: 'PHP';
      status: 'pending' | 'chargeable' | 'cancelled' | 'expired' | 'paid';
      redirect: {
        checkout_url: string;
        success: string;
        failed: string;
      };
      metadata?: Record<string, string>;
      created_at: number;
      updated_at: number;
    };
  };
}

// ============================================
// CONFIG TYPES
// ============================================

export interface GlobalConfig {
  extraPaxAdult: number;
  extraPaxKids: number;
  petFee: number;
  corkageBeer: number;
  corkageHardLiquor: number;
  freeKidsAge: number;
  securityDeposit: number;
  softLockDurationMinutes: number;
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}
