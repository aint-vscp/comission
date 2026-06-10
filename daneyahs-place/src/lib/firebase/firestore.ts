/**
 * Firestore Operations
 * Database operations for bookings and availability
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { getDb } from './client';
import { Booking, DateAvailability, UnitType, PaymentStatus, BookingStatus } from '@/types';
import { GLOBAL_CONFIG } from '@/lib/constants';
import { addMinutes, format } from 'date-fns';

// Collection references
const BOOKINGS_COLLECTION = 'bookings';
const AVAILABILITY_COLLECTION = 'availability';

// Helper to get db instance with error handling
function getFirestoreDb() {
  const db = getDb();
  if (!db) {
    throw new Error('Firestore is not initialized. Please configure Firebase credentials.');
  }
  return db;
}

// ============================================
// BOOKING OPERATIONS
// ============================================

/**
 * Create a new booking in Firestore
 */
export async function createBooking(booking: Omit<Booking, 'id'>): Promise<string> {
  const db = getFirestoreDb();
  const bookingsRef = collection(db, BOOKINGS_COLLECTION);
  const docRef = doc(bookingsRef);
  
  const bookingData = {
    ...booking,
    id: docRef.id,
    createdAt: Timestamp.fromDate(booking.createdAt),
    updatedAt: Timestamp.fromDate(booking.updatedAt),
    date: Timestamp.fromDate(booking.date),
    checkIn: Timestamp.fromDate(booking.checkIn),
    checkOut: Timestamp.fromDate(booking.checkOut),
    softLockExpiry: booking.softLockExpiry 
      ? Timestamp.fromDate(booking.softLockExpiry) 
      : null,
    confirmedAt: booking.confirmedAt 
      ? Timestamp.fromDate(booking.confirmedAt) 
      : null,
  };
  
  await setDoc(docRef, bookingData);
  return docRef.id;
}

/**
 * Get a booking by ID
 */
export async function getBooking(bookingId: string): Promise<Booking | null> {
  const docRef = doc(getFirestoreDb(), BOOKINGS_COLLECTION, bookingId);
  const docSnap = await getDoc(docRef);
  
  if (!docSnap.exists()) {
    return null;
  }
  
  return convertFirestoreBooking(docSnap.data());
}

/**
 * Get a booking by reference ID
 */
export async function getBookingByReference(referenceId: string): Promise<Booking | null> {
  const bookingsRef = collection(getFirestoreDb(), BOOKINGS_COLLECTION);
  const q = query(bookingsRef, where('referenceId', '==', referenceId));
  const snapshot = await getDocs(q);
  
  if (snapshot.empty) {
    return null;
  }
  
  return convertFirestoreBooking(snapshot.docs[0].data());
}

/**
 * Get a booking by GCash Source ID
 */
export async function getBookingBySourceId(sourceId: string): Promise<Booking | null> {
  const bookingsRef = collection(getFirestoreDb(), BOOKINGS_COLLECTION);
  const q = query(bookingsRef, where('gcashSourceId', '==', sourceId));
  const snapshot = await getDocs(q);
  
  if (snapshot.empty) {
    return null;
  }
  
  return convertFirestoreBooking(snapshot.docs[0].data());
}

/**
 * Update booking payment status
 */
export async function updateBookingPayment(
  bookingId: string,
  paymentStatus: PaymentStatus,
  gcashPaymentId?: string
): Promise<void> {
  const docRef = doc(getFirestoreDb(), BOOKINGS_COLLECTION, bookingId);
  
  const updateData: Record<string, unknown> = {
    paymentStatus,
    updatedAt: Timestamp.now(),
  };
  
  if (paymentStatus === 'CONFIRMED') {
    updateData.bookingStatus = 'CONFIRMED' as BookingStatus;
    updateData.confirmedAt = Timestamp.now();
  }
  
  if (gcashPaymentId) {
    updateData.gcashPaymentId = gcashPaymentId;
  }
  
  await updateDoc(docRef, updateData);
}

/**
 * Update booking GCash source ID
 */
export async function updateBookingSourceId(
  bookingId: string,
  sourceId: string,
  softLockExpiry: Date
): Promise<void> {
  const docRef = doc(getFirestoreDb(), BOOKINGS_COLLECTION, bookingId);
  
  await updateDoc(docRef, {
    gcashSourceId: sourceId,
    paymentStatus: 'PAYMENT_AWAITING' as PaymentStatus,
    bookingStatus: 'LOCKED' as BookingStatus,
    softLockExpiry: Timestamp.fromDate(softLockExpiry),
    updatedAt: Timestamp.now(),
  });
}

/**
 * Cancel a booking
 */
export async function cancelBooking(bookingId: string): Promise<void> {
  const docRef = doc(getFirestoreDb(), BOOKINGS_COLLECTION, bookingId);
  
  await updateDoc(docRef, {
    paymentStatus: 'CANCELLED' as PaymentStatus,
    bookingStatus: 'CANCELLED' as BookingStatus,
    updatedAt: Timestamp.now(),
  });
}

// ============================================
// AVAILABILITY OPERATIONS
// ============================================

/**
 * Check if a date is available for a unit
 */
