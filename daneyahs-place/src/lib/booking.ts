/**
 * Booking Calculator
 * Dynamic pricing calculation for Daneyah's Place
 */

import {
  Booking,
  BookingFormData,
  BookingLineItem,
  BookingExtras,
  UnitType,
  TourType,
} from '@/types';
import {
  GLOBAL_CONFIG,
  UNITS,
  PRICING,
  getBasePrice,
  getPricingTier,
  generateBookingReference,
  isTourTypeAvailable,
} from './constants';
import { addDays, addHours, setHours, setMinutes, format } from 'date-fns';

export interface PriceBreakdown {
  lineItems: BookingLineItem[];
  subtotal: number;
  securityDeposit: number;
  totalAmount: number;
}

/**
 * Calculate complete price breakdown for a booking
 */
export function calculatePriceBreakdown(
  unit: UnitType,
  tourType: TourType,
  guestCount: number,
  extras: BookingExtras
): PriceBreakdown {
  const lineItems: BookingLineItem[] = [];
  const unitConfig = UNITS[unit];
  const pricingConfig = PRICING[unit];

  // Validate tour type availability
  if (!isTourTypeAvailable(unit, tourType)) {
    throw new Error(`${tourType} tour is not available for ${unitConfig.name}`);
  }

  // 1. Base Rate
  const basePrice = getBasePrice(unit, tourType, guestCount);
  const tier = getPricingTier(unit, guestCount);
  
  const tourTypeLabel = tourType === 'DAY' 
    ? 'Day Tour' 
    : tourType === 'NIGHT' 
      ? 'Night Tour' 
      : 'Overnight Stay';
  
  lineItems.push({
    description: `${unitConfig.name} - ${tourTypeLabel} (${tier.minPax}-${tier.maxPax} pax)`,
    quantity: 1,
    unitPrice: basePrice,
    total: basePrice,
  });

  // 2. Extra Pax Charges (for Skyview when above base capacity)
  if (unit === 'SKY' && guestCount > unitConfig.baseCapacity) {
    const extraGuests = guestCount - unitConfig.baseCapacity;
    const extraPaxCharge = extraGuests * GLOBAL_CONFIG.extraPaxAdult;
    
    lineItems.push({
      description: `Extra Guest Fee (${extraGuests} pax above ${unitConfig.baseCapacity})`,
      quantity: extraGuests,
      unitPrice: GLOBAL_CONFIG.extraPaxAdult,
      total: extraPaxCharge,
    });
  }

  // 3. Additional Extra Adults
  if (extras.extraAdults > 0) {
    const extraAdultCharge = extras.extraAdults * GLOBAL_CONFIG.extraPaxAdult;
    lineItems.push({
      description: 'Additional Adult',
      quantity: extras.extraAdults,
      unitPrice: GLOBAL_CONFIG.extraPaxAdult,
      total: extraAdultCharge,
    });
  }

  // 4. Extra Kids
  if (extras.extraKids > 0) {
    const extraKidsCharge = extras.extraKids * GLOBAL_CONFIG.extraPaxKids;
    lineItems.push({
      description: 'Additional Child (above 3 y/o)',
      quantity: extras.extraKids,
      unitPrice: GLOBAL_CONFIG.extraPaxKids,
      total: extraKidsCharge,
    });
  }

  // 5. Pet Fee
  if (extras.pets > 0) {
    const petCharge = extras.pets * GLOBAL_CONFIG.petFee;
    lineItems.push({
      description: 'Pet Fee (diaper required)',
      quantity: extras.pets,
      unitPrice: GLOBAL_CONFIG.petFee,
      total: petCharge,
    });
  }

  // 6. Corkage - Beer
  if (extras.beerCases > 0) {
    const beerCorkage = extras.beerCases * GLOBAL_CONFIG.corkageBeer;
    lineItems.push({
      description: 'Beer Corkage (per case)',
      quantity: extras.beerCases,
      unitPrice: GLOBAL_CONFIG.corkageBeer,
      total: beerCorkage,
    });
  }

  // 7. Corkage - Hard Liquor
  if (extras.hardLiquorBottles > 0) {
    const liquorCorkage = extras.hardLiquorBottles * GLOBAL_CONFIG.corkageHardLiquor;
    lineItems.push({
      description: 'Hard Liquor Corkage (per bottle)',
      quantity: extras.hardLiquorBottles,
      unitPrice: GLOBAL_CONFIG.corkageHardLiquor,
      total: liquorCorkage,
    });
  }

  // Calculate totals
  const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);
  const securityDeposit = GLOBAL_CONFIG.securityDeposit;
  const totalAmount = subtotal + securityDeposit;

  return {
    lineItems,
    subtotal,
    securityDeposit,
    totalAmount,
  };
}

