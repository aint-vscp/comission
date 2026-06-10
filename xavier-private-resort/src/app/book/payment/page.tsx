'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  FaClock, 
  FaCopy, 
  FaCheck, 
  FaUpload,
  FaExclamationTriangle,
  FaInfoCircle,
  FaQrcode,
} from 'react-icons/fa';
import { format } from 'date-fns';
import { httpsCallable } from 'firebase/functions';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, functions, storage } from '@/lib/firebase/client';
import { Booking, BookingStatus, RESORT_INFO } from '@/types';
import { formatPrice, getTourTimeSlot } from '@/lib/pricing';
import toast from 'react-hot-toast';
import Confetti from 'react-confetti';

const LOCK_DURATION_SECONDS = 15 * 60; // 15 minutes

function PaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get('id');

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [refNumber, setRefNumber] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(LOCK_DURATION_SECONDS);
  const [copied, setCopied] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [confirmationError, setConfirmationError] = useState<string | null>(null);

  // Fetch booking data and listen for updates
  useEffect(() => {
    if (!bookingId) {
      router.push('/book');
      return;
    }

    const unsubscribe = onSnapshot(
      doc(db, 'bookings', bookingId),
      (doc) => {
        if (doc.exists()) {
          const data = doc.data() as Booking;
          setBooking(data);
          
          // If booking is confirmed, show success
          if (data.status === BookingStatus.CONFIRMED) {
            setShowConfetti(true);
            setTimeout(() => {
              router.push(`/book/confirmed?id=${bookingId}`);
            }, 3000);
          }
          
          // Calculate time left
          if (data.expiresAt) {
            const expiresAt = data.expiresAt instanceof Date 
              ? data.expiresAt 
              : new Date(data.expiresAt);
            const remaining = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
            setTimeLeft(remaining);
          }
        } else {
          toast.error('Booking not found');
          router.push('/book');
        }
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching booking:', error);
        toast.error('Failed to load booking');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [bookingId, router]);

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0 || !booking || booking.status !== BookingStatus.LOCKED_PENDING) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          toast.error('Your booking reservation has expired');
          router.push('/book');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, booking, router]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      toast.success(`${label} copied!`);
      setTimeout(() => setCopied(null), 2000);
    } catch (error) {
      toast.error('Failed to copy');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      setReceiptFile(file);
    }
  };

  const handleSubmit = async () => {
    if (!refNumber.trim()) {
      toast.error('Please enter the reference number');
      return;
    }

    if (refNumber.replace(/\D/g, '').length < 8) {
      toast.error('Reference number must be at least 8 digits');
      return;
    }

    setIsSubmitting(true);
    setConfirmationError(null);

    try {
      let receiptUrl: string | undefined;

      // Upload receipt if provided
      if (receiptFile) {
        const fileRef = ref(storage, `receipts/${bookingId}/${Date.now()}_${receiptFile.name}`);
        await uploadBytes(fileRef, receiptFile);
        receiptUrl = await getDownloadURL(fileRef);
      }

      // Call confirm booking function
      const confirmBooking = httpsCallable(functions, 'confirmBooking');
      const result = await confirmBooking({
        bookingId,
        userProvidedRefNumber: refNumber.trim(),
        receiptUrl,
      });

      const response = result.data as { success: boolean; code: string; message: string };

      if (response.success) {
        setShowConfetti(true);
        toast.success('Payment verified! Booking confirmed.');
      } else {
        setConfirmationError(response.message);
        toast.error(response.message);
      }
    } catch (error) {
      console.error('Confirmation error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to confirm booking';
      setConfirmationError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-32 pb-20 bg-[#FAF6EC] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  const isExpired = booking.status === BookingStatus.EXPIRED;
  const isConfirmed = booking.status === BookingStatus.CONFIRMED;

  return (
    <div className="min-h-screen pt-32 pb-20 bg-[#FAF6EC]">
      {showConfetti && <Confetti recycle={false} numberOfPieces={500} />}
      
      <div className="max-w-4xl mx-auto px-6">
        {/* Timer Warning */}
        {!isExpired && !isConfirmed && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-8 p-4 rounded-2xl flex items-center justify-between ${
              timeLeft < 300 
                ? 'bg-red-100 border border-red-300' 
                : 'bg-[#FEF3C7] border border-[#D4AF37]'
            }`}
          >
            <div className="flex items-center gap-3">
              <FaClock className={timeLeft < 300 ? 'text-red-500' : 'text-[#D4AF37]'} />
              <span className={timeLeft < 300 ? 'text-red-700' : 'text-[#92400E]'}>
                Complete payment within:
              </span>
            </div>
            <span className={`text-2xl font-bold ${timeLeft < 300 ? 'text-red-600' : 'text-[#D4AF37]'}`}>
              {formatTime(timeLeft)}
            </span>
          </motion.div>
        )}

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Payment Instructions */}
          <div className="lg:col-span-3 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl p-8 shadow-lg"
            >
              <h1 className="text-2xl font-bold text-[#2F4F4F] mb-6">
                Complete Your Payment
              </h1>

              {/* Important Notice */}
              <div className="bg-[#FEF3C7] rounded-xl p-4 mb-6">
                <div className="flex items-start gap-3">
                  <FaInfoCircle className="text-[#D4AF37] mt-1 flex-shrink-0" />
                  <div className="text-sm text-[#92400E]">
                    <p className="font-medium mb-1">Zero Trust Payment Verification</p>
                    <p>
                      We verify payments directly from bank SMS confirmations. 
                      After sending payment, enter the Reference Number below. 
                      Our system will automatically verify your payment within 1-2 minutes.
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Options */}
              <div className="space-y-6">
                {/* GCash */}
                <div className="border-2 border-[#007DFE] rounded-2xl p-6 bg-blue-50/30">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-[#007DFE] rounded-xl flex items-center justify-center">
                      <FaQrcode className="text-white" />
                    </div>
                    <h3 className="text-lg font-semibold text-[#007DFE]">GCash</h3>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                      <div>
                        <p className="text-xs text-[#6B7280]">GCash Number</p>
                        <p className="font-mono font-semibold text-[#2F4F4F]">{RESORT_INFO.gcashNumber}</p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(RESORT_INFO.gcashNumber.replace(/\s/g, ''), 'GCash Number')}
                        className="p-2 hover:bg-[#F4EBD0] rounded-lg transition-colors"
                      >
                        {copied === 'GCash Number' ? <FaCheck className="text-green-500" /> : <FaCopy className="text-[#6B7280]" />}
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                      <div>
                        <p className="text-xs text-[#6B7280]">Account Name</p>
                        <p className="font-semibold text-[#2F4F4F]">{RESORT_INFO.gcashName}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* BDO */}
                <div className="border-2 border-[#0033A0] rounded-2xl p-6 bg-blue-50/30">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-[#0033A0] rounded-xl flex items-center justify-center text-white font-bold text-sm">
                      BDO
                    </div>
                    <h3 className="text-lg font-semibold text-[#0033A0]">BDO Bank Transfer</h3>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                      <div>
                        <p className="text-xs text-[#6B7280]">Account Number</p>
                        <p className="font-mono font-semibold text-[#2F4F4F]">{RESORT_INFO.bdoAccount}</p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(RESORT_INFO.bdoAccount.replace(/\s/g, ''), 'BDO Account')}
                        className="p-2 hover:bg-[#F4EBD0] rounded-lg transition-colors"
                      >
                        {copied === 'BDO Account' ? <FaCheck className="text-green-500" /> : <FaCopy className="text-[#6B7280]" />}
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                      <div>
                        <p className="text-xs text-[#6B7280]">Account Name</p>
                        <p className="font-semibold text-[#2F4F4F]">{RESORT_INFO.bdoName}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reference Number Input */}
              <div className="mt-8 pt-6 border-t border-[#E8DDB8]">
                <h3 className="font-semibold text-[#2F4F4F] mb-4">
                  Enter Payment Reference Number
                </h3>
                <input
                  type="text"
                  value={refNumber}
                  onChange={(e) => setRefNumber(e.target.value)}
                  placeholder="Enter 8-13 digit reference number"
                  className="input-luxury mb-4 font-mono text-center text-lg tracking-wider"
                  maxLength={20}
                />
                <p className="text-sm text-[#6B7280] mb-6">
                  You can find this in your GCash/Bank confirmation SMS or receipt.
                </p>

                {/* Receipt Upload (Optional) */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-[#2F4F4F] mb-2">
                    Upload Receipt Screenshot (Optional)
                  </label>
                  <div className="border-2 border-dashed border-[#E8DDB8] rounded-xl p-6 text-center hover:border-[#D4AF37] transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                      id="receipt-upload"
                    />
                    <label htmlFor="receipt-upload" className="cursor-pointer">
                      <FaUpload className="mx-auto text-3xl text-[#D4AF37] mb-2" />
                      {receiptFile ? (
                        <p className="text-[#2F4F4F] font-medium">{receiptFile.name}</p>
                      ) : (
                        <p className="text-[#6B7280]">Click to upload screenshot</p>
                      )}
                    </label>
                  </div>
                </div>

                {/* Error Message */}
                {confirmationError && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                    <div className="flex items-start gap-3">
                      <FaExclamationTriangle className="text-red-500 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-red-700 font-medium">{confirmationError}</p>
                        <p className="text-red-600 text-sm mt-1">
                          Please check your reference number and try again in a minute.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || !refNumber.trim() || isExpired || isConfirmed}
                  className={`w-full py-4 rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-2 ${
                    isSubmitting || !refNumber.trim() || isExpired || isConfirmed
                      ? 'bg-[#E8DDB8] text-[#6B7280] cursor-not-allowed'
                      : 'btn-gold'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Verifying Payment...
                    </>
                  ) : isConfirmed ? (
                    <>
                      <FaCheck />
                      Payment Confirmed!
                    </>
                  ) : (
                    'Confirm Payment'
                  )}
                </button>
              </div>
            </motion.div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-3xl p-6 shadow-lg sticky top-32"
            >
              <h2 className="text-lg font-semibold text-[#2F4F4F] mb-4">Booking Summary</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Booking ID</span>
                  <span className="font-mono font-medium text-[#2F4F4F]">{booking.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Date</span>
                  <span className="font-medium text-[#2F4F4F]">
                    {format(new Date(booking.selectedDate), 'MMM d, yyyy')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Package</span>
                  <span className="font-medium text-[#2F4F4F]">{booking.tourType} Tour</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Time</span>
                  <span className="font-medium text-[#2F4F4F]">
                    {getTourTimeSlot(booking.tourType)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Guests</span>
                  <span className="font-medium text-[#2F4F4F]">{booking.paxCount} pax</span>
                </div>

                <div className="border-t border-[#E8DDB8] pt-4 mt-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-[#6B7280]">Subtotal</span>
                    <span className="font-medium">{formatPrice(booking.totalPrice)}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-[#6B7280]">Security Deposit</span>
                    <span className="font-medium">{formatPrice(booking.securityDeposit)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-[#2F4F4F] pt-2 border-t border-[#E8DDB8]">
                    <span>Total Due</span>
                    <span className="text-[#D4AF37]">
                      {formatPrice(booking.totalPrice + booking.securityDeposit)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Badge */}
              <div className={`mt-6 p-3 rounded-xl text-center ${
                isConfirmed 
                  ? 'bg-green-100 text-green-800' 
                  : isExpired 
                    ? 'bg-red-100 text-red-800'
                    : 'bg-[#FEF3C7] text-[#92400E]'
              }`}>
                <p className="font-medium">
                  {isConfirmed 
                    ? '✅ Booking Confirmed' 
                    : isExpired 
                      ? '❌ Reservation Expired'
                      : '⏳ Awaiting Payment'}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-32 pb-20 bg-[#FAF6EC] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <PaymentContent />
    </Suspense>
  );
}
