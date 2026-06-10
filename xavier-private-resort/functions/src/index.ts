/**
 * Firebase Cloud Functions for Xian Private Resort
 * Zero Trust Payment Verification System
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { google, calendar_v3 } from 'googleapis';
import * as nodemailer from 'nodemailer';

// Initialize Firebase Admin
admin.initializeApp();
const db = admin.firestore();

// ============================================
// TYPES
// ============================================

interface SmsPayload {
  sender: string;
  message: string;
  timestamp: string;
}

interface ConfirmBookingPayload {
  bookingId: string;
  userProvidedRefNumber: string;
  receiptUrl?: string;
}

interface Transaction {
  refNumber: string;
  amount: number;
  source: 'GCASH' | 'BDO' | 'UNKNOWN';
  rawMessage: string;
  timestamp: admin.firestore.FieldValue;
  used: boolean;
  usedByBookingId?: string;
}

interface Booking {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  tourType: 'Day' | 'Night' | 'Overnight';
  selectedDate: string;
  paxCount: number;
  totalPrice: number;
  securityDeposit: number;
  status: string;
  paymentRef?: string;
  receiptUrl?: string;
}

// ============================================
// SMS PARSER
// ============================================

class SmsParser {
  private static readonly GCASH_PATTERNS = {
    received: /received\s+PHP\s*([\d,]+\.?\d*)\s+from.*Ref\.?\s*No\.?\s*(\d+)/i,
    sent: /sent\s+PHP\s*([\d,]+\.?\d*)\s+to.*Ref\.?\s*No\.?\s*(\d+)/i,
    amount: /PHP\s*([\d,]+\.?\d*)/i,
    refNumber: /Ref\.?\s*(?:No\.?)?\s*:?\s*(\d{8,13})/i,
  };

  private static readonly BDO_PATTERNS = {
    credit: /PHP\s*([\d,]+\.?\d*)\s+was\s+credited.*Ref:?\s*(\d+)/i,
    transfer: /Transfer\s+of\s+PHP\s*([\d,]+\.?\d*).*(?:successful|completed).*Ref:?\s*(\d+)/i,
  };

  static parse(sender: string, message: string): {
    amount: number | null;
    refNumber: string | null;
    source: 'GCASH' | 'BDO' | 'UNKNOWN';
  } {
    const senderUpper = sender.toUpperCase();
    let source: 'GCASH' | 'BDO' | 'UNKNOWN' = 'UNKNOWN';
    let amount: number | null = null;
    let refNumber: string | null = null;

    if (senderUpper.includes('GCASH') || senderUpper.includes('G-XCHANGE')) {
      source = 'GCASH';
      
      let match = message.match(this.GCASH_PATTERNS.received);
      if (match) {
        amount = this.parseAmount(match[1]);
        refNumber = match[2];
      } else {
        match = message.match(this.GCASH_PATTERNS.sent);
        if (match) {
          amount = this.parseAmount(match[1]);
          refNumber = match[2];
        } else {
          const amountMatch = message.match(this.GCASH_PATTERNS.amount);
          const refMatch = message.match(this.GCASH_PATTERNS.refNumber);
          if (amountMatch) amount = this.parseAmount(amountMatch[1]);
          if (refMatch) refNumber = refMatch[1];
        }
      }
    } else if (senderUpper.includes('BDO')) {
      source = 'BDO';
      
      let match = message.match(this.BDO_PATTERNS.credit);
      if (match) {
        amount = this.parseAmount(match[1]);
        refNumber = match[2];
      } else {
        match = message.match(this.BDO_PATTERNS.transfer);
        if (match) {
          amount = this.parseAmount(match[1]);
          refNumber = match[2];
        }
      }
    }

    return { amount, refNumber, source };
  }

  private static parseAmount(amountStr: string): number {
    return parseFloat(amountStr.replace(/,/g, ''));
  }
}

// ============================================
// FUNCTION 1: INGEST BANK SMS
// ============================================

/**
 * HTTP endpoint to receive SMS from Android forwarding app
 * Security: Validates API_KEY header
 */
