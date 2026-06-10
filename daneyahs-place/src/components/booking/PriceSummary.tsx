/**
 * Price Summary Component
 * Dynamic price breakdown display
 */

'use client';

import { PriceBreakdown } from '@/lib/booking';
import { formatCurrency, GLOBAL_CONFIG } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Receipt, Shield, Calculator } from 'lucide-react';

interface PriceSummaryProps {
  breakdown: PriceBreakdown | null;
  className?: string;
}

export function PriceSummary({ breakdown, className }: PriceSummaryProps) {
  if (!breakdown) {
    return (
      <div className={cn('bg-cream-50 rounded-xl p-6', className)}>
        <div className="flex items-center justify-center h-32 text-emerald-400">
          <Calculator className="w-8 h-8 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className={cn('bg-cream-50 rounded-xl overflow-hidden', className)}>
      {/* Header */}
      <div className="bg-emerald px-6 py-4">
        <div className="flex items-center gap-2 text-cream">
          <Receipt className="w-5 h-5" />
          <h3 className="font-display font-semibold text-lg">Price Summary</h3>
        </div>
      </div>
      
      {/* Line Items */}
      <div className="p-6 space-y-3">
        {breakdown.lineItems.map((item, index) => (
          <div key={index} className="flex justify-between items-start gap-4">
            <div className="flex-1">
              <p className="text-sm text-emerald-700">{item.description}</p>
              {item.quantity > 1 && (
                <p className="text-xs text-emerald-500">
                  {item.quantity} × {formatCurrency(item.unitPrice)}
                </p>
              )}
            </div>
            <p className="text-sm font-medium text-emerald whitespace-nowrap">
              {formatCurrency(item.total)}
            </p>
          </div>
        ))}
        
        {/* Subtotal */}
        <div className="pt-3 border-t border-emerald-100 flex justify-between">
          <p className="text-sm text-emerald-600">Subtotal</p>
          <p className="text-sm font-medium text-emerald">
            {formatCurrency(breakdown.subtotal)}
          </p>
        </div>
        
        {/* Security Deposit */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-gold-600" />
            <p className="text-sm text-emerald-600">Security Deposit</p>
          </div>
          <p className="text-sm font-medium text-emerald">
            {formatCurrency(breakdown.securityDeposit)}
          </p>
        </div>
        
        {/* Total */}
        <div className="pt-3 mt-3 border-t-2 border-emerald-200">
          <div className="flex justify-between items-center">
            <p className="font-display font-semibold text-lg text-emerald">
              TOTAL TO PAY
            </p>
            <p className="font-display font-bold text-2xl text-gold">
              {formatCurrency(breakdown.totalAmount)}
            </p>
          </div>
        </div>
      </div>
      
      {/* Note about security deposit */}
      <div className="px-6 pb-4">
        <p className="text-xs text-emerald-500 bg-emerald-50 rounded-lg p-3">
          Security deposit of {formatCurrency(GLOBAL_CONFIG.securityDeposit)} is refundable 
          upon checkout, subject to property inspection.
        </p>
      </div>
    </div>
  );
}
