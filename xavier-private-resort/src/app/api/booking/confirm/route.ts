/**
 * API Route: Confirm Booking
 * Verifies payment and confirms booking
 */

import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';
import { Booking, Transaction, BookingStatus, PaymentStatusCode } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookingId, userProvidedRefNumber, receiptUrl } = body;

    if (!bookingId || !userProvidedRefNumber) {
      return NextResponse.json(
        { 
          success: false, 
          code: 'INVALID_INPUT',
          message: 'Missing bookingId or userProvidedRefNumber' 
        },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    
    // Normalize reference number
    const normalizedRef = userProvidedRefNumber.replace(/[\s-]/g, '').toUpperCase();

    // Get booking
    const bookingRef = db.collection('bookings').doc(bookingId);
    const bookingSnap = await bookingRef.get();

    if (!bookingSnap.exists) {
      return NextResponse.json({
        success: false,
        code: 'NOT_FOUND',
        message: 'Booking not found',
      });
    }

    const booking = bookingSnap.data() as Booking;

    // Check booking status
    if (booking.status === BookingStatus.CONFIRMED) {
      return NextResponse.json({
        success: false,
        code: 'ALREADY_CONFIRMED',
        message: 'This booking is already confirmed',
      });
    }

    if (booking.status !== BookingStatus.LOCKED_PENDING) {
      return NextResponse.json({
        success: false,
        code: 'INVALID_STATUS',
        message: 'Booking is not in a valid state for confirmation',
      });
    }

    // Get transaction
    const transactionRef = db.collection('transactions').doc(normalizedRef);
    const transactionSnap = await transactionRef.get();

    if (!transactionSnap.exists) {
      return NextResponse.json({
        success: false,
        code: PaymentStatusCode.NOT_FOUND,
        message: 'Payment not detected yet. If you just sent it, please wait 1-2 minutes for the SMS to reach our system and try again.',
      });
    }

    const transaction = transactionSnap.data() as Transaction;

    // Check if transaction already used
    if (transaction.used) {
      return NextResponse.json({
        success: false,
        code: PaymentStatusCode.ALREADY_USED,
        message: 'This reference number has already been used for another booking.',
      });
    }

    // Check amount (total price + security deposit)
    const expectedAmount = booking.totalPrice + booking.securityDeposit;
    if (transaction.amount < expectedAmount) {
      return NextResponse.json({
        success: false,
        code: PaymentStatusCode.AMOUNT_MISMATCH,
        message: `Amount mismatch. Expected at least ₱${expectedAmount.toLocaleString()}, but received ₱${transaction.amount.toLocaleString()}.`,
      });
    }

    // SUCCESS - Update transaction and booking in a batch
    const batch = db.batch();

    batch.update(transactionRef, {
      used: true,
      usedByBookingId: bookingId,
      usedAt: FieldValue.serverTimestamp(),
    });

    batch.update(bookingRef, {
      status: BookingStatus.CONFIRMED,
      paymentRef: normalizedRef,
      receiptUrl: receiptUrl || null,
      confirmedAt: FieldValue.serverTimestamp(),
    });

    await batch.commit();

    console.log('Booking confirmed', { 
      bookingId, 
      refNumber: normalizedRef,
      amount: transaction.amount 
    });

    return NextResponse.json({
      success: true,
      code: PaymentStatusCode.SUCCESS,
      message: 'Payment verified! Your booking is confirmed.',
      booking: {
        ...booking,
        status: BookingStatus.CONFIRMED,
        paymentRef: normalizedRef,
      },
    });
  } catch (error) {
    console.error('Error confirming booking:', error);
    return NextResponse.json(
      { 
        success: false,
        code: 'ERROR',
        message: 'An error occurred while confirming your booking' 
      },
      { status: 500 }
    );
  }
}
