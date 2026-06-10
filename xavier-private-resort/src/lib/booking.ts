/**
 * Booking Service
 * Handles all booking-related operations
 */

import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  query, 
  where, 
  getDocs,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { 
  Booking, 
  BookingStatus, 
  BookingFormData,
  TourType,
  AvailabilityResponse,
} from '@/types';
import { calculateTotalPrice, getDayType } from '@/lib/pricing';

const BOOKINGS_COLLECTION = 'bookings';
const LOCK_DURATION_MINUTES = 15;

/**
 * Generates a unique booking ID
 */
function generateBookingId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 8);
  return `BK-${timestamp}-${randomPart}`.toUpperCase();
}

/**
 * Checks availability for a specific date
 */
export async function checkAvailability(date: string): Promise<AvailabilityResponse> {
  const bookingsRef = collection(db, BOOKINGS_COLLECTION);
  const q = query(
    bookingsRef,
    where('selectedDate', '==', date),
    where('status', 'in', [BookingStatus.LOCKED_PENDING, BookingStatus.CONFIRMED])
  );

  const snapshot = await getDocs(q);
  const bookedTourTypes: TourType[] = [];
  
  snapshot.forEach((doc) => {
    const booking = doc.data() as Booking;
    // Check if LOCKED_PENDING bookings are still valid
    if (booking.status === BookingStatus.LOCKED_PENDING) {
      const expiresAt = booking.expiresAt instanceof Timestamp 
        ? booking.expiresAt.toDate() 
        : new Date(booking.expiresAt);
      if (expiresAt > new Date()) {
        bookedTourTypes.push(booking.tourType);
      }
    } else {
      bookedTourTypes.push(booking.tourType);
    }
  });

  const allTourTypes = [TourType.DAY, TourType.NIGHT, TourType.OVERNIGHT];
  const availableTourTypes = allTourTypes.filter(t => !bookedTourTypes.includes(t));

  return {
    date,
    isAvailable: availableTourTypes.length > 0,
    availableTourTypes,
    bookedTourTypes,
  };
}

/**
 * Gets availability for a date range
 */
export async function getAvailabilityRange(
  startDate: string, 
  endDate: string
): Promise<Map<string, AvailabilityResponse>> {
  const availability = new Map<string, AvailabilityResponse>();
  
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    const dayAvailability = await checkAvailability(dateStr);
    availability.set(dateStr, dayAvailability);
  }
  
  return availability;
}

/**
 * Creates a new booking with LOCKED_PENDING status
 * This holds the date for 15 minutes while user completes payment
 */
export async function createBooking(formData: BookingFormData): Promise<Booking> {
  // Calculate pricing
  const selectedDate = new Date(formData.selectedDate);
  const pricing = calculateTotalPrice(
    formData.tourType,
    formData.paxCount,
    selectedDate,
    formData.addOns
  );

  // Check availability first
  const availability = await checkAvailability(formData.selectedDate);
  if (!availability.availableTourTypes.includes(formData.tourType)) {
    throw new Error(`${formData.tourType} Tour is not available on this date`);
  }

  const bookingId = generateBookingId();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + LOCK_DURATION_MINUTES * 60 * 1000);

  const booking: Booking = {
    id: bookingId,
    customerName: formData.customerName,
    customerEmail: formData.customerEmail,
    customerPhone: formData.customerPhone,
    tourType: formData.tourType,
    selectedDate: formData.selectedDate,
    paxCount: formData.paxCount,
    basePrice: pricing.basePrice,
    excessPaxFee: pricing.excessPaxFee,
    totalPrice: pricing.subtotal, // Excluding security deposit for payment
    securityDeposit: pricing.securityDeposit,
    status: BookingStatus.LOCKED_PENDING,
    createdAt: now,
    expiresAt: expiresAt,
    dayType: pricing.dayType,
    specialRequests: formData.specialRequests,
    addOns: formData.addOns?.map(id => ({ id, name: '', description: '', price: 0, icon: '' })),
  };

  await setDoc(doc(db, BOOKINGS_COLLECTION, bookingId), {
    ...booking,
    createdAt: serverTimestamp(),
    expiresAt: Timestamp.fromDate(expiresAt),
  });

  return booking;
}

/**
 * Gets a booking by ID
 */
export async function getBooking(bookingId: string): Promise<Booking | null> {
  const bookingRef = doc(db, BOOKINGS_COLLECTION, bookingId);
  const bookingSnap = await getDoc(bookingRef);
  
  if (!bookingSnap.exists()) {
    return null;
  }

  return bookingSnap.data() as Booking;
}

/**
 * Updates booking status
 */
export async function updateBookingStatus(
  bookingId: string, 
  status: BookingStatus,
  additionalData?: Partial<Booking>
): Promise<void> {
  const bookingRef = doc(db, BOOKINGS_COLLECTION, bookingId);
  
  await updateDoc(bookingRef, {
    status,
    ...additionalData,
    ...(status === BookingStatus.CONFIRMED && { confirmedAt: serverTimestamp() }),
  });
}

/**
 * Expires old pending bookings
 * This should be called by a scheduled Cloud Function
 */
export async function expirePendingBookings(): Promise<number> {
  const bookingsRef = collection(db, BOOKINGS_COLLECTION);
  const now = Timestamp.now();
  
  const q = query(
    bookingsRef,
    where('status', '==', BookingStatus.LOCKED_PENDING),
    where('expiresAt', '<', now)
  );

  const snapshot = await getDocs(q);
  let expiredCount = 0;

  for (const docSnap of snapshot.docs) {
    await updateDoc(docSnap.ref, {
      status: BookingStatus.EXPIRED,
    });
    expiredCount++;
  }

  return expiredCount;
}
