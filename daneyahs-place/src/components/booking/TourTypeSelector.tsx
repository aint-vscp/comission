/**
 * Tour Type Selector Component
 * Select between Day, Night, and Overnight tours
 */

'use client';

import { UnitType, TourType } from '@/types';
import { PRICING, getAvailableTourTypes, TOUR_TYPE_LABELS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Sun, Moon, Bed } from 'lucide-react';

interface TourTypeSelectorProps {
  unit: UnitType;
  value: TourType;
  onChange: (tourType: TourType) => void;
}

const tourIcons: Record<TourType, typeof Sun> = {
  DAY: Sun,
  NIGHT: Moon,
  OVERNIGHT: Bed,
};

export function TourTypeSelector({ unit, value, onChange }: TourTypeSelectorProps) {
  const availableTours = getAvailableTourTypes(unit);
  const tourTimes = PRICING[unit].tourTimes;

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-emerald-700 mb-3">
        Tour Type
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {(['DAY', 'NIGHT', 'OVERNIGHT'] as TourType[]).map((tourType) => {
          const isAvailable = availableTours.includes(tourType);
          const isSelected = value === tourType;
          const Icon = tourIcons[tourType];
          const times = tourTimes[tourType];

          return (
            <button
              key={tourType}
              type="button"
              onClick={() => isAvailable && onChange(tourType)}
              disabled={!isAvailable}
              className={cn(
                'p-4 rounded-xl border-2 transition-all duration-200',
                'flex flex-col items-center text-center',
                isAvailable ? 'cursor-pointer' : 'cursor-not-allowed opacity-50',
                isSelected
                  ? 'border-gold bg-gold/5'
                  : isAvailable
                    ? 'border-emerald-100 hover:border-emerald-200 bg-white'
                    : 'border-gray-200 bg-gray-50'
              )}
            >
              <Icon
                className={cn(
                  'w-8 h-8 mb-2',
                  isSelected ? 'text-gold' : 'text-emerald-400'
                )}
              />
              
              <span
                className={cn(
                  'font-semibold',
                  isSelected ? 'text-emerald' : 'text-emerald-700'
                )}
              >
                {TOUR_TYPE_LABELS[tourType]}
              </span>
              
              <span className="text-xs text-emerald-500 mt-1">
                {isAvailable ? times.duration : 'Not Available'}
              </span>
              
              {isAvailable && (
                <span className="text-xs text-emerald-400 mt-0.5">
                  {times.start} - {times.end}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
