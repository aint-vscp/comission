/**
 * Get Booking API Route
 * GET /api/booking/[id]
 * 
 * Returns booking details by ID or reference
 */

import { NextRequest, NextResponse } from 'next/server';
import { getBooking, getBookingByReference } from '@/lib/firebase/firestore';
import { ApiResponse, Booking } from '@/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Booking ID is required',
      }, { status: 400 });
    }

    // Try to find by document ID first
    let booking = await getBooking(id);

    // If not found, try by reference ID (DP-XXXX-XXXX format)
    if (!booking && id.startsWith('DP-')) {
      booking = await getBookingByReference(id);
    }

    if (!booking) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Booking not found',
      }, { status: 404 });
    }

    return NextResponse.json<ApiResponse<Booking>>({
      success: true,
      data: booking,
    });

  } catch (error) {
    console.error('Get booking error:', error);
    
    return NextResponse.json<ApiResponse>({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to retrieve booking',
    }, { status: 500 });
  }
}
