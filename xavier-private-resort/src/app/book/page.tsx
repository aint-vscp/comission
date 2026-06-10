'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaCalendarAlt, 
  FaUsers, 
  FaSun, 
  FaMoon, 
  FaBed,
  FaArrowRight,
  FaArrowLeft,
  FaCheck,
  FaClock,
  FaInfoCircle
} from 'react-icons/fa';
import { format, addDays, isBefore, startOfDay } from 'date-fns';
import { TourType, DayType, PRICING_CONFIG, BookingFormData, AVAILABLE_ADDONS } from '@/types';
import { calculateTotalPrice, formatPrice, getDayType, getTourTimeSlot } from '@/lib/pricing';
import { createBooking } from '@/lib/booking';
import toast from 'react-hot-toast';

const tourOptions = [
  { 
    type: TourType.DAY, 
    icon: FaSun, 
    label: 'Day Tour', 
    time: '10AM - 5PM',
    duration: '7 Hours',
    color: 'from-amber-400 to-orange-500'
  },
  { 
    type: TourType.NIGHT, 
    icon: FaMoon, 
    label: 'Night Tour', 
    time: '8PM - 7AM',
    duration: '11 Hours',
    color: 'from-indigo-500 to-purple-600'
  },
  { 
    type: TourType.OVERNIGHT, 
    icon: FaBed, 
    label: 'Overnight', 
    time: '2PM - 12NN',
    duration: '22 Hours',
    color: 'from-[#D4AF37] to-[#B8962E]'
  },
];

function BookingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTour, setSelectedTour] = useState<TourType | null>(null);
  const [paxCount, setPaxCount] = useState(2);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    specialRequests: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get tour type from URL if provided
  useEffect(() => {
    const tourParam = searchParams.get('tour');
    if (tourParam && Object.values(TourType).includes(tourParam as TourType)) {
      setSelectedTour(tourParam as TourType);
    }
  }, [searchParams]);

  // Generate available dates (next 60 days, excluding today)
  const availableDates = Array.from({ length: 60 }, (_, i) => {
    const date = addDays(new Date(), i + 1);
    return format(date, 'yyyy-MM-dd');
  });

  // Calculate pricing
  const pricing = selectedDate && selectedTour 
    ? calculateTotalPrice(selectedTour, paxCount, new Date(selectedDate), selectedAddOns)
    : null;

  const dayType = selectedDate ? getDayType(new Date(selectedDate)) : null;

  const handleAddOnToggle = (addOnId: string) => {
    setSelectedAddOns(prev => 
      prev.includes(addOnId) 
        ? prev.filter(id => id !== addOnId)
        : [...prev, addOnId]
    );
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return selectedDate && selectedTour;
      case 2:
        return paxCount >= 1 && paxCount <= 20;
      case 3:
        return formData.customerName && formData.customerEmail && formData.customerPhone;
      default:
        return false;
    }
  };

  const handleSubmit = async () => {
    if (!selectedDate || !selectedTour || !pricing) return;

    setIsSubmitting(true);
    
    try {
      const bookingData: BookingFormData = {
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone,
        tourType: selectedTour,
        selectedDate: selectedDate,
        paxCount: paxCount,
        specialRequests: formData.specialRequests,
        addOns: selectedAddOns,
      };

      const booking = await createBooking(bookingData);
      
      toast.success('Booking created! Redirecting to payment...');
      router.push(`/book/payment?id=${booking.id}`);
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create booking');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 bg-[#FAF6EC]">
      <div className="max-w-4xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-[#2F4F4F] mb-4">
            Book Your Stay
          </h1>
          <p className="text-[#6B7280] text-lg">
            Reserve your private resort experience in just a few steps
          </p>
        </motion.div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-12">
          <div className="flex items-center gap-4">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                  step >= s 
                    ? 'bg-[#D4AF37] text-white' 
                    : 'bg-white text-[#6B7280] border-2 border-[#E8DDB8]'
                }`}>
                  {step > s ? <FaCheck /> : s}
                </div>
                {s < 4 && (
                  <div className={`w-16 h-1 mx-2 rounded ${
                    step > s ? 'bg-[#D4AF37]' : 'bg-[#E8DDB8]'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          {/* Step 1: Select Date & Tour */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="bg-white rounded-3xl p-8 shadow-lg">
                <h2 className="text-2xl font-semibold text-[#2F4F4F] mb-6 flex items-center gap-3">
                  <FaCalendarAlt className="text-[#D4AF37]" />
                  Select Date & Package
                </h2>

                {/* Date Selection */}
                <div className="mb-8">
                  <label className="block text-sm font-medium text-[#2F4F4F] mb-3">
                    Choose your date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={format(addDays(new Date(), 1), 'yyyy-MM-dd')}
                    max={format(addDays(new Date(), 60), 'yyyy-MM-dd')}
                    className="input-luxury"
                  />
                  {selectedDate && dayType && (
                    <p className="mt-2 text-sm">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full ${
                        dayType === DayType.WEEKEND 
                          ? 'bg-[#FEF3C7] text-[#92400E]' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {dayType === DayType.WEEKEND ? '⚡ Weekend Rate' : '✓ Weekday Rate'}
                      </span>
                    </p>
                  )}
                </div>

                {/* Tour Type Selection */}
                <div>
                  <label className="block text-sm font-medium text-[#2F4F4F] mb-3">
                    Select Tour Package
                  </label>
                  <div className="grid md:grid-cols-3 gap-4">
                    {tourOptions.map((tour) => {
                      const Icon = tour.icon;
                      const isSelected = selectedTour === tour.type;
                      
                      return (
                        <button
                          key={tour.type}
                          onClick={() => setSelectedTour(tour.type)}
                          className={`relative p-6 rounded-2xl border-2 transition-all text-left ${
                            isSelected 
                              ? 'border-[#D4AF37] bg-[#FAF6EC]' 
                              : 'border-[#E8DDB8] hover:border-[#D4AF37]/50'
                          }`}
                        >
                          {isSelected && (
                            <div className="absolute top-3 right-3 w-6 h-6 bg-[#D4AF37] rounded-full flex items-center justify-center">
                              <FaCheck className="text-white text-xs" />
                            </div>
                          )}
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${tour.color} flex items-center justify-center mb-4`}>
                            <Icon className="text-white text-xl" />
                          </div>
                          <h3 className="font-semibold text-[#2F4F4F] mb-1">{tour.label}</h3>
                          <p className="text-sm text-[#6B7280] flex items-center gap-1">
                            <FaClock className="text-[#D4AF37]" />
                            {tour.time}
                          </p>
                          <p className="text-xs text-[#6B7280] mt-1">{tour.duration}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 2: Guests & Add-ons */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="bg-white rounded-3xl p-8 shadow-lg">
                <h2 className="text-2xl font-semibold text-[#2F4F4F] mb-6 flex items-center gap-3">
                  <FaUsers className="text-[#D4AF37]" />
                  Number of Guests
                </h2>

                <div className="flex items-center justify-center gap-6 mb-6">
                  <button
                    onClick={() => setPaxCount(Math.max(1, paxCount - 1))}
                    className="w-12 h-12 rounded-full bg-[#F4EBD0] text-[#2F4F4F] font-bold text-xl hover:bg-[#E8DDB8] transition-colors"
                  >
                    -
                  </button>
                  <div className="text-center">
                    <span className="text-5xl font-bold text-[#D4AF37]">{paxCount}</span>
                    <p className="text-[#6B7280] text-sm mt-1">Guests</p>
                  </div>
                  <button
                    onClick={() => setPaxCount(Math.min(20, paxCount + 1))}
                    className="w-12 h-12 rounded-full bg-[#F4EBD0] text-[#2F4F4F] font-bold text-xl hover:bg-[#E8DDB8] transition-colors"
                  >
                    +
                  </button>
                </div>

                {paxCount > 15 && (
                  <div className="bg-[#FEF3C7] rounded-xl p-4 mb-6">
                    <p className="text-sm text-[#92400E] flex items-center gap-2">
                      <FaInfoCircle />
                      Excess guest fee of {formatPrice(300)} per head will apply for guests beyond 15.
                    </p>
                  </div>
                )}

                {/* Add-ons */}
                <div className="border-t border-[#E8DDB8] pt-6 mt-6">
                  <h3 className="font-semibold text-[#2F4F4F] mb-4">Optional Add-ons</h3>
                  <div className="space-y-3">
                    {AVAILABLE_ADDONS.map((addOn) => (
                      <label
                        key={addOn.id}
                        className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedAddOns.includes(addOn.id)
                            ? 'border-[#D4AF37] bg-[#FAF6EC]'
                            : 'border-[#E8DDB8] hover:border-[#D4AF37]/50'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <input
                            type="checkbox"
                            checked={selectedAddOns.includes(addOn.id)}
                            onChange={() => handleAddOnToggle(addOn.id)}
                            className="w-5 h-5 rounded border-[#D4AF37] text-[#D4AF37] focus:ring-[#D4AF37]"
                          />
                          <div>
                            <h4 className="font-medium text-[#2F4F4F]">{addOn.name}</h4>
                            <p className="text-sm text-[#6B7280]">{addOn.description}</p>
                          </div>
                        </div>
                        <span className="font-semibold text-[#D4AF37]">
                          +{formatPrice(addOn.price)}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3: Contact Details */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="bg-white rounded-3xl p-8 shadow-lg">
                <h2 className="text-2xl font-semibold text-[#2F4F4F] mb-6">
                  Contact Information
                </h2>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-[#2F4F4F] mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleInputChange}
                      placeholder="Juan Dela Cruz"
                      className="input-luxury"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#2F4F4F] mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="customerEmail"
                      value={formData.customerEmail}
                      onChange={handleInputChange}
                      placeholder="juan@email.com"
                      className="input-luxury"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#2F4F4F] mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="customerPhone"
                      value={formData.customerPhone}
                      onChange={handleInputChange}
                      placeholder="09XX XXX XXXX"
                      className="input-luxury"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#2F4F4F] mb-2">
                      Special Requests (Optional)
                    </label>
                    <textarea
                      name="specialRequests"
                      value={formData.specialRequests}
                      onChange={handleInputChange}
                      placeholder="Any special requests or notes..."
                      rows={3}
                      className="input-luxury resize-none"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 4: Review & Confirm */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="bg-white rounded-3xl p-8 shadow-lg">
                <h2 className="text-2xl font-semibold text-[#2F4F4F] mb-6">
                  Review Your Booking
                </h2>

                <div className="space-y-6">
                  {/* Booking Summary */}
                  <div className="bg-[#FAF6EC] rounded-2xl p-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm text-[#6B7280]">Date</p>
                        <p className="font-semibold text-[#2F4F4F]">
                          {selectedDate && format(new Date(selectedDate), 'EEEE, MMMM d, yyyy')}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-[#6B7280]">Package</p>
                        <p className="font-semibold text-[#2F4F4F]">
                          {selectedTour} Tour ({getTourTimeSlot(selectedTour!)})
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-[#6B7280]">Guests</p>
                        <p className="font-semibold text-[#2F4F4F]">{paxCount} pax</p>
                      </div>
                      <div>
                        <p className="text-sm text-[#6B7280]">Contact</p>
                        <p className="font-semibold text-[#2F4F4F]">{formData.customerName}</p>
                        <p className="text-sm text-[#6B7280]">{formData.customerEmail}</p>
                      </div>
                    </div>
                  </div>

                  {/* Price Breakdown */}
                  {pricing && (
                    <div className="border-t border-[#E8DDB8] pt-6">
                      <h3 className="font-semibold text-[#2F4F4F] mb-4">Price Breakdown</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-[#6B7280]">Base Price ({dayType})</span>
                          <span className="font-medium">{formatPrice(pricing.basePrice)}</span>
                        </div>
                        {pricing.excessPaxFee > 0 && (
                          <div className="flex justify-between">
                            <span className="text-[#6B7280]">Excess Guest Fee</span>
                            <span className="font-medium">{formatPrice(pricing.excessPaxFee)}</span>
                          </div>
                        )}
                        {pricing.addOnsTotal > 0 && (
                          <div className="flex justify-between">
                            <span className="text-[#6B7280]">Add-ons</span>
                            <span className="font-medium">{formatPrice(pricing.addOnsTotal)}</span>
                          </div>
                        )}
                        <div className="flex justify-between border-t border-[#E8DDB8] pt-3">
                          <span className="font-medium text-[#2F4F4F]">Subtotal</span>
                          <span className="font-semibold">{formatPrice(pricing.subtotal)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[#6B7280]">Security Deposit (Refundable)</span>
                          <span className="font-medium">{formatPrice(pricing.securityDeposit)}</span>
                        </div>
                        <div className="flex justify-between bg-[#D4AF37] text-white p-4 rounded-xl mt-4">
                          <span className="font-semibold text-lg">Total Due</span>
                          <span className="font-bold text-2xl">{formatPrice(pricing.total)}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <button
            onClick={() => setStep(step - 1)}
            disabled={step === 1}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
              step === 1
                ? 'opacity-50 cursor-not-allowed text-[#6B7280]'
                : 'text-[#2F4F4F] hover:bg-white'
            }`}
          >
            <FaArrowLeft />
            Back
          </button>

          {step < 4 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
              className={`flex items-center gap-2 px-8 py-3 rounded-xl font-semibold transition-all ${
                canProceed()
                  ? 'btn-gold'
                  : 'bg-[#E8DDB8] text-[#6B7280] cursor-not-allowed'
              }`}
            >
              Continue
              <FaArrowRight />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="btn-gold flex items-center gap-2 px-8 py-3"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Proceed to Payment
                  <FaArrowRight />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-32 pb-20 bg-[#FAF6EC] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <BookingContent />
    </Suspense>
  );
}
