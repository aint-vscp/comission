/**
 * Unit Toggle Component
 * Switch between Aqua Pavilion and Skyview Cabin
 */

'use client';

import { UnitType } from '@/types';
import { UNITS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Building2, Sparkles } from 'lucide-react';

interface UnitToggleProps {
  value: UnitType;
  onChange: (unit: UnitType) => void;
}

export function UnitToggle({ value, onChange }: UnitToggleProps) {
  const units: UnitType[] = ['AQUA', 'SKY'];

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-emerald-700 mb-3">
        Select Your Unit
      </label>
      <div className="grid grid-cols-2 gap-4">
        {units.map((unitId) => {
          const unit = UNITS[unitId];
          const isSelected = value === unitId;
          const Icon = unitId === 'AQUA' ? Building2 : Sparkles;

          return (
            <button
              key={unitId}
              type="button"
              onClick={() => onChange(unitId)}
              className={cn(
                'relative p-4 rounded-xl border-2 transition-all duration-300',
                'flex flex-col items-center text-center',
                'hover:shadow-md',
                isSelected
                  ? 'border-gold bg-gold/5 shadow-elegant'
                  : 'border-emerald-100 bg-white hover:border-emerald-200'
              )}
            >
              {isSelected && (
                <div className="absolute top-2 right-2">
                  <span className="flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-gold" />
                  </span>
                </div>
              )}
              
              <div
                className={cn(
                  'w-12 h-12 rounded-full flex items-center justify-center mb-3',
                  isSelected ? 'bg-emerald text-gold' : 'bg-emerald-50 text-emerald'
                )}
              >
                <Icon className="w-6 h-6" />
              </div>
              
              <h3
                className={cn(
                  'font-display font-semibold text-lg',
                  isSelected ? 'text-emerald' : 'text-emerald-700'
                )}
              >
                {unit.name}
              </h3>
              
              <p className="text-sm text-emerald-500 mt-1">
                {unit.tagline}
              </p>
              
              <div className="mt-2 flex items-center gap-2 text-xs text-emerald-400">
                <span>{unit.floor}</span>
                <span>•</span>
                <span>Max {unit.maxCapacity} pax</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
