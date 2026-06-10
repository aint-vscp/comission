/**
 * Booking Failed Page
 * Displayed when GCash payment fails or is cancelled
 */

import Link from 'next/link';
import { Header, Footer } from '@/components/layout';
import { Button } from '@/components/ui';
import { XCircle, RefreshCw, Home, MessageCircle } from 'lucide-react';

export const metadata = {
  title: "Payment Failed | Daneyah's Place",
  description: 'Your payment was not completed. Please try again or contact us for assistance.',
};

export default function BookingFailedPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-cream flex items-center justify-center py-12">
        <div className="max-w-lg mx-auto px-4 text-center">
          {/* Failed Icon */}
          <div className="mb-8">
            <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-fade-in">
              <XCircle className="w-14 h-14 text-red-600" />
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-emerald mb-3">
              Payment Not Completed
            </h1>
            <p className="text-emerald-600">
              Your payment was cancelled or could not be processed. 
              Don&apos;t worry, no charges have been made to your account.
            </p>
          </div>

          {/* Reasons */}
          <div className="bg-white rounded-2xl p-6 shadow-card mb-8 text-left">
            <h2 className="font-semibold text-emerald mb-4">This might happen if:</h2>
            <ul className="space-y-2 text-sm text-emerald-600">
              <li className="flex items-start gap-2">
                <span className="text-red-500">•</span>
                <span>The payment was cancelled during the GCash checkout</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500">•</span>
                <span>Insufficient balance in your GCash wallet</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500">•</span>
                <span>The payment session timed out (15 minutes)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500">•</span>
                <span>A temporary network or system issue</span>
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/booking">
              <Button className="w-full sm:w-auto">
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="w-full sm:w-auto">
                <Home className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>

          {/* Support */}
          <div className="mt-8 p-4 bg-emerald-50 rounded-xl">
            <p className="text-sm text-emerald-600 mb-2">
              <MessageCircle className="w-4 h-4 inline mr-1" />
              Need help? We&apos;re here for you
            </p>
            <p className="text-sm text-emerald-500">
              Contact us at{' '}
              <a href="mailto:book@daneyahsplace.com" className="text-gold hover:underline">
                book@daneyahsplace.com
              </a>
              {' '}or call{' '}
              <a href="tel:+639171234567" className="text-gold hover:underline">
                +63 917 123 4567
              </a>
            </p>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
