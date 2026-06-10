/**
 * Pricing Calculation Utilities
 * Handles all price calculations for bookings
 */

import { 
  TourType, 
  DayType, 
  PRICING_CONFIG,
  PaxRange,
} from '@/types';

/**
 * Determines if a date is a weekend or holiday
 * @param date - The date to check
 * @returns DayType.WEEKEND if Fri-Sun or holiday, DayType.WEEKDAY otherwise
 */
export function getDayType(date: Date): DayType {
  const day = date.getDay();
  // Friday = 5, Saturday = 6, Sunday = 0
  if (day === 0 || day === 5 || day === 6) {
    return DayType.WEEKEND;
  }
  
  // TODO: Add Philippine holidays check
  // For now, we can add a holidays list and check against it
  const holidays = getPhilippineHolidays(date.getFullYear());
  const dateString = date.toISOString().split('T')[0];
  if (holidays.includes(dateString)) {
    return DayType.WEEKEND;
  }
  
  return DayType.WEEKDAY;
}

/**
 * Gets Philippine holidays for a given year
 * This should ideally be fetched from a database or API
 */
function getPhilippineHolidays(year: number): string[] {
  // Common Philippine holidays (fixed dates)
  const holidays = [
    `${year}-01-01`, // New Year's Day
    `${year}-04-09`, // Araw ng Kagitingan
    `${year}-05-01`, // Labor Day
    `${year}-06-12`, // Independence Day
    `${year}-08-21`, // Ninoy Aquino Day
    `${year}-08-26`, // National Heroes Day (approx)
    `${year}-11-01`, // All Saints Day
    `${year}-11-02`, // All Souls Day
    `${year}-11-30`, // Bonifacio Day
    `${year}-12-25`, // Christmas Day
    `${year}-12-30`, // Rizal Day
    `${year}-12-31`, // New Year's Eve
  ];
  
  return holidays;
}

/**
 * Gets the pax range key for pricing lookup
 */
export function getPaxRangeKey(paxCount: number): string {
  if (paxCount <= 2) return '1-2';
  if (paxCount <= 5) return '3-5';
  return '6-15';
}

/**
 * Gets the pax range object for a given count
 */
export function getPaxRange(paxCount: number): PaxRange | undefined {
  return PRICING_CONFIG.paxRanges.find(
    range => paxCount >= range.min && paxCount <= range.max
  );
}

/**
 * Calculates the base price for a booking
 */
export function calculateBasePrice(
  tourType: TourType,
  paxCount: number,
  dayType: DayType
): number {
  const packageConfig = PRICING_CONFIG.packages.find(p => p.tourType === tourType);
  if (!packageConfig) {
    throw new Error(`Unknown tour type: ${tourType}`);
  }

  const paxKey = getPaxRangeKey(paxCount);
  const prices = dayType === DayType.WEEKEND 
    ? packageConfig.weekendPrices 
    : packageConfig.weekdayPrices;

  return prices[paxKey] || 0;
}

/**
 * Calculates the excess pax fee
 * Only applies when pax > 15 (up to max 20)
 */
export function calculateExcessPaxFee(paxCount: number): number {
  if (paxCount <= 15) return 0;
  
  const excessPax = Math.min(paxCount - 15, PRICING_CONFIG.maxPax - 15);
  return excessPax * PRICING_CONFIG.excessPaxFee;
}

/**
 * Calculates the total price for a booking
 */
export function calculateTotalPrice(
  tourType: TourType,
  paxCount: number,
  date: Date,
  addOnIds: string[] = []
): {
  basePrice: number;
  excessPaxFee: number;
  addOnsTotal: number;
  subtotal: number;
  securityDeposit: number;
  total: number;
  dayType: DayType;
} {
  // Validate pax count
  if (paxCount < 1) {
    throw new Error('Minimum 1 guest required');
  }
  if (paxCount > PRICING_CONFIG.maxPax) {
    throw new Error(`Maximum ${PRICING_CONFIG.maxPax} guests allowed`);
  }

  const dayType = getDayType(date);
  const basePrice = calculateBasePrice(tourType, paxCount, dayType);
  const excessPaxFee = calculateExcessPaxFee(paxCount);
  
  // Calculate add-ons total
  const { AVAILABLE_ADDONS } = require('@/types');
  const addOnsTotal = addOnIds.reduce((total, addOnId) => {
    const addOn = AVAILABLE_ADDONS.find((a: { id: string; price: number }) => a.id === addOnId);
    return total + (addOn?.price || 0);
  }, 0);

  const subtotal = basePrice + excessPaxFee + addOnsTotal;
  const securityDeposit = PRICING_CONFIG.securityDeposit;
  const total = subtotal + securityDeposit;

  return {
    basePrice,
    excessPaxFee,
    addOnsTotal,
    subtotal,
    securityDeposit,
    total,
    dayType,
  };
}

/**
 * Formats a price as Philippine Peso
 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Gets the tour time slot description
 */
export function getTourTimeSlot(tourType: TourType): string {
  const packageConfig = PRICING_CONFIG.packages.find(p => p.tourType === tourType);
  return packageConfig?.timeSlot || '';
}

/**
 * Gets the tour duration description
 */
export function getTourDuration(tourType: TourType): string {
  const packageConfig = PRICING_CONFIG.packages.find(p => p.tourType === tourType);
  return packageConfig?.duration || '';
}