export const ingestBankSMS = functions
  .region('asia-southeast1')
  .https.onRequest(async (req, res) => {
    // CORS headers
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'POST');
    res.set('Access-Control-Allow-Headers', 'Content-Type, X-API-Key');

    if (req.method === 'OPTIONS') {
      res.status(204).send('');
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }

    // Verify API Key
    const apiKey = req.headers['x-api-key'];
    const expectedApiKey = functions.config().sms?.api_key || process.env.SMS_API_KEY;
    
    if (!apiKey || apiKey !== expectedApiKey) {
      functions.logger.warn('Unauthorized SMS ingestion attempt', { 
        ip: req.ip,
        headers: req.headers 
      });
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    try {
      const payload: SmsPayload = req.body;
      
      if (!payload.sender || !payload.message) {
        res.status(400).json({ error: 'Missing sender or message' });
        return;
      }

      // Parse SMS
      const parsed = SmsParser.parse(payload.sender, payload.message);
      
      if (!parsed.refNumber || !parsed.amount) {
        functions.logger.info('SMS parsed but no ref/amount found', { 
          sender: payload.sender,
          message: payload.message.substring(0, 50) 
        });
        res.status(200).json({ 
          success: true, 
          message: 'SMS received but no payment info extracted' 
        });
        return;
      }

      // Save transaction
      const transaction: Transaction = {
        refNumber: parsed.refNumber,
        amount: parsed.amount,
        source: parsed.source,
        rawMessage: payload.message,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        used: false,
      };

      await db.collection('transactions').doc(parsed.refNumber).set(transaction);

      functions.logger.info('Transaction saved', { 
        refNumber: parsed.refNumber, 
        amount: parsed.amount,
        source: parsed.source 
      });

      res.status(200).json({ 
        success: true, 
        refNumber: parsed.refNumber,
        amount: parsed.amount 
      });
    } catch (error) {
      functions.logger.error('Error ingesting SMS', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

// ============================================
// FUNCTION 2: CONFIRM BOOKING (CALLABLE)
// ============================================

/**
 * Callable function to confirm a booking after payment verification
 */
export const confirmBooking = functions
  .region('asia-southeast1')
  .https.onCall(async (data: ConfirmBookingPayload, context) => {
    const { bookingId, userProvidedRefNumber, receiptUrl } = data;

    if (!bookingId || !userProvidedRefNumber) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Missing bookingId or userProvidedRefNumber'
      );
    }

    // Normalize reference number
    const normalizedRef = userProvidedRefNumber.replace(/[\s-]/g, '').toUpperCase();

    try {
      // Get booking
      const bookingRef = db.collection('bookings').doc(bookingId);
      const bookingSnap = await bookingRef.get();

      if (!bookingSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'Booking not found');
      }

      const booking = bookingSnap.data() as Booking;

      // Check booking status
      if (booking.status === 'CONFIRMED') {
        throw new functions.https.HttpsError(
          'already-exists',
          'This booking is already confirmed'
        );
      }

      if (booking.status !== 'LOCKED_PENDING') {
        throw new functions.https.HttpsError(
          'failed-precondition',
          'Booking is not in a valid state for confirmation'
        );
      }

      // Get transaction
      const transactionRef = db.collection('transactions').doc(normalizedRef);
      const transactionSnap = await transactionRef.get();

      if (!transactionSnap.exists) {
        return {
          success: false,
          code: 'NOT_FOUND',
          message: 'Payment not detected yet. If you just sent it, please wait 1-2 minutes for the SMS to reach our system and try again.',
        };
      }

      const transaction = transactionSnap.data() as Transaction;

      // Check if transaction already used
      if (transaction.used) {
        return {
          success: false,
          code: 'ALREADY_USED',
          message: 'This reference number has already been used for another booking.',
        };
      }

      // Check amount
      if (transaction.amount < booking.totalPrice) {
        return {
          success: false,
          code: 'AMOUNT_MISMATCH',
          message: `Amount mismatch. Expected at least ₱${booking.totalPrice.toLocaleString()}, but received ₱${transaction.amount.toLocaleString()}.`,
        };
      }

      // SUCCESS - Update transaction and booking in a batch
      const batch = db.batch();

      batch.update(transactionRef, {
        used: true,
        usedByBookingId: bookingId,
        usedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      batch.update(bookingRef, {
        status: 'CONFIRMED',
        paymentRef: normalizedRef,
        receiptUrl: receiptUrl || null,
        confirmedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      await batch.commit();

      functions.logger.info('Booking confirmed', { 
        bookingId, 
        refNumber: normalizedRef,
        amount: transaction.amount 
      });

      return {
        success: true,
        code: 'SUCCESS',
        message: 'Payment verified! Your booking is confirmed.',
        booking: {
          ...booking,
          status: 'CONFIRMED',
          paymentRef: normalizedRef,
        },
      };
    } catch (error) {
      if (error instanceof functions.https.HttpsError) {
        throw error;
      }
      functions.logger.error('Error confirming booking', error);
      throw new functions.https.HttpsError(
        'internal',
        'An error occurred while confirming your booking'
      );
    }
  });

// ============================================
// FUNCTION 3: GOOGLE CALENDAR SYNC
// ============================================

/**
 * Triggered when a booking status changes to CONFIRMED
 * Creates a calendar event to block the date
 */
export const syncToCalendar = functions
  .region('asia-southeast1')
  .firestore.document('bookings/{bookingId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data() as Booking;
    const after = change.after.data() as Booking;

    // Only trigger when status changes to CONFIRMED
    if (before.status === after.status || after.status !== 'CONFIRMED') {
      return null;
    }

    try {
      // Get service account credentials from config
      const credentials = JSON.parse(
        functions.config().google?.service_account || '{}'
      );

      if (!credentials.client_email) {
        functions.logger.warn('Google Calendar credentials not configured');
        return null;
      }

      const auth = new google.auth.GoogleAuth({
        credentials,
        scopes: ['https://www.googleapis.com/auth/calendar'],
      });

      const calendar = google.calendar({ version: 'v3', auth });
      const calendarId = functions.config().google?.calendar_id || 'primary';

      // Create all-day event
      const event: calendar_v3.Schema$Event = {
        summary: `[Booked] ${after.tourType} Tour - ${after.customerName}`,
        description: `
Booking ID: ${after.id}
Customer: ${after.customerName}
Email: ${after.customerEmail}
Phone: ${after.customerPhone}
Tour: ${after.tourType} Tour
Guests: ${after.paxCount} pax
Total: ₱${after.totalPrice.toLocaleString()}
Payment Ref: ${after.paymentRef}
        `.trim(),
        start: {
          date: after.selectedDate,
          timeZone: 'Asia/Manila',
        },
        end: {
          date: after.selectedDate,
          timeZone: 'Asia/Manila',
        },
        colorId: after.tourType === 'Day' ? '5' : after.tourType === 'Night' ? '9' : '3',
      };

      await calendar.events.insert({
        calendarId,
        requestBody: event,
      });

      functions.logger.info('Calendar event created', { 
        bookingId: after.id,
        date: after.selectedDate 
      });

      return null;
    } catch (error) {
      functions.logger.error('Error syncing to calendar', error);
      return null;
    }
  });

// ============================================
// FUNCTION 4: EMAIL NOTIFICATION
// ============================================

/**
 * Sends confirmation email when booking is confirmed
 */
export const sendConfirmationEmail = functions
  .region('asia-southeast1')
  .firestore.document('bookings/{bookingId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data() as Booking;
    const after = change.after.data() as Booking;

    // Only trigger when status changes to CONFIRMED
    if (before.status === after.status || after.status !== 'CONFIRMED') {
      return null;
    }

    try {
      // Get email config
      const emailUser = functions.config().email?.user;
      const emailPass = functions.config().email?.password;

      if (!emailUser || !emailPass) {
        functions.logger.warn('Email credentials not configured');
        return null;
      }

      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: emailUser,
          pass: emailPass,
        },
      });

      const tourTimes: Record<string, string> = {
        Day: '10:00 AM - 5:00 PM',
        Night: '8:00 PM - 7:00 AM',
        Overnight: '2:00 PM - 12:00 NN (next day)',
      };

      const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Georgia', serif; background: #FAF6EC; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #2F4F4F 0%, #4A6B6B 100%); padding: 40px; text-align: center; }
    .header h1 { color: #D4AF37; margin: 0; font-size: 28px; }
    .header p { color: white; margin: 10px 0 0; }
    .content { padding: 40px; }
    .success-badge { background: #22C55E; color: white; padding: 8px 20px; border-radius: 20px; display: inline-block; margin-bottom: 20px; }
    .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #E8DDB8; }
    .detail-label { color: #6B7280; }
    .detail-value { color: #2F4F4F; font-weight: 600; }
    .total-row { background: #F4EBD0; padding: 15px; border-radius: 8px; margin-top: 20px; }
    .rules { background: #FEF3C7; padding: 20px; border-radius: 8px; margin-top: 30px; }
    .rules h3 { color: #92400E; margin-top: 0; }
    .rules ul { color: #78350F; margin: 0; padding-left: 20px; }
    .map-link { display: block; background: #D4AF37; color: white; text-align: center; padding: 15px; border-radius: 8px; text-decoration: none; margin-top: 30px; font-weight: 600; }
    .footer { text-align: center; padding: 20px; color: #6B7280; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Xian Private Resort</h1>
      <p>Affordable Luxury Private Resort in Rizal</p>
    </div>
    <div class="content">
      <span class="success-badge">✓ Booking Confirmed</span>
      <h2 style="color: #2F4F4F; margin-top: 20px;">Hello, ${after.customerName}!</h2>
      <p style="color: #6B7280;">Your reservation has been confirmed. Here are your booking details:</p>
      
      <div class="detail-row">
        <span class="detail-label">Booking ID</span>
        <span class="detail-value">${after.id}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Date</span>
        <span class="detail-value">${new Date(after.selectedDate).toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Tour Package</span>
        <span class="detail-value">${after.tourType} Tour</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Time</span>
        <span class="detail-value">${tourTimes[after.tourType]}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Number of Guests</span>
        <span class="detail-value">${after.paxCount} pax</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Payment Reference</span>
        <span class="detail-value">${after.paymentRef}</span>
      </div>
      
      <div class="total-row">
        <div class="detail-row" style="border: none; margin: 0;">
          <span class="detail-label" style="font-size: 18px;">Total Paid</span>
          <span class="detail-value" style="font-size: 24px; color: #D4AF37;">₱${after.totalPrice.toLocaleString()}</span>
        </div>
        <p style="margin: 10px 0 0; font-size: 14px; color: #6B7280;">+ ₱${after.securityDeposit.toLocaleString()} Security Deposit (Refundable)</p>
      </div>
      
      <div class="rules">
        <h3>Resort Rules</h3>
        <ul>
          <li>No pets allowed in pool areas</li>
          <li>Clean as you go policy</li>
          <li>Quiet hours: 10PM - 7AM</li>
          <li>Security deposit is refundable upon checkout inspection</li>
          <li>Maximum capacity: 20 persons</li>
        </ul>
      </div>
      
      <a href="https://maps.google.com/?q=L1+B13+Lt.+Aguinaldo+cor+J.+Espinas+Sts.,+Brgy.+Kalayaan,+Angono,+Rizal" class="map-link">
        📍 Get Directions to Resort
      </a>
    </div>
    <div class="footer">
      <p>L1 B13 Lt. Aguinaldo cor J. Espinas Sts., Brgy. Kalayaan, Angono, Rizal</p>
      <p>Questions? Reply to this email or call us.</p>
    </div>
  </div>
</body>
</html>
      `;

      await transporter.sendMail({
        from: `"Xian Private Resort" <${emailUser}>`,
        to: after.customerEmail,
        subject: `✅ Booking Confirmed - ${after.tourType} Tour on ${after.selectedDate}`,
        html: emailHtml,
      });

      functions.logger.info('Confirmation email sent', { 
        bookingId: after.id,
        email: after.customerEmail 
      });

      return null;
    } catch (error) {
      functions.logger.error('Error sending confirmation email', error);
      return null;
    }
  });

// ============================================
// FUNCTION 5: EXPIRE PENDING BOOKINGS
// ============================================

/**
 * Scheduled function to expire old pending bookings
 * Runs every 5 minutes
 */
export const expirePendingBookings = functions
  .region('asia-southeast1')
  .pubsub.schedule('every 5 minutes')
  .onRun(async (context) => {
    try {
      const now = admin.firestore.Timestamp.now();
      
      const expiredBookings = await db
        .collection('bookings')
        .where('status', '==', 'LOCKED_PENDING')
        .where('expiresAt', '<', now)
        .get();

      const batch = db.batch();
      let count = 0;

      expiredBookings.forEach((doc) => {
        batch.update(doc.ref, { status: 'EXPIRED' });
        count++;
      });

      if (count > 0) {
        await batch.commit();
        functions.logger.info(`Expired ${count} pending bookings`);
      }

      return null;
    } catch (error) {
      functions.logger.error('Error expiring bookings', error);
      return null;
    }
  });
