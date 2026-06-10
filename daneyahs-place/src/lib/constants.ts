/**
 * Daneyah's Place - Constants & Configuration
 * Hardcoded business rules and pricing data
 */

import { GlobalConfig, Unit, UnitPricing, UnitType, TourType } from '@/types';

// ============================================
// GLOBAL CONFIGURATION
// ============================================

export const GLOBAL_CONFIG: GlobalConfig = {
  extraPaxAdult: 750,
  extraPaxKids: 500,
  petFee: 350,
  corkageBeer: 150,
  corkageHardLiquor: 100,
  freeKidsAge: 3,
  securityDeposit: 1000,
  softLockDurationMinutes: 15,
};

// ============================================
// UNIT DEFINITIONS
// ============================================

export const UNITS: Record<UnitType, Unit> = {
  AQUA: {
    id: 'AQUA',
    name: 'The Aqua Pavilion',
    tagline: 'Perfect for Large Groups',
    description: 'A spacious 2-floor retreat designed for gatherings of up to 25 guests. Features stunning pool views, modern amenities, and ample space for celebrations.',
    floor: '3rd-4th Floor',
    maxCapacity: 25,
    baseCapacity: 15,
    amenities: [
      'Private Swimming Pool Access',
      'Fully Air-conditioned Rooms',
      'Complete Kitchen',
      'Karaoke System',
      'BBQ Grill Area',
      'Smart TV with Netflix',
      'Free WiFi',
      'Parking for 3 Cars',
    ],
    images: [
      '/images/aqua-1.jpg',
      '/images/aqua-2.jpg',
      '/images/aqua-3.jpg',
    ],
  },
  SKY: {
    id: 'SKY',
    name: 'The Skyview Cabin',
    tagline: 'Intimate & Cozy Escape',
    description: 'An exclusive rooftop sanctuary for intimate gatherings. Perfect for couples, small families, or close friends seeking privacy and panoramic views.',
    floor: '5th Floor',
    maxCapacity: 10,
    baseCapacity: 6,
    amenities: [
      'Rooftop Deck Access',
      'Panoramic City Views',
      'Air-conditioned Bedroom',
      'Kitchenette',
      'Smart TV',
      'Bluetooth Speaker',
      'Free WiFi',
      'Parking for 1 Car',
    ],
    images: [
      '/images/sky-1.jpg',
      '/images/sky-2.jpg',
      '/images/sky-3.jpg',
    ],
  },
};

// ============================================
// PRICING TIERS
// ============================================

export const PRICING: Record<UnitType, UnitPricing> = {
  AQUA: {
    unit: 'AQUA',
    tiers: [
      {
        minPax: 1,
        maxPax: 15,
        dayPrice: 11800,
        nightPrice: 12800,
        overnightPrice: 21800,
      },
      {
        minPax: 16,
        maxPax: 20,
        dayPrice: 13800,
        nightPrice: 14800,
        overnightPrice: 24800,
      },
      {
        minPax: 21,
        maxPax: 25,
        dayPrice: 15800,
        nightPrice: 16800,
        overnightPrice: 27800,
      },
    ],
    tourTimes: {
      DAY: {
        start: '8:00 AM',
        end: '6:00 PM',
        duration: '10 hours',
      },
      NIGHT: {
        start: '8:00 PM',
        end: '6:00 AM',
        duration: '10 hours',
      },
      OVERNIGHT: {
        start: '2:00 PM',
        end: '11:00 AM (+1 day)',
        duration: '21 hours',
      },
    },
  },
  SKY: {
    unit: 'SKY',
    tiers: [
      {
        minPax: 1,
        maxPax: 6,
        dayPrice: 0, // Not available for day tour
        nightPrice: 0, // Not available for night tour
        overnightPrice: 8800,
      },
      {
        minPax: 7,
        maxPax: 10,
        dayPrice: 0,
        nightPrice: 0,
        overnightPrice: 8800, // Base price, extra pax charged separately
      },
    ],
    tourTimes: {
      DAY: {
        start: 'N/A',
        end: 'N/A',
        duration: 'Not Available',
      },
      NIGHT: {
        start: 'N/A',
        end: 'N/A',
        duration: 'Not Available',
      },
      OVERNIGHT: {
        start: '2:00 PM',
        end: '11:00 AM (+1 day)',
        duration: '21 hours',
      },
    },
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get the applicable pricing tier based on guest count
 */
export function getPricingTier(unit: UnitType, guestCount: number) {
  const pricing = PRICING[unit];
  const tier = pricing.tiers.find(
    (t) => guestCount >= t.minPax && guestCount <= t.maxPax
  );
  return tier || pricing.tiers[pricing.tiers.length - 1];
}

/**
 * Get base price for a booking
 */
export function getBasePrice(unit: UnitType, tourType: TourType, guestCount: number): number {
  const tier = getPricingTier(unit, guestCount);
  
  switch (tourType) {
    case 'DAY':
      return tier.dayPrice;
    case 'NIGHT':
      return tier.nightPrice;
    case 'OVERNIGHT':
      return tier.overnightPrice;
    default:
      return 0;
  }
}

/**
 * Calculate extra pax charges for Skyview Cabin
 */
export function calculateExtraPaxCharges(
  unit: UnitType,
  guestCount: number,
  extraAdults: number = 0,
  extraKids: number = 0
): number {
  const baseCapacity = UNITS[unit].baseCapacity;
  let extraPaxCharge = 0;
  
  // For Skyview, calculate based on guests above base capacity
  if (unit === 'SKY' && guestCount > baseCapacity) {
    const extraGuests = guestCount - baseCapacity;
    extraPaxCharge = extraGuests * GLOBAL_CONFIG.extraPaxAdult;
  }
  
  // Add explicit extra adults and kids
  extraPaxCharge += extraAdults * GLOBAL_CONFIG.extraPaxAdult;
  extraPaxCharge += extraKids * GLOBAL_CONFIG.extraPaxKids;
  
  return extraPaxCharge;
}

/**
 * Check if a tour type is available for a unit
 */
export function isTourTypeAvailable(unit: UnitType, tourType: TourType): boolean {
  if (unit === 'SKY' && (tourType === 'DAY' || tourType === 'NIGHT')) {
    return false;
  }
  return true;
}

/**
 * Get available tour types for a unit
 */
export function getAvailableTourTypes(unit: UnitType): TourType[] {
  if (unit === 'SKY') {
    return ['OVERNIGHT'];
  }
  return ['DAY', 'NIGHT', 'OVERNIGHT'];
}

/**
 * Format currency to Philippine Peso
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Generate a unique booking reference ID
 */
export function generateBookingReference(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `DP-${timestamp}-${random}`;
}

/**
 * Tour type display names
 */
export const TOUR_TYPE_LABELS: Record<TourType, string> = {
  DAY: 'Day Tour',
  NIGHT: 'Night Tour',
  OVERNIGHT: 'Overnight Stay',
};

/**
 * Payment status display config
 */
export const PAYMENT_STATUS_CONFIG = {
  PENDING: { label: 'Pending', color: 'text-yellow-600', bg: 'bg-yellow-100' },
  PAYMENT_AWAITING: { label: 'Awaiting Payment', color: 'text-blue-600', bg: 'bg-blue-100' },
  CONFIRMED: { label: 'Confirmed', color: 'text-green-600', bg: 'bg-green-100' },
  CANCELLED: { label: 'Cancelled', color: 'text-red-600', bg: 'bg-red-100' },
  REFUNDED: { label: 'Refunded', color: 'text-gray-600', bg: 'bg-gray-100' },
};
