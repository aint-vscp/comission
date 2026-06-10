/**
 * Payment Provider Interface
 * Abstract payment processing with Strategy Pattern
 */

import { PaymentProvider, PaymentSource, PaymentCharge, WebhookResult } from '@/types';

export interface PaymentProviderConfig {
  publicKey: string;
  secretKey: string;
  webhookSecret?: string;
  baseUrl: string;
}

export abstract class BasePaymentProvider implements PaymentProvider {
  protected config: PaymentProviderConfig;

  constructor(config: PaymentProviderConfig) {
    this.config = config;
  }

  abstract createSource(
    amount: number,
    currency: 'PHP',
    description: string,
    metadata?: Record<string, string>
  ): Promise<PaymentSource>;

  abstract capturePayment(sourceId: string, amount: number): Promise<PaymentCharge>;

  abstract handleWebhook(payload: unknown, signature: string): Promise<WebhookResult>;

  abstract verifySignature(payload: string, signature: string): boolean;

  /**
   * Get authorization header for API requests
   */
  protected getAuthHeader(): string {
    const credentials = Buffer.from(`${this.config.secretKey}:`).toString('base64');
    return `Basic ${credentials}`;
  }
}
