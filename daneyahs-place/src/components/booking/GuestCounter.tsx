/**
 * Guest Counter Component
 * Increment/decrement guest count with capacity limits
 */

'use client';

import { UnitType } from '@/types';
import { UNITS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Minus, Plus, Users } from 'lucide-react';

interface GuestCounterProps {
  unit: UnitType;
  value: number;
  onChange: (count: number) => void;
}

export function GuestCounter({ unit, value, onChange }: GuestCounterProps) {
  const unitConfig = UNITS[unit];
  const minGuests = 1;
  const maxGuests = unitConfig.maxCapacity;

  const decrement = () => {
    if (value > minGuests) {
      onChange(value - 1);
    }
  };

  const increment = () => {
    if (value < maxGuests) {
      onChange(value + 1);
    }
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-emerald-700 mb-3">
        Number of Guests
      </label>
      
      <div className="flex items-center gap-4">
        <div className="flex items-center bg-cream rounded-xl border border-emerald-100 overflow-hidden">
          <button
            type="button"
            onClick={decrement}
            disabled={value <= minGuests}
            className={cn(
              'w-12 h-12 flex items-center justify-center transition-colors',
              value <= minGuests
                ? 'text-emerald-300 cursor-not-allowed'
                : 'text-emerald hover:bg-emerald-50'
            )}
          >
            <Minus className="w-5 h-5" />
          </button>
          
          <div className="w-20 h-12 flex items-center justify-center border-x border-emerald-100">
            <span className="text-xl font-semibold text-emerald">{value}</span>
          </div>
          
          <button
            type="button"
            onClick={increment}
            disabled={value >= maxGuests}
            className={cn(
              'w-12 h-12 flex items-center justify-center transition-colors',
              value >= maxGuests
                ? 'text-emerald-300 cursor-not-allowed'
                : 'text-emerald hover:bg-emerald-50'
            )}
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-emerald-500">
          <Users className="w-4 h-4" />
          <span>Max {maxGuests} guests</span>
        </div>
      </div>
      
      {/* Capacity tier indicator for Aqua Pavilion */}
      {unit === 'AQUA' && (
        <div className="mt-3 flex gap-2">
          <TierBadge label="1-15 pax" active={value <= 15} />
          <TierBadge label="16-20 pax" active={value >= 16 && value <= 20} />
          <TierBadge label="21-25 pax" active={value >= 21} />
        </div>
      )}
      
      {/* Extra pax warning for Skyview */}
      {unit === 'SKY' && value > unitConfig.baseCapacity && (
        <p className="mt-2 text-sm text-gold-600">
          +{value - unitConfig.baseCapacity} guest(s) will incur extra charges
        </p>
      )}
    </div>
  );
}

function TierBadge({ label, active }: { label: string; active: boolean }) {
  return (
    <span
      className={cn(
        'px-3 py-1 rounded-full text-xs font-medium transition-colors',
        active
          ? 'bg-gold text-emerald'
          : 'bg-emerald-50 text-emerald-400'
      )}
    >
      {label}
    </span>
  );
}
