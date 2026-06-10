/**
 * Pricing Table Component
 * Dynamic pricing display for units
 */

'use client';

import { UnitType, TourType } from '@/types';
import { PRICING, formatCurrency, TOUR_TYPE_LABELS } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface PricingTableProps {
  unit: UnitType;
  className?: string;
}

export function PricingTable({ unit, className }: PricingTableProps) {
  const pricing = PRICING[unit];

  if (unit === 'SKY') {
    return (
      <div className={cn('bg-cream-50 rounded-xl overflow-hidden', className)}>
        <div className="bg-emerald text-cream p-4">
          <h3 className="font-display font-semibold text-lg">Skyview Cabin Rates</h3>
          <p className="text-sm text-cream/70">Overnight Stay Only</p>
        </div>
        <div className="p-4">
          <div className="flex justify-between items-center py-3 border-b border-emerald-100">
            <div>
              <p className="font-medium text-emerald">Overnight (2pm - 11am)</p>
              <p className="text-sm text-emerald-500">Good for 1-6 pax</p>
            </div>
            <p className="text-xl font-bold text-gold">{formatCurrency(8800)}</p>
          </div>
          <div className="py-3 text-sm text-emerald-600">
            <p className="font-medium mb-2">Extra Guest Fees:</p>
            <ul className="space-y-1 text-emerald-500">
              <li>• Extra Adult (7th pax onwards): ₱750/head</li>
              <li>• Extra Child (above 3 y/o): ₱500/head</li>
              <li>• Kids 3 y/o and below: FREE</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Aqua Pavilion pricing table
  return (
    <div className={cn('bg-cream-50 rounded-xl overflow-hidden', className)}>
      <div className="bg-emerald text-cream p-4">
        <h3 className="font-display font-semibold text-lg">Aqua Pavilion Rates</h3>
        <p className="text-sm text-cream/70">Pricing varies by group size</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-emerald-50">
              <th className="px-4 py-3 text-left text-sm font-semibold text-emerald">Tour Type</th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-emerald">1-15 Pax</th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-emerald">16-20 Pax</th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-emerald">21-25 Pax</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-emerald-100">
              <td className="px-4 py-3">
                <div className="font-medium text-emerald">Day Tour</div>
                <div className="text-xs text-emerald-500">8am - 6pm</div>
              </td>
              <td className="px-4 py-3 text-center font-semibold text-emerald">
                {formatCurrency(pricing.tiers[0].dayPrice)}
              </td>
              <td className="px-4 py-3 text-center font-semibold text-emerald">
                {formatCurrency(pricing.tiers[1].dayPrice)}
              </td>
              <td className="px-4 py-3 text-center font-semibold text-emerald">
                {formatCurrency(pricing.tiers[2].dayPrice)}
              </td>
            </tr>
            <tr className="border-b border-emerald-100">
              <td className="px-4 py-3">
                <div className="font-medium text-emerald">Night Tour</div>
                <div className="text-xs text-emerald-500">8pm - 6am</div>
              </td>
              <td className="px-4 py-3 text-center font-semibold text-emerald">
                {formatCurrency(pricing.tiers[0].nightPrice)}
              </td>
              <td className="px-4 py-3 text-center font-semibold text-emerald">
                {formatCurrency(pricing.tiers[1].nightPrice)}
              </td>
              <td className="px-4 py-3 text-center font-semibold text-emerald">
                {formatCurrency(pricing.tiers[2].nightPrice)}
              </td>
            </tr>
            <tr className="bg-gold/5">
              <td className="px-4 py-3">
                <div className="font-medium text-emerald">Overnight</div>
                <div className="text-xs text-emerald-500">2pm - 11am (+1 day)</div>
              </td>
              <td className="px-4 py-3 text-center font-bold text-gold">
                {formatCurrency(pricing.tiers[0].overnightPrice)}
              </td>
              <td className="px-4 py-3 text-center font-bold text-gold">
                {formatCurrency(pricing.tiers[1].overnightPrice)}
              </td>
              <td className="px-4 py-3 text-center font-bold text-gold">
                {formatCurrency(pricing.tiers[2].overnightPrice)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
