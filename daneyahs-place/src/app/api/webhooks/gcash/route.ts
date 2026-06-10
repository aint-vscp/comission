/**
 * GCash Webhook Handler
 * POST /api/webhooks/gcash
 * 
 * Handles payment events from GCash/PayMongo
 * - source.chargeable: User completed GCash auth, capture payment
 * - source.cancelled: User cancelled payment
 * - source.expired: Payment session expired
 */

import { NextRequest, NextResponse } from 'next/server';
import { getPaymentService } from '@/lib/payment';
import { 
  getBookingBySourceId, 
  updateBookingPayment, 
  confirmDateBlock,
  releaseSoftLock,
  cancelBooking
} from '@/lib/firebase/firestore';
import { ApiResponse } from '@/types';

export async function POST(request: NextRequest) {
  try {
    // Get raw body for signature verification
    const rawBody = await request.text();
    const signature = request.headers.get('paymongo-signature') || '';

    // Parse the payload
    const payload = JSON.parse(rawBody);
    
    // Handle webhook using payment service
    const paymentService = getPaymentService();
    const result = await paymentService.handleWebhook('gcash', payload, signature);

    if (!result.success) {
      console.error('Webhook verification failed:', result.error);
      return NextResponse.json<ApiResponse>({
        success: false,
        error: result.error,
      }, { status: 400 });
    }

    const { event, sourceId, bookingId: metadataBookingId } = result;
    console.log(`Processing webhook event: ${event}, sourceId: ${sourceId}`);

    // Find the booking by source ID
    const booking = sourceId ? await getBookingBySourceId(sourceId) : null;
    
    if (!booking) {
      console.error('Booking not found for source:', sourceId);
      // Return 200 to acknowledge receipt (prevent retries for orphaned sources)
      return NextResponse.json<ApiResponse>({
        success: true,
        message: 'Webhook received but booking not found',
      });
    }

    switch (event) {
      case 'source.chargeable': {
        // User completed GCash auth - capture the payment
        console.log(`Capturing payment for booking: ${booking.id}`);
        
        try {
          const charge = await paymentService.capturePayment(
            'gcash',
            sourceId!,
            booking.totalAmount
          );

          // Update booking status to CONFIRMED
          await updateBookingPayment(booking.id, 'CONFIRMED', charge.id);

          // Permanently block the date
          await confirmDateBlock(booking.unit, booking.date, booking.id);

          console.log(`Payment captured successfully: ${charge.id}`);

          // TODO: Send confirmation email
          // await sendConfirmationEmail(booking);

        } catch (captureError) {
          console.error('Payment capture failed:', captureError);
          // Mark as failed but don't release lock yet (manual review needed)
          await updateBookingPayment(booking.id, 'PENDING');
        }
        break;
      }

      case 'source.cancelled': {
        // User cancelled the payment
        console.log(`Payment cancelled for booking: ${booking.id}`);
        
        await cancelBooking(booking.id);
        await releaseSoftLock(booking.unit, booking.date);
        break;
      }

      case 'source.expired': {
        // Payment session expired (15+ minutes)
        console.log(`Payment expired for booking: ${booking.id}`);
        
        await cancelBooking(booking.id);
        await releaseSoftLock(booking.unit, booking.date);
        break;
      }

      case 'source.paid': {
        // Additional confirmation that payment is complete
        console.log(`Payment confirmed for booking: ${booking.id}`);
        
        // Ensure status is CONFIRMED
        if (booking.paymentStatus !== 'CONFIRMED') {
          await updateBookingPayment(booking.id, 'CONFIRMED');
          await confirmDateBlock(booking.unit, booking.date, booking.id);
        }
        break;
      }

      default:
        console.log(`Unhandled webhook event: ${event}`);
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      message: `Webhook processed: ${event}`,
    });

  } catch (error) {
    console.error('Webhook processing error:', error);
    
    // Return 500 to trigger retry
    return NextResponse.json<ApiResponse>({
      success: false,
      error: error instanceof Error ? error.message : 'Webhook processing failed',
    }, { status: 500 });
  }
}

// Acknowledge GET requests (webhook verification)
export async function GET() {
  return NextResponse.json({ status: 'Webhook endpoint active' });
}
