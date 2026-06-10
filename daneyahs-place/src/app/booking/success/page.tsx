/**
 * Booking Success Page
 * Displayed after successful GCash payment
 */

import Link from 'next/link';
import { Header, Footer } from '@/components/layout';
import { Button } from '@/components/ui';
import { CheckCircle, Download, Home, Calendar } from 'lucide-react';

interface SuccessPageProps {
  searchParams: Promise<{ ref?: string }>;
}

export const metadata = {
  title: "Booking Confirmed | Daneyah's Place",
  description: 'Your booking has been confirmed. Thank you for choosing Daneyah\'s Place!',
};

export default async function BookingSuccessPage({ searchParams }: SuccessPageProps) {
  const { ref: referenceId } = await searchParams;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-cream flex items-center justify-center py-12">
        <div className="max-w-lg mx-auto px-4 text-center">
          {/* Success Icon */}
          <div className="mb-8">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-fade-in">
              <CheckCircle className="w-14 h-14 text-green-600" />
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-emerald mb-3">
              Booking Confirmed!
            </h1>
            <p className="text-emerald-600">
              Thank you for choosing Daneyah&apos;s Place. Your reservation has been successfully confirmed.
            </p>
          </div>

          {/* Booking Reference */}
          {referenceId && (
            <div className="bg-white rounded-2xl p-6 shadow-card mb-8">
              <p className="text-sm text-emerald-500 mb-2">Booking Reference</p>
              <p className="font-display text-2xl font-bold text-gold tracking-wide">
                {referenceId}
              </p>
              <p className="text-xs text-emerald-400 mt-2">
                Please save this reference number for your records
              </p>
            </div>
          )}

          {/* Next Steps */}
          <div className="bg-emerald-50 rounded-2xl p-6 mb-8 text-left">
            <h2 className="font-semibold text-emerald mb-4">What&apos;s Next?</h2>
            <ul className="space-y-3 text-sm text-emerald-600">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 bg-emerald text-cream rounded-full flex items-center justify-center text-xs flex-shrink-0">1</span>
                <span>A confirmation email has been sent to your email address with all booking details.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 bg-emerald text-cream rounded-full flex items-center justify-center text-xs flex-shrink-0">2</span>
                <span>Our team may contact you to confirm additional details if needed.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 bg-emerald text-cream rounded-full flex items-center justify-center text-xs flex-shrink-0">3</span>
                <span>Arrive at the scheduled check-in time. The address and directions will be in your confirmation email.</span>
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {referenceId && (
              <Link href={`/api/receipt/${referenceId}`} target="_blank">
                <Button variant="secondary" className="w-full sm:w-auto">
                  <Download className="w-4 h-4 mr-2" />
                  Download Receipt
                </Button>
              </Link>
            )}
            <Link href="/">
              <Button variant="outline" className="w-full sm:w-auto">
                <Home className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>

          {/* Contact Info */}
          <p className="mt-8 text-sm text-emerald-500">
            Questions? Contact us at{' '}
            <a href="mailto:book@daneyahsplace.com" className="text-gold hover:underline">
              book@daneyahsplace.com
            </a>
          </p>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
