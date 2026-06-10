/**
 * Payment Processor - Strategy Pattern Implementation
 * Zero Trust Payment Verification System
 * 
 * This abstraction allows switching between payment verification strategies:
 * - Current: SmsLogPaymentProcessor (SMS Listener Pattern)
 * - Future: GCashOfficialProcessor, PayMayaProcessor, PayMongoProcessor, etc.
 */

import { 
  PaymentProcessor, 
  PaymentStatus, 
  PaymentStatusCode,
  PaymentSource,
  Transaction 
} from '@/types';
import { getAdminDb } from '@/lib/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';

/**
 * SMS Log Payment Processor
 * Verifies payments by checking SMS logs ingested from the Android bridge app.
 * This is the "Zero Trust" implementation - we only trust the bank's SMS.
 */
export class SmsLogPaymentProcessor implements PaymentProcessor {
  private readonly collectionName = 'transactions';

  /**
   * Creates a payment intent (placeholder for SMS-based verification)
   * In this implementation, we don't actually create anything on the payment side.
   * The intent ID is just a unique identifier for tracking purposes.
   */
  async createPaymentIntent(
    amount: number, 
    metadata?: Record<string, unknown>
  ): Promise<string> {
    const db = getAdminDb();
    const intentRef = db.collection('paymentIntents').doc();
    
    await intentRef.set({
      amount,
      metadata: metadata || {},
      status: 'AWAITING_SMS',
      createdAt: FieldValue.serverTimestamp(),
    });

    return intentRef.id;
  }

  /**
   * Verifies payment by checking if a matching SMS transaction exists
   * @param refId - The reference number provided by the user
   * @param expectedAmount - The amount that should have been paid
   */
  async verifyPayment(refId: string, expectedAmount: number): Promise<PaymentStatus> {
    const db = getAdminDb();
    
    try {
      // Normalize reference number (remove spaces, dashes)
      const normalizedRefId = refId.replace(/[\s-]/g, '').toUpperCase();
      
      // Check if transaction exists
      const transactionRef = db.collection(this.collectionName).doc(normalizedRefId);
      const transactionSnap = await transactionRef.get();

      if (!transactionSnap.exists) {
        return {
          code: PaymentStatusCode.NOT_FOUND,
          message: 'Payment not detected yet. If you just sent it, please wait 1-2 minutes for the SMS to reach our system and try again.',
        };
      }

      const transaction = transactionSnap.data() as Transaction;

      // Check if already used
      if (transaction.used) {
        return {
          code: PaymentStatusCode.ALREADY_USED,
          message: 'This reference number has already been used for another booking.',
          transactionDetails: { refNumber: normalizedRefId },
        };
      }

      // Check amount (allow exact match or overpayment)
      if (transaction.amount < expectedAmount) {
        return {
          code: PaymentStatusCode.AMOUNT_MISMATCH,
          message: `Amount mismatch. Expected at least ₱${expectedAmount.toLocaleString()}, but received ₱${transaction.amount.toLocaleString()}.`,
          transactionDetails: {
            refNumber: normalizedRefId,
            amount: transaction.amount,
          },
        };
      }

      // Success - payment verified
      return {
        code: PaymentStatusCode.SUCCESS,
        message: 'Payment verified successfully!',
        transactionDetails: {
          refNumber: normalizedRefId,
          amount: transaction.amount,
          source: transaction.source,
        },
      };
    } catch (error) {
      console.error('Payment verification error:', error);
      return {
        code: PaymentStatusCode.ERROR,
        message: 'An error occurred while verifying payment. Please try again.',
      };
    }
  }

  /**
   * Marks a transaction as used after successful booking confirmation
   */
  async markTransactionUsed(refId: string, bookingId: string): Promise<void> {
    const db = getAdminDb();
    const normalizedRefId = refId.replace(/[\s-]/g, '').toUpperCase();
    
    await db.collection(this.collectionName).doc(normalizedRefId).update({
      used: true,
      usedByBookingId: bookingId,
      usedAt: FieldValue.serverTimestamp(),
    });
  }
}

