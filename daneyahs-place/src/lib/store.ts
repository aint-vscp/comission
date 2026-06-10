/**
 * Booking Store (Zustand)
 * Client-side state management for the booking flow
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  UnitType,
  TourType,
  BookingFormData,
  BookingExtras,
  GuestInfo,
  BookingLineItem,
} from '@/types';
import { calculatePriceBreakdown, PriceBreakdown } from '@/lib/booking';
import { UNITS, getAvailableTourTypes } from '@/lib/constants';

interface BookingState {
  // Form Data
  unit: UnitType;
  tourType: TourType;
  date: Date | null;
  guestCount: number;
  guest: GuestInfo;
  extras: BookingExtras;
  agreedToTerms: boolean;

  // Calculated Values
  priceBreakdown: PriceBreakdown | null;

  // UI State
  currentStep: number;
  isSubmitting: boolean;
  error: string | null;

  // Actions
  setUnit: (unit: UnitType) => void;
  setTourType: (tourType: TourType) => void;
  setDate: (date: Date | null) => void;
  setGuestCount: (count: number) => void;
  setGuest: (guest: Partial<GuestInfo>) => void;
  setExtras: (extras: Partial<BookingExtras>) => void;
  setAgreedToTerms: (agreed: boolean) => void;
  setCurrentStep: (step: number) => void;
  setSubmitting: (submitting: boolean) => void;
  setError: (error: string | null) => void;
  calculatePrice: () => void;
  getFormData: () => BookingFormData;
  reset: () => void;
}

const initialExtras: BookingExtras = {
  extraAdults: 0,
  extraKids: 0,
  pets: 0,
  beerCases: 0,
  hardLiquorBottles: 0,
};

const initialGuest: GuestInfo = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
};

const initialState = {
  unit: 'AQUA' as UnitType,
  tourType: 'OVERNIGHT' as TourType,
  date: null,
  guestCount: 10,
  guest: initialGuest,
  extras: initialExtras,
  agreedToTerms: false,
  priceBreakdown: null,
  currentStep: 1,
  isSubmitting: false,
  error: null,
};

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setUnit: (unit) => {
        const availableTours = getAvailableTourTypes(unit);
        const currentTour = get().tourType;
        const newTourType = availableTours.includes(currentTour) 
          ? currentTour 
          : availableTours[0];
        
        // Adjust guest count if exceeds new unit's max
        const maxCapacity = UNITS[unit].maxCapacity;
        const currentGuests = get().guestCount;
        const newGuestCount = Math.min(currentGuests, maxCapacity);

        set({ 
          unit, 
          tourType: newTourType,
          guestCount: newGuestCount,
        });
        get().calculatePrice();
      },

      setTourType: (tourType) => {
        set({ tourType });
        get().calculatePrice();
      },

      setDate: (date) => {
        set({ date });
      },

      setGuestCount: (guestCount) => {
        const maxCapacity = UNITS[get().unit].maxCapacity;
        const clampedCount = Math.max(1, Math.min(guestCount, maxCapacity));
        set({ guestCount: clampedCount });
        get().calculatePrice();
      },

      setGuest: (guest) => {
        set((state) => ({
          guest: { ...state.guest, ...guest },
        }));
      },

      setExtras: (extras) => {
        set((state) => ({
          extras: { ...state.extras, ...extras },
        }));
        get().calculatePrice();
      },

      setAgreedToTerms: (agreedToTerms) => {
        set({ agreedToTerms });
      },

      setCurrentStep: (currentStep) => {
        set({ currentStep });
      },

      setSubmitting: (isSubmitting) => {
        set({ isSubmitting });
      },

      setError: (error) => {
        set({ error });
      },

      calculatePrice: () => {
        const state = get();
        try {
          const breakdown = calculatePriceBreakdown(
            state.unit,
            state.tourType,
            state.guestCount,
            state.extras
          );
          set({ priceBreakdown: breakdown, error: null });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to calculate price',
            priceBreakdown: null,
          });
        }
      },

      getFormData: (): BookingFormData => {
        const state = get();
        return {
          unit: state.unit,
          tourType: state.tourType,
          date: state.date || new Date(),
          guestCount: state.guestCount,
          guest: state.guest,
          extras: state.extras,
          agreedToTerms: state.agreedToTerms,
        };
      },

      reset: () => {
        set(initialState);
      },
    }),
    {
      name: 'daneyahs-booking',
      partialize: (state) => ({
        unit: state.unit,
        tourType: state.tourType,
        guestCount: state.guestCount,
        guest: state.guest,
        extras: state.extras,
      }),
    }
  )
);
