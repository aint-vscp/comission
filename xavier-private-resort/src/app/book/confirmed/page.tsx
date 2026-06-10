'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  FaCheckCircle, 
  FaCalendarAlt, 
  FaMapMarkerAlt,
  FaDownload,
  FaEnvelope,
  FaPrint,
} from 'react-icons/fa';
import { format } from 'date-fns';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { Booking, BookingStatus, RESORT_INFO, RESORT_RULES } from '@/types';
import { formatPrice, getTourTimeSlot } from '@/lib/pricing';
import Link from 'next/link';
import Confetti from 'react-confetti';

function ConfirmedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get('id');

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const fetchBooking = async () => {
      if (!bookingId) {
        router.push('/book');
        return;
      }

      try {
        const bookingRef = doc(db, 'bookings', bookingId);
        const bookingSnap = await getDoc(bookingRef);

        if (bookingSnap.exists()) {
          const data = bookingSnap.data() as Booking;
          if (data.status !== BookingStatus.CONFIRMED) {
            router.push('/book');
            return;
          }
          setBooking(data);
        } else {
          router.push('/book');
        }
      } catch (error) {
        console.error('Error fetching booking:', error);
        router.push('/book');
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId, router]);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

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

  return (
    <div className="min-h-screen pt-32 pb-20 bg-[#FAF6EC]">
      {showConfetti && <Confetti recycle={false} numberOfPieces={300} />}
      
      <div className="max-w-3xl mx-auto px-6">
        {/* Success Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-12"
        >
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FaCheckCircle className="text-5xl text-green-500" />
          </div>
          <h1 className="text-4xl font-bold text-[#2F4F4F] mb-4">
            Booking Confirmed!
          </h1>
          <p className="text-[#6B7280] text-lg">
            Your reservation has been confirmed. We can&apos;t wait to host you!
          </p>
        </motion.div>

        {/* Booking Details Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-3xl shadow-xl overflow-hidden mb-8"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#2F4F4F] to-[#4A6B6B] p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/80 text-sm">Booking Reference</p>
                <p className="text-2xl font-bold font-mono">{booking.id}</p>
              </div>
              <div className="text-right">
                <p className="text-white/80 text-sm">Status</p>
                <span className="inline-flex items-center gap-2 bg-green-500 px-4 py-1 rounded-full text-sm font-medium">
                  <FaCheckCircle />
                  Confirmed
                </span>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-8">
            {/* Guest Info */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-[#2F4F4F] mb-4">Guest Information</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-[#6B7280]">Name</p>
                  <p className="font-medium text-[#2F4F4F]">{booking.customerName}</p>
                </div>
                <div>
                  <p className="text-sm text-[#6B7280]">Email</p>
                  <p className="font-medium text-[#2F4F4F]">{booking.customerEmail}</p>
                </div>
                <div>
                  <p className="text-sm text-[#6B7280]">Phone</p>
                  <p className="font-medium text-[#2F4F4F]">{booking.customerPhone}</p>
                </div>
                <div>
                  <p className="text-sm text-[#6B7280]">Number of Guests</p>
                  <p className="font-medium text-[#2F4F4F]">{booking.paxCount} pax</p>
                </div>
              </div>
            </div>

            {/* Booking Details */}
            <div className="mb-8 p-6 bg-[#FAF6EC] rounded-2xl">
              <h3 className="text-lg font-semibold text-[#2F4F4F] mb-4">Reservation Details</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#D4AF37] rounded-xl flex items-center justify-center">
                    <FaCalendarAlt className="text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-[#6B7280]">Date & Time</p>
                    <p className="font-semibold text-[#2F4F4F]">
                      {format(new Date(booking.selectedDate), 'EEEE, MMMM d, yyyy')}
                    </p>
                    <p className="text-[#D4AF37]">
                      {booking.tourType} Tour ({getTourTimeSlot(booking.tourType)})
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#D4AF37] rounded-xl flex items-center justify-center">
                    <FaMapMarkerAlt className="text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-[#6B7280]">Location</p>
                    <p className="font-semibold text-[#2F4F4F]">{RESORT_INFO.name}</p>
                    <p className="text-sm text-[#6B7280]">{RESORT_INFO.address}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Summary */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-[#2F4F4F] mb-4">Payment Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Package Price</span>
                  <span className="font-medium">{formatPrice(booking.basePrice)}</span>
                </div>
                {booking.excessPaxFee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#6B7280]">Excess Guest Fee</span>
                    <span className="font-medium">{formatPrice(booking.excessPaxFee)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Security Deposit (Refundable)</span>
                  <span className="font-medium">{formatPrice(booking.securityDeposit)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#E8DDB8]">
                  <span className="font-semibold text-[#2F4F4F]">Total Paid</span>
                  <span className="font-bold text-xl text-[#D4AF37]">
                    {formatPrice(booking.totalPrice + booking.securityDeposit)}
                  </span>
                </div>
                {booking.paymentRef && (
                  <div className="flex justify-between text-sm">
                    <span className="text-[#6B7280]">Payment Reference</span>
                    <span className="font-mono">{booking.paymentRef}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Resort Rules */}
            <div className="bg-[#FEF3C7] rounded-2xl p-6">
              <h3 className="font-semibold text-[#92400E] mb-3">Resort Rules & Reminders</h3>
              <ul className="space-y-2">
                {RESORT_RULES.map((rule, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-[#78350F]">
                    <span className="w-5 h-5 bg-[#D4AF37] rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs">
                      {index + 1}
                    </span>
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Actions */}
          <div className="px-8 pb-8 flex flex-wrap gap-4">
            <a
              href={RESORT_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[200px] btn-gold flex items-center justify-center gap-2"
            >
              <FaMapMarkerAlt />
              Get Directions
            </a>
            <button
              onClick={() => window.print()}
              className="flex-1 min-w-[200px] btn-outline-gold flex items-center justify-center gap-2 border-[#2F4F4F] text-[#2F4F4F] hover:bg-[#2F4F4F] hover:text-white"
            >
              <FaPrint />
              Print Voucher
            </button>
          </div>
        </motion.div>

        {/* Help Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-lg text-center"
        >
          <FaEnvelope className="text-4xl text-[#D4AF37] mx-auto mb-4" />
          <h3 className="font-semibold text-[#2F4F4F] mb-2">Confirmation Email Sent</h3>
          <p className="text-[#6B7280] text-sm mb-4">
            We&apos;ve sent a confirmation email to <strong>{booking.customerEmail}</strong> with 
            all the details of your booking.
          </p>
          <p className="text-sm text-[#6B7280]">
            Questions? Contact us at{' '}
            <a href={`tel:${RESORT_INFO.phone}`} className="text-[#D4AF37] font-medium">
              {RESORT_INFO.phone}
            </a>
          </p>
        </motion.div>

        {/* Back to Home */}
        <div className="text-center mt-8">
          <Link href="/" className="text-[#D4AF37] font-medium hover:underline">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ConfirmedPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-32 pb-20 bg-[#FAF6EC] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <ConfirmedContent />
    </Suspense>
  );
}
