/**
 * Payment Service
 * High-level payment operations using the Strategy Pattern
 */

import { PaymentProvider, PaymentSource, PaymentCharge, WebhookResult } from '@/types';
import { GCashPaymentProvider, createGCashProvider } from './gcash';

export type PaymentMethod = 'gcash';

/**
 * Payment Service - Facade for payment operations
 */
export class PaymentService {
  private providers: Map<PaymentMethod, PaymentProvider> = new Map();

  constructor() {
    // Register available payment providers
    this.registerProvider('gcash', createGCashProvider());
  }

  /**
   * Register a payment provider
   */
  registerProvider(method: PaymentMethod, provider: PaymentProvider): void {
    this.providers.set(method, provider);
  }

  /**
   * Get a payment provider by method
   */
  getProvider(method: PaymentMethod): PaymentProvider {
    const provider = this.providers.get(method);
    if (!provider) {
      throw new Error(`Payment provider not found: ${method}`);
    }
    return provider;
  }

  /**
   * Create a payment source for the specified method
   */
  async createPaymentSource(
    method: PaymentMethod,
    amount: number,
    description: string,
    metadata?: Record<string, string>
  ): Promise<PaymentSource> {
    const provider = this.getProvider(method);
    return provider.createSource(amount, 'PHP', description, metadata);
  }

  /**
   * Capture a payment
   */
  async capturePayment(
    method: PaymentMethod,
    sourceId: string,
    amount: number
  ): Promise<PaymentCharge> {
    const provider = this.getProvider(method);
    return provider.capturePayment(sourceId, amount);
  }

  /**
   * Handle webhook for a payment method
   */
  async handleWebhook(
    method: PaymentMethod,
    payload: unknown,
    signature: string
  ): Promise<WebhookResult> {
    const provider = this.getProvider(method);
    return provider.handleWebhook(payload, signature);
  }

  /**
   * Get source details (GCash specific)
   */
  async getSourceDetails(method: PaymentMethod, sourceId: string): Promise<PaymentSource | null> {
    const provider = this.getProvider(method);
    if (provider instanceof GCashPaymentProvider) {
      return provider.getSource(sourceId);
    }
    return null;
  }
}

// Singleton instance
let paymentServiceInstance: PaymentService | null = null;

/**
 * Get the payment service singleton
 */
export function getPaymentService(): PaymentService {
  if (!paymentServiceInstance) {
    paymentServiceInstance = new PaymentService();
  }
  return paymentServiceInstance;
}