/**
 * SMS Parser Utility
 * Extracts payment information from bank SMS messages
 */
export class SmsParser {
  // GCash SMS patterns
  private static readonly GCASH_PATTERNS = {
    // "You have received PHP 5,000.00 from JOHN DOE. Ref No. 1234567890"
    received: /received\s+PHP\s*([\d,]+\.?\d*)\s+from.*Ref\.?\s*No\.?\s*(\d+)/i,
    // "You sent PHP 5,000.00 to MERCHANT. Ref No. 1234567890"
    sent: /sent\s+PHP\s*([\d,]+\.?\d*)\s+to.*Ref\.?\s*No\.?\s*(\d+)/i,
    // Alternative format
    amount: /PHP\s*([\d,]+\.?\d*)/i,
    refNumber: /Ref\.?\s*(?:No\.?)?\s*:?\s*(\d{8,13})/i,
  };

  // BDO SMS patterns  
  private static readonly BDO_PATTERNS = {
    // "BDO: PHP 5,000.00 was credited to your account ending 1234. Ref: 123456789012"
    credit: /PHP\s*([\d,]+\.?\d*)\s+was\s+credited.*Ref:?\s*(\d+)/i,
    // "BDO: Transfer of PHP 5,000.00 to account was successful. Ref: 123456789012"
    transfer: /Transfer\s+of\s+PHP\s*([\d,]+\.?\d*).*(?:successful|completed).*Ref:?\s*(\d+)/i,
  };

  /**
   * Parses an SMS message and extracts payment information
   */
  static parse(sender: string, message: string): { 
    amount: number | null; 
    refNumber: string | null;
    source: PaymentSource;
  } {
    const senderUpper = sender.toUpperCase();
    let source: PaymentSource = PaymentSource.UNKNOWN;
    let amount: number | null = null;
    let refNumber: string | null = null;

    // Detect source from sender
    if (senderUpper.includes('GCASH') || senderUpper.includes('G-XCHANGE')) {
      source = PaymentSource.GCASH;
      
      // Try received pattern first
      let match = message.match(this.GCASH_PATTERNS.received);
      if (match) {
        amount = this.parseAmount(match[1]);
        refNumber = match[2];
      } else {
        // Try sent pattern
        match = message.match(this.GCASH_PATTERNS.sent);
        if (match) {
          amount = this.parseAmount(match[1]);
          refNumber = match[2];
        } else {
          // Try generic patterns
          const amountMatch = message.match(this.GCASH_PATTERNS.amount);
          const refMatch = message.match(this.GCASH_PATTERNS.refNumber);
          if (amountMatch) amount = this.parseAmount(amountMatch[1]);
          if (refMatch) refNumber = refMatch[1];
        }
      }
    } else if (senderUpper.includes('BDO')) {
      source = PaymentSource.BDO;
      
      // Try credit pattern
      let match = message.match(this.BDO_PATTERNS.credit);
      if (match) {
        amount = this.parseAmount(match[1]);
        refNumber = match[2];
      } else {
        // Try transfer pattern
        match = message.match(this.BDO_PATTERNS.transfer);
        if (match) {
          amount = this.parseAmount(match[1]);
          refNumber = match[2];
        }
      }
    }

    return { amount, refNumber, source };
  }

  /**
   * Converts a formatted amount string to a number
   * e.g., "5,000.00" -> 5000
   */
  private static parseAmount(amountStr: string): number {
    return parseFloat(amountStr.replace(/,/g, ''));
  }
}

/**
 * Factory function to get the appropriate payment processor
 * Currently returns SmsLogPaymentProcessor, but can be extended
 * to return different processors based on configuration
 */
export function getPaymentProcessor(): PaymentProcessor {
  // In the future, this can check configuration or feature flags
  // to return different payment processor implementations
  return new SmsLogPaymentProcessor();
}
