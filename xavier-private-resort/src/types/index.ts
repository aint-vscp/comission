/**
 * Core TypeScript Types for Xian Private Resort Booking System
 * Implements strict typing for Zero Trust Payment Verification
 */

// ============================================
// ENUMS
// ============================================

export enum TourType {
  DAY = 'Day',
  NIGHT = 'Night',
  OVERNIGHT = 'Overnight',
}

export enum BookingStatus {
  LOCKED_PENDING = 'LOCKED_PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  MANUAL_REVIEW = 'MANUAL_REVIEW',
  EXPIRED = 'EXPIRED',
}

export enum PaymentSource {
  GCASH = 'GCASH',
  BDO = 'BDO',
  UNKNOWN = 'UNKNOWN',
}

export enum DayType {
  WEEKDAY = 'WEEKDAY',
  WEEKEND = 'WEEKEND',
}

// ============================================
// PRICING TYPES
// ============================================

export interface PaxRange {
  min: number;
  max: number;
  label: string;
}

export interface TourPricing {
  tourType: TourType;
  timeSlot: string;
  duration: string;
  weekdayPrices: Record<string, number>;
  weekendPrices: Record<string, number>;
}

export interface PricingConfig {
  packages: TourPricing[];
  paxRanges: PaxRange[];
  excessPaxFee: number;
  maxPax: number;
  securityDeposit: number;
  weekendSurcharge: {
    dayNight: number;
    overnight: number;
  };
}

// ============================================
// BOOKING TYPES
// ============================================

export interface Booking {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  tourType: TourType;
  selectedDate: string; // ISO date string
  paxCount: number;
  basePrice: number;
  excessPaxFee: number;
  totalPrice: number;
  securityDeposit: number;
  status: BookingStatus;
  paymentRef?: string;
  receiptUrl?: string;
  createdAt: Date;
  expiresAt: Date;
  confirmedAt?: Date;
  dayType: DayType;
  specialRequests?: string;
  addOns?: AddOn[];
}

export interface BookingFormData {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  tourType: TourType;
  selectedDate: string;
  paxCount: number;
  specialRequests?: string;
  addOns?: string[];
}

export interface CreateBookingPayload {
  formData: BookingFormData;
  calculatedPrice: number;
}

// ============================================
// TRANSACTION TYPES (Zero Trust Payment)
// ============================================

export interface Transaction {
  refNumber: string;
  amount: number;
  source: PaymentSource;
  rawMessage: string;
  timestamp: Date;
  used: boolean;
  usedByBookingId?: string;
}

export interface IngestSmsPayload {
  sender: string;
  message: string;
  timestamp: string;
}

export interface ConfirmBookingPayload {
  bookingId: string;
  userProvidedRefNumber: string;
  receiptScreenshot?: string;
}

// ============================================
// PAYMENT PROCESSOR INTERFACE (Strategy Pattern)
// ============================================

export enum PaymentStatusCode {
  SUCCESS = 'SUCCESS',
  PENDING = 'PENDING',
  NOT_FOUND = 'NOT_FOUND',
  AMOUNT_MISMATCH = 'AMOUNT_MISMATCH',
  ALREADY_USED = 'ALREADY_USED',
  ERROR = 'ERROR',
}

export interface PaymentStatus {
  code: PaymentStatusCode;
  message: string;
  transactionDetails?: Partial<Transaction>;
}

/**
 * PaymentProcessor Interface
 * Abstraction layer for payment verification strategies.
 * Current implementation: SmsLogPaymentProcessor
 * Future implementations: GCashOfficialProcessor, PayMayaProcessor, etc.
 */
export interface PaymentProcessor {
  /** Returns a unique ID for the transaction attempt */
  createPaymentIntent(amount: number, metadata?: Record<string, unknown>): Promise<string>;
  
