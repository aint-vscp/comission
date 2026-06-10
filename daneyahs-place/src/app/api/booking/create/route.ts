/**
 * Create Booking API Route
 * POST /api/booking/create
 * 
 * Creates a new booking and initiates GCash payment
 */

import { NextRequest, NextResponse } from 'next/server';
import { createBookingFromForm, validateBookingData, calculatePriceBreakdown } from '@/lib/booking';
import { createBooking, createSoftLock, checkDateAvailability } from '@/lib/firebase/firestore';
import { getPaymentService } from '@/lib/payment';
import { BookingFormData, ApiResponse, CreateBookingResponse } from '@/types';
import { format } from 'date-fns';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Parse and validate form data
    const formData: BookingFormData = {
      unit: body.unit,
      tourType: body.tourType,
      date: new Date(body.date),
      guestCount: body.guestCount,
      guest: body.guest,
      extras: body.extras,
      agreedToTerms: body.agreedToTerms,
    };

    // Validate
    const errors = validateBookingData(formData);
    if (errors.length > 0) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: errors.join(', '),
      }, { status: 400 });
    }

    // Check date availability
    const isAvailable = await checkDateAvailability(formData.unit, formData.date);
    if (!isAvailable) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Sorry, this date is no longer available. Please select another date.',
      }, { status: 409 });
    }

    // Create booking object
    const bookingData = createBookingFromForm(formData);
    
    // Save to Firestore
    const bookingId = await createBooking(bookingData);
    
    // Create soft lock on the date (15 minute hold)
    const softLockExpiry = await createSoftLock(formData.unit, formData.date, bookingId);

    // Get payment service and create GCash source
    const paymentService = getPaymentService();
    const priceBreakdown = calculatePriceBreakdown(
      formData.unit,
      formData.tourType,
      formData.guestCount,
      formData.extras
    );

    const source = await paymentService.createPaymentSource(
      'gcash',
      priceBreakdown.totalAmount,
      `Daneyah's Place - ${formData.unit === 'AQUA' ? 'Aqua Pavilion' : 'Skyview Cabin'} (${format(formData.date, 'MMM d, yyyy')})`,
      {
        bookingId,
        referenceId: bookingData.referenceId,
        customerName: formData.guest.fullName,
        customerEmail: formData.guest.email,
        customerPhone: formData.guest.phone,
      }
    );

    // Update booking with GCash source ID
    const { updateBookingSourceId } = await import('@/lib/firebase/firestore');
    await updateBookingSourceId(bookingId, source.id, softLockExpiry);

    // Return success with checkout URL
    const responseData: CreateBookingResponse = {
      booking: {
        ...bookingData,
        id: bookingId,
        gcashSourceId: source.id,
        softLockExpiry,
        paymentStatus: 'PAYMENT_AWAITING',
        bookingStatus: 'LOCKED',
      },
      checkoutUrl: source.checkoutUrl,
    };

    return NextResponse.json<ApiResponse<CreateBookingResponse>>({
      success: true,
      data: responseData,
      message: 'Booking created successfully. Redirecting to GCash...',
    });

  } catch (error) {
    console.error('Booking creation error:', error);
    
    return NextResponse.json<ApiResponse>({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create booking',
    }, { status: 500 });
  }
}
