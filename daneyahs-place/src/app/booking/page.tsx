/**
 * Booking Page
 * Main booking form page
 */

import { Header, Footer } from '@/components/layout';
import { BookingForm } from '@/components/booking';

export const metadata = {
  title: "Book Your Stay | Daneyah's Place",
  description: 'Reserve your perfect getaway at Daneyah\'s Place. Choose between The Aqua Pavilion or The Skyview Cabin.',
};

export default function BookingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-cream py-8 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Page Header */}
          <div className="text-center mb-10">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-emerald mb-3">
              Book Your Stay
            </h1>
            <p className="text-emerald-600 max-w-xl mx-auto">
              Complete the form below to reserve your perfect escape at Daneyah&apos;s Place.
              Secure payment via GCash.
            </p>
          </div>
          
          {/* Booking Form */}
          <BookingForm />
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
