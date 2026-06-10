/**
 * Booking Form Component
 * Main multi-step booking form
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useBookingStore } from '@/lib/store';
import { validateBookingData, createBookingFromForm } from '@/lib/booking';
import { Card, CardContent, Button } from '@/components/ui';
import { UnitToggle } from './UnitToggle';
import { TourTypeSelector } from './TourTypeSelector';
import { GuestCounter } from './GuestCounter';
import { DatePicker } from './DatePicker';
import { ExtrasSelector } from './ExtrasSelector';
import { GuestInfoForm } from './GuestInfoForm';
import { PriceSummary } from './PriceSummary';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, CreditCard, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const STEPS = [
  { id: 1, title: 'Select Unit & Date' },
  { id: 2, title: 'Guest Details' },
  { id: 3, title: 'Review & Pay' },
];

export function BookingForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<string[]>([]);
  
  const {
    unit,
    tourType,
    date,
    guestCount,
    guest,
    extras,
    agreedToTerms,
    priceBreakdown,
    currentStep,
    isSubmitting,
    error,
    setUnit,
    setTourType,
    setDate,
    setGuestCount,
    setGuest,
    setExtras,
    setAgreedToTerms,
    setCurrentStep,
    setSubmitting,
    setError,
    calculatePrice,
    getFormData,
  } = useBookingStore();

  // Calculate price on mount and when relevant values change
  useEffect(() => {
    calculatePrice();
  }, [unit, tourType, guestCount, extras, calculatePrice]);

  const handleNext = () => {
    setErrors([]);
    
    // Validate current step
    if (currentStep === 1 && !date) {
      setErrors(['Please select a booking date']);
      return;
    }
    
    if (currentStep === 2) {
      if (!guest.fullName || !guest.email || !guest.phone) {
        setErrors(['Please fill in all required contact details']);
        return;
      }
    }
    
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setErrors([]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async () => {
    setErrors([]);
    setSubmitting(true);
    
    try {
      const formData = getFormData();
      const validationErrors = validateBookingData(formData);
      
      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        setSubmitting(false);
        return;
      }

      // Create booking via API
      const response = await fetch('/api/booking/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to create booking');
      }

      // Redirect to GCash checkout
      if (result.data.checkoutUrl) {
        toast.success('Redirecting to GCash...');
        window.location.href = result.data.checkoutUrl;
      } else {
        // Fallback to success page if no checkout URL
        router.push(`/booking/success?ref=${result.data.booking.referenceId}`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between max-w-md mx-auto">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors',
                    currentStep >= step.id
                      ? 'bg-emerald text-cream'
                      : 'bg-emerald-100 text-emerald-400'
                  )}
                >
                  {step.id}
                </div>
                <span className="text-xs text-emerald-600 mt-2 hidden sm:block">
                  {step.title}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={cn(
                    'w-16 sm:w-24 h-1 mx-2',
                    currentStep > step.id ? 'bg-emerald' : 'bg-emerald-100'
                  )}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <Card variant="elevated">
            <CardContent>
              {/* Step 1: Unit & Date */}
              {currentStep === 1 && (
                <div className="space-y-8 animate-fade-in">
                  <UnitToggle value={unit} onChange={setUnit} />
                  <TourTypeSelector unit={unit} value={tourType} onChange={setTourType} />
                  <GuestCounter unit={unit} value={guestCount} onChange={setGuestCount} />
                  <DatePicker unit={unit} value={date} onChange={setDate} />
                  <ExtrasSelector value={extras} onChange={setExtras} />
                </div>
              )}

              {/* Step 2: Guest Details */}
              {currentStep === 2 && (
                <div className="animate-fade-in">
                  <GuestInfoForm value={guest} onChange={setGuest} />
                </div>
              )}

              {/* Step 3: Review & Pay */}
              {currentStep === 3 && (
                <div className="space-y-6 animate-fade-in">
                  <h3 className="font-display font-semibold text-xl text-emerald">
                    Review Your Booking
                  </h3>
                  
                  {/* Booking Summary */}
                  <div className="bg-cream-50 rounded-xl p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-emerald-500">Unit</p>
                        <p className="font-medium text-emerald">{unit === 'AQUA' ? 'The Aqua Pavilion' : 'The Skyview Cabin'}</p>
                      </div>
                      <div>
                        <p className="text-emerald-500">Tour Type</p>
                        <p className="font-medium text-emerald">{tourType === 'DAY' ? 'Day Tour' : tourType === 'NIGHT' ? 'Night Tour' : 'Overnight'}</p>
                      </div>
                      <div>
                        <p className="text-emerald-500">Date</p>
                        <p className="font-medium text-emerald">{date?.toLocaleDateString('en-PH', { dateStyle: 'long' })}</p>
                      </div>
                      <div>
                        <p className="text-emerald-500">Guests</p>
                        <p className="font-medium text-emerald">{guestCount} pax</p>
                      </div>
                    </div>
                    
                    <div className="pt-3 border-t border-emerald-100">
                      <p className="text-emerald-500">Guest Name</p>
                      <p className="font-medium text-emerald">{guest.fullName}</p>
                      <p className="text-sm text-emerald-600">{guest.email} | {guest.phone}</p>
                    </div>
                  </div>

                  {/* Terms & Conditions */}
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      className="mt-1 w-5 h-5 rounded border-emerald-300 text-emerald focus:ring-emerald-500"
                    />
                    <span className="text-sm text-emerald-600">
                      I agree to the{' '}
                      <a href="/terms" className="text-gold hover:underline">Terms & Conditions</a>
                      {' '}and{' '}
                      <a href="/policies" className="text-gold hover:underline">House Rules</a>
                      . I understand that the security deposit is refundable upon checkout.
                    </span>
                  </label>
                </div>
              )}

              {/* Errors */}
              {errors.length > 0 && (
                <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2 text-red-700 mb-2">
                    <AlertCircle className="w-5 h-5" />
                    <span className="font-medium">Please fix the following:</span>
                  </div>
                  <ul className="list-disc list-inside text-sm text-red-600 space-y-1">
                    {errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between mt-8 pt-6 border-t border-emerald-100">
                <Button
                  variant="ghost"
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  className={currentStep === 1 ? 'invisible' : ''}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Back
                </Button>

                {currentStep < 3 ? (
                  <Button onClick={handleNext}>
                    Continue
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                ) : (
                  <Button
                    variant="gcash"
                    size="lg"
                    onClick={handleSubmit}
                    isLoading={isSubmitting}
                    disabled={!agreedToTerms}
                  >
                    <CreditCard className="w-5 h-5 mr-2" />
                    Pay with GCash
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Price Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-4">
            <PriceSummary breakdown={priceBreakdown} />
          </div>
        </div>
      </div>
    </div>
  );
}