  /** Verifies if the Reference Number exists and matches the amount */
  verifyPayment(refId: string, expectedAmount: number): Promise<PaymentStatus>;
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

export interface AvailabilityResponse {
  date: string;
  isAvailable: boolean;
  availableTourTypes: TourType[];
  bookedTourTypes: TourType[];
}

// ============================================
// ADD-ONS
// ============================================

export interface AddOn {
  id: string;
  name: string;
  description: string;
  price: number;
  icon: string;
}

export const AVAILABLE_ADDONS: AddOn[] = [
  {
    id: 'jacuzzi-hydro',
    name: 'Jacuzzi & Hydro Massage Falls',
    description: 'Private access to jacuzzi and hydro massage falls',
    price: 500,
    icon: 'spa',
  },
  {
    id: 'gas-stove',
    name: 'Gas Stove',
    description: 'Full cooking setup with gas stove',
    price: 300,
    icon: 'stove',
  },
  {
    id: 'vip-bedroom',
    name: 'VIP Master Bedroom',
    description: 'Private master bedroom with ensuite jacuzzi',
    price: 1500,
    icon: 'bedroom',
  },
];

// ============================================
// AMENITIES
// ============================================

export interface Amenity {
  id: string;
  category: string;
  name: string;
  description: string;
  icon: string;
  isAddOn: boolean;
}

export const RESORT_AMENITIES: Amenity[] = [
  // Pools
  { id: 'adult-pool', category: 'Pools', name: 'Adult Pool', description: '4-5ft deep', icon: 'FaSwimmingPool', isAddOn: false },
  { id: 'kiddie-pool', category: 'Pools', name: 'Kiddie Pool', description: '3ft deep', icon: 'FaWater', isAddOn: false },
  { id: 'jacuzzi', category: 'Pools', name: 'Jacuzzi & Hydro Massage', description: 'Relaxing hydro massage falls', icon: 'FaSpa', isAddOn: true },
  
  // Entertainment
  { id: 'smart-tv', category: 'Entertainment', name: '65" Smart TV', description: 'Netflix & YouTube ready', icon: 'FaTv', isAddOn: false },
  { id: 'videoke', category: 'Entertainment', name: 'Videoke System', description: 'With 2 wireless mics', icon: 'FaMicrophone', isAddOn: false },
  { id: 'wifi', category: 'Entertainment', name: 'Free WiFi', description: '200 Mbps high-speed', icon: 'FaWifi', isAddOn: false },
  
  // Kitchen
  { id: 'refrigerator', category: 'Kitchen', name: '2-Door Refrigerator', description: 'Large capacity', icon: 'FaSnowflake', isAddOn: false },
  { id: 'microwave', category: 'Kitchen', name: 'Microwave Oven', description: 'For quick heating', icon: 'FaBox', isAddOn: false },
  { id: 'rice-cooker', category: 'Kitchen', name: 'Rice Cooker', description: 'Large capacity', icon: 'FaUtensils', isAddOn: false },
  { id: 'bbq-griller', category: 'Kitchen', name: 'BBQ Griller', description: 'Outdoor grilling station', icon: 'FaFire', isAddOn: false },
  { id: 'gas-stove', category: 'Kitchen', name: 'Gas Stove', description: 'Full cooking setup', icon: 'FaFireAlt', isAddOn: true },
  
  // Accommodation
  { id: 'family-room', category: 'Accommodation', name: 'Main Family Room', description: '8 double beds', icon: 'FaBed', isAddOn: false },
  { id: 'vip-room', category: 'Accommodation', name: 'VIP Master Bedroom', description: 'Ensuite jacuzzi', icon: 'FaCrown', isAddOn: true },
];

// ============================================
// RESORT CONSTANTS
// ============================================

export const RESORT_INFO = {
  name: 'Xian Private Resort',
  tagline: 'Affordable Luxury Private Resort in Rizal',
  address: 'L1 B13 Lt. Aguinaldo cor J. Espinas Sts., Brgy. Kalayaan, Angono, Rizal',
  googleMapsUrl: 'https://maps.google.com/?q=L1+B13+Lt.+Aguinaldo+cor+J.+Espinas+Sts.,+Brgy.+Kalayaan,+Angono,+Rizal',
  phone: '+63 XXX XXX XXXX',
  email: 'book@xianresort.com',
  gcashNumber: '0917 XXX XXXX',
  gcashName: 'XIAN PRIVATE RESORT',
  bdoAccount: 'XXXX XXXX XXXX',
  bdoName: 'XIAN PRIVATE RESORT',
};

export const PRICING_CONFIG: PricingConfig = {
  paxRanges: [
    { min: 1, max: 2, label: '1-2 Pax' },
    { min: 3, max: 5, label: '3-5 Pax' },
    { min: 6, max: 15, label: '6-15 Pax' },
  ],
  packages: [
    {
      tourType: TourType.DAY,
      timeSlot: '10AM - 5PM',
      duration: '7 Hours',
      weekdayPrices: { '1-2': 4900, '3-5': 5900, '6-15': 6900 },
      weekendPrices: { '1-2': 5900, '3-5': 6900, '6-15': 7900 },
    },
    {
      tourType: TourType.NIGHT,
      timeSlot: '8PM - 7AM',
      duration: '11 Hours',
      weekdayPrices: { '1-2': 5900, '3-5': 6900, '6-15': 7900 },
      weekendPrices: { '1-2': 6900, '3-5': 7900, '6-15': 8900 },
    },
    {
      tourType: TourType.OVERNIGHT,
      timeSlot: '2PM - 12NN',
      duration: '22 Hours',
      weekdayPrices: { '1-2': 9900, '3-5': 11900, '6-15': 13900 },
      weekendPrices: { '1-2': 11900, '3-5': 13900, '6-15': 15900 },
    },
  ],
  excessPaxFee: 300,
  maxPax: 20,
  securityDeposit: 5000,
  weekendSurcharge: {
    dayNight: 1000,
    overnight: 2000,
  },
};

export const RESORT_RULES = [
  'No pets allowed in pool areas',
  'Clean as you go policy',
  'No illegal substances or activities',
  'Quiet hours: 10PM - 7AM',
  'Security deposit is refundable upon checkout inspection',
  'Maximum capacity: 20 persons',
  'Check-in and check-out times are strictly followed',
  'Damages to property will be deducted from security deposit',
];
