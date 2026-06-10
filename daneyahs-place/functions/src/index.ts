/**
 * Firebase Cloud Functions
 * Daneyah's Place - Serverless Backend Functions
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { createHmac, timingSafeEqual } from 'crypto';

// Initialize Firebase Admin
admin.initializeApp();
const db = admin.firestore();

// ============================================
// TYPES
// ============================================

interface BookingDocument {
  id: string;
  referenceId: string;
  unit: 'AQUA' | 'SKY';
  date: admin.firestore.Timestamp;
  totalAmount: number;
  paymentStatus: string;
  bookingStatus: string;
  gcashSourceId?: string;
  gcashPaymentId?: string;
  softLockExpiry?: admin.firestore.Timestamp;
  guest: {
    fullName: string;
    email: string;
    phone: string;
  };
}

interface WebhookPayload {
  data: {
    id: string;
    type: string;
    attributes: {
      type: string;
      amount: number;
      status: string;
      metadata?: {
        bookingId?: string;
        referenceId?: string;
      };
    };
  };
}

// ============================================
// WEBHOOK HANDLER
// ============================================

/**
 * GCash Payment Webhook Handler
 * Handles source.chargeable events from PayMongo
 */
export const onPaymentWebhook = functions.https.onRequest(async (req, res) => {
  // Only allow POST
  if (req.method !== 'POST') {
    res.status(405).send('Method Not Allowed');
    return;
  }

  try {
    const signature = req.headers['paymongo-signature'] as string || '';
    const webhookSecret = process.env.GCASH_WEBHOOK_SECRET;

    // Verify signature if secret is configured
    if (webhookSecret && signature) {
      const rawBody = JSON.stringify(req.body);
      if (!verifyWebhookSignature(rawBody, signature, webhookSecret)) {
        functions.logger.error('Invalid webhook signature');
        res.status(400).send('Invalid signature');
        return;
      }
    }

    const payload = req.body as WebhookPayload;
    const sourceId = payload.data.id;
    const status = payload.data.attributes.status;
    const metadata = payload.data.attributes.metadata || {};

    functions.logger.info(`Webhook received: ${status} for source ${sourceId}`);

    // Find booking by source ID
    const bookingsSnapshot = await db
      .collection('bookings')
      .where('gcashSourceId', '==', sourceId)
      .limit(1)
      .get();

    if (bookingsSnapshot.empty) {
      functions.logger.warn(`No booking found for source: ${sourceId}`);
      res.status(200).send('OK - No booking found');
      return;
    }

    const bookingDoc = bookingsSnapshot.docs[0];
    const booking = bookingDoc.data() as BookingDocument;

    switch (status) {
      case 'chargeable':
        await handleChargeableSource(bookingDoc.ref, booking, sourceId);
        break;

      case 'cancelled':
      case 'expired':
        await handleCancelledSource(bookingDoc.ref, booking);
        break;

      case 'paid':
        // Additional confirmation
        if (booking.paymentStatus !== 'CONFIRMED') {
          await bookingDoc.ref.update({
            paymentStatus: 'CONFIRMED',
            bookingStatus: 'CONFIRMED',
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
        }
        break;
    }

    res.status(200).send('OK');
  } catch (error) {
    functions.logger.error('Webhook error:', error);
    res.status(500).send('Internal Server Error');
  }
});

/**
 * Handle chargeable source - capture the payment
 */
async function handleChargeableSource(
  bookingRef: admin.firestore.DocumentReference,
  booking: BookingDocument,
  sourceId: string
): Promise<void> {
  const secretKey = process.env.GCASH_SECRET_KEY;
  if (!secretKey) {
    throw new Error('GCASH_SECRET_KEY not configured');
  }

  // Capture payment via PayMongo API
  const response = await fetch('https://api.paymongo.com/v1/payments', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Basic ${Buffer.from(`${secretKey}:`).toString('base64')}`,
    },
    body: JSON.stringify({
      data: {
        attributes: {
          amount: booking.totalAmount * 100, // Convert to centavos
          currency: 'PHP',
          source: {
            id: sourceId,
            type: 'source',
          },
          description: `Daneyah's Place - ${booking.referenceId}`,
        },
      },
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    functions.logger.error('Payment capture failed:', error);
    throw new Error('Payment capture failed');
  }

  const result = await response.json();
  const paymentId = result.data.id;

  // Update booking
  const batch = db.batch();

  // Update booking status
  batch.update(bookingRef, {
    paymentStatus: 'CONFIRMED',
    bookingStatus: 'CONFIRMED',
    gcashPaymentId: paymentId,
    confirmedAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  // Block the date permanently
  const dateStr = booking.date.toDate().toISOString().split('T')[0];
  const availabilityRef = db.collection('availability').doc(`${booking.unit}_${dateStr}`);
  batch.set(availabilityRef, {
    date: dateStr,
    unit: booking.unit,
    isAvailable: false,
    isLocked: false,
    bookingId: bookingRef.id,
    lockExpiry: null,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });

  await batch.commit();

  functions.logger.info(`Payment captured: ${paymentId} for booking ${booking.referenceId}`);

  // TODO: Send confirmation email
}

/**
 * Handle cancelled/expired source - release the lock
 */
async function handleCancelledSource(
  bookingRef: admin.firestore.DocumentReference,
  booking: BookingDocument
): Promise<void> {
  const batch = db.batch();

  // Update booking status
  batch.update(bookingRef, {
    paymentStatus: 'CANCELLED',
    bookingStatus: 'CANCELLED',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  // Release the date lock
  const dateStr = booking.date.toDate().toISOString().split('T')[0];
  const availabilityRef = db.collection('availability').doc(`${booking.unit}_${dateStr}`);
  batch.update(availabilityRef, {
    isLocked: false,
    lockExpiry: null,
    bookingId: null,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  await batch.commit();

  functions.logger.info(`Booking cancelled: ${booking.referenceId}`);
}

/**
 * Verify PayMongo webhook signature
 */
function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  try {
    const signatureParts = signature.split(',');
    const timestampPart = signatureParts.find(p => p.startsWith('t='));
    const signaturePart = signatureParts.find(p => p.startsWith('te=') || p.startsWith('li='));

    if (!timestampPart || !signaturePart) {
      return false;
    }

    const timestamp = timestampPart.split('=')[1];
    const providedSignature = signaturePart.split('=')[1];

    const signedPayload = `${timestamp}.${payload}`;
    const expectedSignature = createHmac('sha256', secret)
      .update(signedPayload)
      .digest('hex');

    const providedBuffer = Buffer.from(providedSignature, 'hex');
    const expectedBuffer = Buffer.from(expectedSignature, 'hex');

    if (providedBuffer.length !== expectedBuffer.length) {
      return false;
    }

    return timingSafeEqual(providedBuffer, expectedBuffer);
  } catch {
    return false;
  }
}

// ============================================
// SCHEDULED FUNCTIONS
// ============================================

/**
 * Clean up expired soft locks
 * Runs every 5 minutes
 */
export const cleanupExpiredLocks = functions.pubsub
  .schedule('every 5 minutes')
  .onRun(async () => {
    const now = admin.firestore.Timestamp.now();

    // Find expired locks
    const expiredLocks = await db
      .collection('availability')
      .where('isLocked', '==', true)
      .where('lockExpiry', '<', now)
      .get();

    if (expiredLocks.empty) {
      functions.logger.info('No expired locks found');
      return null;
    }

    const batch = db.batch();
    let count = 0;

    for (const doc of expiredLocks.docs) {
      batch.update(doc.ref, {
        isLocked: false,
        lockExpiry: null,
        bookingId: null,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      count++;
    }

    // Also cancel associated bookings
    const expiredBookings = await db
      .collection('bookings')
      .where('bookingStatus', '==', 'LOCKED')
      .where('softLockExpiry', '<', now)
      .get();

    for (const doc of expiredBookings.docs) {
      batch.update(doc.ref, {
        paymentStatus: 'CANCELLED',
        bookingStatus: 'CANCELLED',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    await batch.commit();
    functions.logger.info(`Cleaned up ${count} expired locks`);

    return null;
  });

// ============================================
// FIRESTORE TRIGGERS
// ============================================

/**
 * Send confirmation email when booking is confirmed
 */
export const onBookingConfirmed = functions.firestore
  .document('bookings/{bookingId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();

    // Check if status changed to CONFIRMED
    if (before.paymentStatus !== 'CONFIRMED' && after.paymentStatus === 'CONFIRMED') {
      functions.logger.info(`Booking confirmed: ${after.referenceId}`);

      // TODO: Implement email sending
      // await sendConfirmationEmail(after as BookingDocument);
    }

    return null;
  });