/**
 * Calculate check-in and check-out times based on tour type
 */
export function calculateCheckInOut(
  date: Date,
  tourType: TourType,
  unit: UnitType
): { checkIn: Date; checkOut: Date } {
  const tourTimes = PRICING[unit].tourTimes[tourType];
  
  let checkIn: Date;
  let checkOut: Date;

  switch (tourType) {
    case 'DAY':
      // 8:00 AM - 6:00 PM same day
      checkIn = setMinutes(setHours(date, 8), 0);
      checkOut = setMinutes(setHours(date, 18), 0);
      break;

    case 'NIGHT':
      // 8:00 PM - 6:00 AM next day
      checkIn = setMinutes(setHours(date, 20), 0);
      checkOut = setMinutes(setHours(addDays(date, 1), 6), 0);
      break;

    case 'OVERNIGHT':
      // 2:00 PM - 11:00 AM next day
      checkIn = setMinutes(setHours(date, 14), 0);
      checkOut = setMinutes(setHours(addDays(date, 1), 11), 0);
      break;

    default:
      checkIn = date;
      checkOut = date;
  }

  return { checkIn, checkOut };
}

/**
 * Validate booking form data
 */
export function validateBookingData(data: BookingFormData): string[] {
  const errors: string[] = [];
  const unitConfig = UNITS[data.unit];

  // Check guest count
  if (data.guestCount < 1) {
    errors.push('Guest count must be at least 1');
  }
  if (data.guestCount > unitConfig.maxCapacity) {
    errors.push(`${unitConfig.name} maximum capacity is ${unitConfig.maxCapacity} guests`);
  }

  // Check tour type availability
  if (!isTourTypeAvailable(data.unit, data.tourType)) {
    errors.push(`${data.tourType} tour is not available for ${unitConfig.name}`);
  }

  // Check date
  if (!data.date) {
    errors.push('Please select a date');
  } else {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (data.date < today) {
      errors.push('Booking date cannot be in the past');
    }
  }

  // Check guest info
  if (!data.guest.fullName?.trim()) {
    errors.push('Full name is required');
  }
  if (!data.guest.email?.trim()) {
    errors.push('Email is required');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.guest.email)) {
    errors.push('Please enter a valid email address');
  }
  if (!data.guest.phone?.trim()) {
    errors.push('Phone number is required');
  }

  // Check terms agreement
  if (!data.agreedToTerms) {
    errors.push('You must agree to the terms and conditions');
  }

  return errors;
}

/**
 * Create a booking object from form data
 */
export function createBookingFromForm(data: BookingFormData): Omit<Booking, 'id'> {
  const priceBreakdown = calculatePriceBreakdown(
    data.unit,
    data.tourType,
    data.guestCount,
    data.extras
  );

  const { checkIn, checkOut } = calculateCheckInOut(data.date, data.tourType, data.unit);
  const now = new Date();

  return {
    referenceId: generateBookingReference(),
    unit: data.unit,
    tourType: data.tourType,
    date: data.date,
    checkIn,
    checkOut,
    guestCount: data.guestCount,
    guest: data.guest,
    extras: data.extras,
    lineItems: priceBreakdown.lineItems,
    subtotal: priceBreakdown.subtotal,
    securityDeposit: priceBreakdown.securityDeposit,
    totalAmount: priceBreakdown.totalAmount,
    paymentStatus: 'PENDING',
    bookingStatus: 'DRAFT',
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Get tour type description
 */
export function getTourTypeDescription(unit: UnitType, tourType: TourType): string {
  const tourTimes = PRICING[unit].tourTimes[tourType];
  return `${tourTimes.start} - ${tourTimes.end} (${tourTimes.duration})`;
}
