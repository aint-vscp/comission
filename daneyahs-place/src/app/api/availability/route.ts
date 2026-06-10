/**
 * Check Availability API Route
 * GET /api/availability?unit=AQUA&month=2024-03
 * 
 * Returns availability data for a given unit and month
 */

import { NextRequest, NextResponse } from 'next/server';
import { getAvailabilityRange } from '@/lib/firebase/firestore';
import { UnitType, ApiResponse, DateAvailability } from '@/types';
import { startOfMonth, endOfMonth, parseISO, isValid } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const unit = searchParams.get('unit') as UnitType;
    const monthStr = searchParams.get('month'); // Format: YYYY-MM

    // Validate unit
    if (!unit || !['AQUA', 'SKY'].includes(unit)) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Invalid unit. Must be AQUA or SKY.',
      }, { status: 400 });
    }

    // Parse month or default to current month
    let startDate: Date;
    let endDate: Date;

    if (monthStr) {
      const parsedDate = parseISO(`${monthStr}-01`);
      if (!isValid(parsedDate)) {
        return NextResponse.json<ApiResponse>({
          success: false,
          error: 'Invalid month format. Use YYYY-MM.',
        }, { status: 400 });
      }
      startDate = startOfMonth(parsedDate);
      endDate = endOfMonth(parsedDate);
    } else {
      startDate = startOfMonth(new Date());
      endDate = endOfMonth(new Date());
    }

    // Get availability from Firestore
    const availability = await getAvailabilityRange(unit, startDate, endDate);

    return NextResponse.json<ApiResponse<DateAvailability[]>>({
      success: true,
      data: availability,
    });

  } catch (error) {
    console.error('Availability check error:', error);
    
    return NextResponse.json<ApiResponse>({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to check availability',
    }, { status: 500 });
  }
}
