/**
 * Extras Selector Component
 * Additional fees: pets, corkage, extra guests
 */

'use client';

import { BookingExtras } from '@/types';
import { GLOBAL_CONFIG, formatCurrency } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Minus, Plus, PawPrint, Beer, Wine, UserPlus, Baby } from 'lucide-react';

interface ExtrasSelectorProps {
  value: BookingExtras;
  onChange: (extras: BookingExtras) => void;
}

interface ExtraItemProps {
  label: string;
  description: string;
  price: number;
  priceLabel: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
  icon: React.ReactNode;
}

function ExtraItem({ label, description, price, priceLabel, value, onChange, max = 10, icon }: ExtraItemProps) {
  const decrement = () => {
    if (value > 0) onChange(value - 1);
  };

  const increment = () => {
    if (value < max) onChange(value + 1);
  };

  return (
    <div className="flex items-center justify-between py-4 border-b border-emerald-50 last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
          {icon}
        </div>
        <div>
          <h4 className="font-medium text-emerald-800">{label}</h4>
          <p className="text-sm text-emerald-500">{description}</p>
          <p className="text-sm font-medium text-gold-600">{formatCurrency(price)} {priceLabel}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={decrement}
          disabled={value <= 0}
          className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center border transition-colors',
            value <= 0
              ? 'border-emerald-200 text-emerald-300 cursor-not-allowed'
              : 'border-emerald-300 text-emerald hover:bg-emerald-50'
          )}
        >
          <Minus className="w-4 h-4" />
        </button>
        
        <span className="w-8 text-center font-semibold text-emerald">{value}</span>
        
        <button
          type="button"
          onClick={increment}
          disabled={value >= max}
          className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center border transition-colors',
            value >= max
              ? 'border-emerald-200 text-emerald-300 cursor-not-allowed'
              : 'border-emerald-300 text-emerald hover:bg-emerald-50'
          )}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function ExtrasSelector({ value, onChange }: ExtrasSelectorProps) {
  const updateExtra = (key: keyof BookingExtras, newValue: number) => {
    onChange({ ...value, [key]: newValue });
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-emerald-700 mb-3">
        Additional Services (Optional)
      </label>
      
      <div className="bg-cream-50 rounded-xl p-4">
        <ExtraItem
          label="Extra Adults"
          description="Guests beyond base capacity"
          price={GLOBAL_CONFIG.extraPaxAdult}
          priceLabel="per person"
          value={value.extraAdults}
          onChange={(v) => updateExtra('extraAdults', v)}
          icon={<UserPlus className="w-5 h-5" />}
        />
        
        <ExtraItem
          label="Extra Children"
          description="Kids above 3 years old"
          price={GLOBAL_CONFIG.extraPaxKids}
          priceLabel="per child"
          value={value.extraKids}
          onChange={(v) => updateExtra('extraKids', v)}
          icon={<Baby className="w-5 h-5" />}
        />
        
        <ExtraItem
          label="Pets"
          description="Must wear diaper at all times"
          price={GLOBAL_CONFIG.petFee}
          priceLabel="per pet"
          value={value.pets}
          onChange={(v) => updateExtra('pets', v)}
          max={5}
          icon={<PawPrint className="w-5 h-5" />}
        />
        
        <ExtraItem
          label="Beer Corkage"
          description="Per case"
          price={GLOBAL_CONFIG.corkageBeer}
          priceLabel="per case"
          value={value.beerCases}
          onChange={(v) => updateExtra('beerCases', v)}
          icon={<Beer className="w-5 h-5" />}
        />
        
        <ExtraItem
          label="Hard Liquor Corkage"
          description="Per bottle"
          price={GLOBAL_CONFIG.corkageHardLiquor}
          priceLabel="per bottle"
          value={value.hardLiquorBottles}
          onChange={(v) => updateExtra('hardLiquorBottles', v)}
          icon={<Wine className="w-5 h-5" />}
        />
      </div>
      
      <p className="mt-2 text-xs text-emerald-500">
        Note: Children 3 years old and below are FREE
      </p>
    </div>
  );
}
