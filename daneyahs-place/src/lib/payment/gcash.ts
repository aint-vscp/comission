/**
 * GCash Payment Provider
 * Implementation of PaymentProvider for GCash via PayMongo API
 * 
 * GCash payments in the Philippines typically go through PayMongo
 * which provides the official integration for GCash e-wallet payments.
 */

import { createHmac, timingSafeEqual } from 'crypto';
import { BasePaymentProvider, PaymentProviderConfig } from './provider';
import { PaymentSource, PaymentCharge, WebhookResult, GCashWebhookPayload } from '@/types';

// PayMongo API endpoints (GCash payment gateway)
const PAYMONGO_API_BASE = 'https://api.paymongo.com/v1';

export interface GCashConfig extends PaymentProviderConfig {
  successUrl: string;
  failedUrl: string;
}

export class GCashPaymentProvider extends BasePaymentProvider {
  private successUrl: string;
  private failedUrl: string;

  constructor(config: GCashConfig) {
    super(config);
    this.successUrl = config.successUrl;
    this.failedUrl = config.failedUrl;
  }

  /**
   * Step 1: Create a GCash payment source
   * This returns a checkout URL where the user logs into GCash
   */
  async createSource(
    amount: number,
    currency: 'PHP',
    description: string,
    metadata?: Record<string, string>
  ): Promise<PaymentSource> {
    const response = await fetch(`${PAYMONGO_API_BASE}/sources`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': this.getAuthHeader(),
      },
      body: JSON.stringify({
        data: {
          attributes: {
            type: 'gcash',
            amount: amount * 100, // PayMongo uses centavos
            currency,
            redirect: {
              success: this.successUrl,
              failed: this.failedUrl,
            },
            billing: metadata?.customerName ? {
              name: metadata.customerName,
              email: metadata.customerEmail,
              phone: metadata.customerPhone,
            } : undefined,
            metadata: {
              ...metadata,
              description,
            },
          },
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new PaymentError(
        `Failed to create GCash source: ${error.errors?.[0]?.detail || 'Unknown error'}`,
        'SOURCE_CREATION_FAILED'
      );
    }

    const result = await response.json();
    const sourceData = result.data;

    return {
      id: sourceData.id,
      type: 'gcash',
      amount,
      currency,
      status: sourceData.attributes.status,
      checkoutUrl: sourceData.attributes.redirect.checkout_url,
      redirectSuccess: sourceData.attributes.redirect.success,
      redirectFailed: sourceData.attributes.redirect.failed,
      createdAt: new Date(sourceData.attributes.created_at * 1000),
      metadata,
    };
  }

  /**
   * Step 2: Capture/Charge a payment after source becomes chargeable
   * Called when webhook confirms user completed GCash authentication
   */
  async capturePayment(sourceId: string, amount: number): Promise<PaymentCharge> {
    const response = await fetch(`${PAYMONGO_API_BASE}/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': this.getAuthHeader(),
      },
      body: JSON.stringify({
        data: {
          attributes: {
            amount: amount * 100, // Convert to centavos
            currency: 'PHP',
            source: {
              id: sourceId,
              type: 'source',
            },
            description: `Payment for Daneyah's Place booking`,
          },
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new PaymentError(
        `Failed to capture payment: ${error.errors?.[0]?.detail || 'Unknown error'}`,
        'PAYMENT_CAPTURE_FAILED'
      );
    }

    const result = await response.json();
    const paymentData = result.data;

    return {
      id: paymentData.id,
      sourceId,
      amount: paymentData.attributes.amount / 100,
      currency: 'PHP',
      status: paymentData.attributes.status,
      fee: paymentData.attributes.fee / 100,
      netAmount: paymentData.attributes.net_amount / 100,
      paidAt: paymentData.attributes.paid_at 
        ? new Date(paymentData.attributes.paid_at * 1000) 
        : undefined,
    };
  }

  /**
   * Handle incoming webhook from PayMongo
   * Called when source status changes (e.g., becomes chargeable)
   */
  async handleWebhook(payload: unknown, signature: string): Promise<WebhookResult> {
    // Verify webhook signature
    const payloadString = typeof payload === 'string' ? payload : JSON.stringify(payload);
    
    if (!this.verifySignature(payloadString, signature)) {
      return {
        success: false,
        event: 'unknown',
        error: 'Invalid webhook signature',
      };
    }

    const webhookData = payload as GCashWebhookPayload;
    const source = webhookData.data;
    const sourceId = source.id;
    const status = source.attributes.status;
    const bookingId = source.attributes.metadata?.bookingId;

    // Handle different source statuses
    switch (status) {
      case 'chargeable':
        return {
          success: true,
          event: 'source.chargeable',
          sourceId,
          bookingId,
        };

      case 'cancelled':
        return {
          success: true,
          event: 'source.cancelled',
          sourceId,
          bookingId,
        };

      case 'expired':
        return {
          success: true,
          event: 'source.expired',
          sourceId,
          bookingId,
        };

      case 'paid':
        return {
          success: true,
          event: 'source.paid',
          sourceId,
          bookingId,
        };

      default:
        return {
          success: true,
          event: `source.${status}`,
          sourceId,
          bookingId,
        };
    }
  }

  /**
   * Verify webhook signature using HMAC-SHA256
   */
  verifySignature(payload: string, signature: string): boolean {
    if (!this.config.webhookSecret) {
      console.warn('Webhook secret not configured - skipping signature verification');
      return true; // Skip verification if no secret configured (dev mode)
    }

    try {
      // PayMongo signature format: t=timestamp,te=test_signature,li=live_signature
      const signatureParts = signature.split(',');
      const timestampPart = signatureParts.find(p => p.startsWith('t='));
      const signaturePart = signatureParts.find(p => p.startsWith('te=') || p.startsWith('li='));

      if (!timestampPart || !signaturePart) {
        return false;
      }

      const timestamp = timestampPart.split('=')[1];
      const providedSignature = signaturePart.split('=')[1];

      // Compute expected signature
      const signedPayload = `${timestamp}.${payload}`;
      const expectedSignature = createHmac('sha256', this.config.webhookSecret)
        .update(signedPayload)
        .digest('hex');

      // Use timing-safe comparison
      const providedBuffer = Buffer.from(providedSignature, 'hex');
      const expectedBuffer = Buffer.from(expectedSignature, 'hex');

      if (providedBuffer.length !== expectedBuffer.length) {
        return false;
      }

      return timingSafeEqual(providedBuffer, expectedBuffer);
    } catch (error) {
      console.error('Signature verification error:', error);
      return false;
    }
  }

  /**
   * Get source details from PayMongo
   */
  async getSource(sourceId: string): Promise<PaymentSource | null> {
    const response = await fetch(`${PAYMONGO_API_BASE}/sources/${sourceId}`, {
      headers: {
        'Authorization': this.getAuthHeader(),
      },
    });

    if (!response.ok) {
      return null;
    }

    const result = await response.json();
    const sourceData = result.data;

    return {
      id: sourceData.id,
      type: 'gcash',
      amount: sourceData.attributes.amount / 100,
      currency: 'PHP',
      status: sourceData.attributes.status,
      checkoutUrl: sourceData.attributes.redirect.checkout_url,
      redirectSuccess: sourceData.attributes.redirect.success,
      redirectFailed: sourceData.attributes.redirect.failed,
      createdAt: new Date(sourceData.attributes.created_at * 1000),
      metadata: sourceData.attributes.metadata,
    };
  }
}

/**
 * Custom Payment Error class
 */
export class PaymentError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = 'PaymentError';
    this.code = code;
  }
}

/**
 * Factory function to create GCash provider instance
 */
export function createGCashProvider(): GCashPaymentProvider {
  const config: GCashConfig = {
    publicKey: process.env.GCASH_PUBLIC_KEY || '',
    secretKey: process.env.GCASH_SECRET_KEY || '',
    webhookSecret: process.env.GCASH_WEBHOOK_SECRET,
    baseUrl: PAYMONGO_API_BASE,
    successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/booking/success`,
    failedUrl: `${process.env.NEXT_PUBLIC_APP_URL}/booking/failed`,
  };

  return new GCashPaymentProvider(config);
}
