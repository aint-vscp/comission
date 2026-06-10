/**
 * Date Picker Component
 * Calendar for selecting booking date with availability
 */

'use client';

import { useState, useEffect } from 'react';
import { DayPicker, DayClickEventHandler } from 'react-day-picker';
import { format, isBefore, startOfDay, addMonths } from 'date-fns';
import { UnitType, DateAvailability } from '@/types';
import { cn } from '@/lib/utils';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import 'react-day-picker/dist/style.css';

interface DatePickerProps {
  unit: UnitType;
  value: Date | null;
  onChange: (date: Date | null) => void;
  unavailableDates?: DateAvailability[];
}

export function DatePicker({ unit, value, onChange, unavailableDates = [] }: DatePickerProps) {
  const [month, setMonth] = useState(new Date());
  const today = startOfDay(new Date());
  const maxDate = addMonths(today, 6); // Allow booking up to 6 months ahead

  // Get dates that are unavailable or locked
  const disabledDates = unavailableDates
    .filter(d => !d.isAvailable || d.isLocked)
    .map(d => new Date(d.date));

  const handleDayClick: DayClickEventHandler = (day, modifiers) => {
    if (modifiers.disabled) return;
    onChange(day);
  };

  // Custom styles for the calendar
  const classNames = {
    root: 'rdp-custom',
    months: 'flex flex-col sm:flex-row gap-4',
    month: 'space-y-4',
    caption: 'flex justify-center pt-1 relative items-center',
    caption_label: 'text-lg font-display font-semibold text-emerald',
    nav: 'flex items-center gap-1',
    nav_button: cn(
      'h-8 w-8 bg-transparent p-0 opacity-70 hover:opacity-100',
      'flex items-center justify-center rounded-full',
      'text-emerald hover:bg-emerald-50 transition-colors'
    ),
    nav_button_previous: 'absolute left-1',
    nav_button_next: 'absolute right-1',
    table: 'w-full border-collapse space-y-1',
    head_row: 'flex',
    head_cell: 'text-emerald-500 rounded-md w-10 font-medium text-sm',
    row: 'flex w-full mt-2',
    cell: cn(
      'relative p-0 text-center text-sm',
      'first:[&:has([aria-selected])]:rounded-l-md',
      'last:[&:has([aria-selected])]:rounded-r-md',
      'focus-within:relative focus-within:z-20'
    ),
    day: cn(
      'h-10 w-10 p-0 font-normal',
      'flex items-center justify-center rounded-full',
      'hover:bg-emerald-50 transition-colors',
      'aria-selected:opacity-100'
    ),
    day_selected: 'bg-emerald text-cream hover:bg-emerald-600 hover:text-cream focus:bg-emerald',
    day_today: 'bg-gold/20 text-gold-700 font-semibold',
    day_outside: 'text-emerald-300 opacity-50',
    day_disabled: 'text-emerald-300 opacity-50 hover:bg-transparent cursor-not-allowed line-through',
    day_hidden: 'invisible',
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-emerald-700 mb-3">
        Select Date
      </label>
      
      <div className="bg-white rounded-xl border border-emerald-100 p-4 inline-block">
        <DayPicker
          mode="single"
          selected={value || undefined}
          onDayClick={handleDayClick}
          month={month}
          onMonthChange={setMonth}
          disabled={[
            { before: today },
            { after: maxDate },
            ...disabledDates,
          ]}
          classNames={classNames}
          components={{
            IconLeft: () => <ChevronLeft className="h-5 w-5" />,
            IconRight: () => <ChevronRight className="h-5 w-5" />,
          }}
        />
      </div>
      
      {value && (
        <div className="mt-3 flex items-center gap-2 text-sm text-emerald-600">
          <Calendar className="w-4 h-4" />
          <span>Selected: {format(value, 'EEEE, MMMM d, yyyy')}</span>
        </div>
      )}
      
      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-emerald-500">
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full bg-gold/20 border border-gold/40" />
          <span>Today</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full bg-emerald" />
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full bg-gray-200 line-through text-[10px] flex items-center justify-center text-gray-400">15</span>
          <span>Unavailable</span>
        </div>
      </div>
    </div>
  );
}