export async function checkDateAvailability(
  unit: UnitType,
  date: Date
): Promise<boolean> {
  const dateStr = format(date, 'yyyy-MM-dd');
  const docId = `${unit}_${dateStr}`;
  const docRef = doc(getFirestoreDb(), AVAILABILITY_COLLECTION, docId);
  const docSnap = await getDoc(docRef);
  
  if (!docSnap.exists()) {
    return true; // No record means available
  }
  
  const data = docSnap.data();
  
  // Check if it's locked and lock hasn't expired
  if (data.isLocked && data.lockExpiry) {
    const lockExpiry = data.lockExpiry.toDate();
    if (lockExpiry > new Date()) {
      return false; // Still locked
    }
  }
  
  return data.isAvailable !== false;
}

/**
 * Get availability for a date range
 */
export async function getAvailabilityRange(
  unit: UnitType,
  startDate: Date,
  endDate: Date
): Promise<DateAvailability[]> {
  const availabilityRef = collection(getFirestoreDb(), AVAILABILITY_COLLECTION);
  const startStr = format(startDate, 'yyyy-MM-dd');
  const endStr = format(endDate, 'yyyy-MM-dd');
  
  const q = query(
    availabilityRef,
    where('unit', '==', unit),
    where('date', '>=', startStr),
    where('date', '<=', endStr)
  );
  
  const snapshot = await getDocs(q);
  const availability: DateAvailability[] = [];
  
  snapshot.forEach((doc) => {
    const data = doc.data();
    availability.push({
      date: data.date,
      unit: data.unit,
      isAvailable: data.isAvailable,
      isLocked: data.isLocked && data.lockExpiry?.toDate() > new Date(),
      bookingId: data.bookingId,
      lockExpiry: data.lockExpiry?.toDate(),
    });
  });
  
  return availability;
}

/**
 * Create a soft lock on a date (15-minute hold)
 */
export async function createSoftLock(
  unit: UnitType,
  date: Date,
  bookingId: string
): Promise<Date> {
  const dateStr = format(date, 'yyyy-MM-dd');
  const docId = `${unit}_${dateStr}`;
  const lockExpiry = addMinutes(new Date(), GLOBAL_CONFIG.softLockDurationMinutes);
  
  await setDoc(doc(getFirestoreDb(), AVAILABILITY_COLLECTION, docId), {
    date: dateStr,
    unit,
    isAvailable: true,
    isLocked: true,
    bookingId,
    lockExpiry: Timestamp.fromDate(lockExpiry),
    updatedAt: Timestamp.now(),
  }, { merge: true });
  
  return lockExpiry;
}

/**
 * Confirm a booking and permanently block the date
 */
export async function confirmDateBlock(
  unit: UnitType,
  date: Date,
  bookingId: string
): Promise<void> {
  const dateStr = format(date, 'yyyy-MM-dd');
  const docId = `${unit}_${dateStr}`;
  
  await setDoc(doc(getFirestoreDb(), AVAILABILITY_COLLECTION, docId), {
    date: dateStr,
    unit,
    isAvailable: false,
    isLocked: false,
    bookingId,
    lockExpiry: null,
    updatedAt: Timestamp.now(),
  });
}

/**
 * Release a soft lock (on cancellation or expiry)
 */
export async function releaseSoftLock(unit: UnitType, date: Date): Promise<void> {
  const dateStr = format(date, 'yyyy-MM-dd');
  const docId = `${unit}_${dateStr}`;
  
  await updateDoc(doc(getFirestoreDb(), AVAILABILITY_COLLECTION, docId), {
    isLocked: false,
    lockExpiry: null,
    bookingId: null,
    updatedAt: Timestamp.now(),
  });
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Convert Firestore document to Booking type
 */
function convertFirestoreBooking(data: Record<string, unknown>): Booking {
  return {
    ...data,
    createdAt: (data.createdAt as Timestamp).toDate(),
    updatedAt: (data.updatedAt as Timestamp).toDate(),
    date: (data.date as Timestamp).toDate(),
    checkIn: (data.checkIn as Timestamp).toDate(),
    checkOut: (data.checkOut as Timestamp).toDate(),
    softLockExpiry: data.softLockExpiry 
      ? (data.softLockExpiry as Timestamp).toDate() 
      : undefined,
    confirmedAt: data.confirmedAt 
      ? (data.confirmedAt as Timestamp).toDate() 
      : undefined,
  } as Booking;
}

/**
 * Get bookings for admin dashboard
 */
export async function getBookingsForAdmin(
  status?: PaymentStatus,
  limit: number = 50
): Promise<Booking[]> {
  const bookingsRef = collection(getFirestoreDb(), BOOKINGS_COLLECTION);
  let q = query(bookingsRef, orderBy('createdAt', 'desc'));
  
  if (status) {
    q = query(bookingsRef, where('paymentStatus', '==', status), orderBy('createdAt', 'desc'));
  }
  
  const snapshot = await getDocs(q);
  const bookings: Booking[] = [];
  
  snapshot.docs.slice(0, limit).forEach((doc) => {
    bookings.push(convertFirestoreBooking(doc.data()));
  });
  
  return bookings;
}
