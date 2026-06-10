/**
 * Home Page
 * Landing page with hero, units showcase, and CTA
 */

import Link from 'next/link';
import { Header, Footer } from '@/components/layout';
import { Button } from '@/components/ui';
import { UNITS, PRICING, formatCurrency, TOUR_TYPE_LABELS } from '@/lib/constants';
import { 
  ArrowRight, 
  Waves, 
  Wifi, 
  Car, 
  Utensils, 
  Tv, 
  Wind,
  CheckCircle,
  Star
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section className="relative bg-emerald overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald via-emerald-600 to-emerald-800" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-gold blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-gold blur-3xl" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center">
            <span className="inline-block px-4 py-1.5 bg-gold/20 text-gold rounded-full text-sm font-medium mb-6">
              Private Resort Experience
            </span>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-cream mb-6">
              Your Perfect
              <span className="block text-gold">Escape Awaits</span>
            </h1>
            <p className="max-w-2xl mx-auto text-lg text-cream/80 mb-10">
              Experience luxury and comfort at Daneyah&apos;s Place. Whether you&apos;re planning 
              a large celebration or an intimate getaway, we have the perfect space for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/booking">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                  Book Your Stay
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="#units">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-cream text-cream hover:bg-cream hover:text-emerald">
                  Explore Units
                </Button>
              </Link>
            </div>
          </div>
        </div>
        
        {/* Wave decoration */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#f9f7f2"/>
          </svg>
        </div>
      </section>

      {/* Units Section */}
      <section id="units" className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-emerald mb-4">
              Choose Your Perfect Space
            </h2>
            <p className="text-emerald-600 max-w-2xl mx-auto">
              Two unique units designed for different experiences, each offering 
              privacy, comfort, and unforgettable memories.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Aqua Pavilion */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-elegant group hover:shadow-xl transition-shadow">
              <div className="h-64 bg-gradient-to-br from-emerald-400 to-emerald-600 relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Waves className="w-24 h-24 text-white/30" />
                </div>
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-gold text-emerald text-sm font-semibold rounded-full">
                    Large Groups
                  </span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-display text-2xl font-bold text-emerald mb-2">
                  {UNITS.AQUA.name}
                </h3>
                <p className="text-emerald-500 text-sm mb-4">
                  {UNITS.AQUA.floor} • Up to {UNITS.AQUA.maxCapacity} guests
                </p>
                <p className="text-emerald-600 mb-6">
                  {UNITS.AQUA.description}
                </p>
                
                {/* Pricing Table */}
                <div className="bg-cream-50 rounded-xl p-4 mb-6">
                  <h4 className="font-semibold text-emerald mb-3">Starting Rates</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-emerald-600">Day Tour (8am-6pm)</span>
                      <span className="font-semibold text-emerald">{formatCurrency(PRICING.AQUA.tiers[0].dayPrice)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-emerald-600">Night Tour (8pm-6am)</span>
                      <span className="font-semibold text-emerald">{formatCurrency(PRICING.AQUA.tiers[0].nightPrice)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-emerald-600">Overnight (21 hrs)</span>
                      <span className="font-semibold text-gold">{formatCurrency(PRICING.AQUA.tiers[0].overnightPrice)}</span>
                    </div>
                  </div>
                </div>

                <Link href="/booking?unit=AQUA">
                  <Button className="w-full">
                    Book Aqua Pavilion
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Skyview Cabin */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-elegant group hover:shadow-xl transition-shadow">
              <div className="h-64 bg-gradient-to-br from-gold-400 to-gold-600 relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Star className="w-24 h-24 text-white/30" />
                </div>
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-emerald text-cream text-sm font-semibold rounded-full">
                    Intimate Escape
                  </span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-display text-2xl font-bold text-emerald mb-2">
                  {UNITS.SKY.name}
                </h3>
                <p className="text-emerald-500 text-sm mb-4">
                  {UNITS.SKY.floor} • Up to {UNITS.SKY.maxCapacity} guests
                </p>
                <p className="text-emerald-600 mb-6">
                  {UNITS.SKY.description}
                </p>
                
                {/* Pricing */}
                <div className="bg-cream-50 rounded-xl p-4 mb-6">
                  <h4 className="font-semibold text-emerald mb-3">Rates</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-emerald-600">Overnight (2pm-11am)</span>
                      <span className="font-semibold text-gold">{formatCurrency(PRICING.SKY.tiers[0].overnightPrice)}</span>
                    </div>
                    <p className="text-xs text-emerald-500 mt-2">
                      Good for 1-6 pax. Extra guests: ₱750/head
                    </p>
                  </div>
                </div>

                <Link href="/booking?unit=SKY">
                  <Button className="w-full">
                    Book Skyview Cabin
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Amenities Section */}
      <section id="amenities" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-emerald mb-4">
              Premium Amenities
            </h2>
            <p className="text-emerald-600">
              Everything you need for a comfortable and memorable stay
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {[
              { icon: Waves, label: 'Private Pool' },
              { icon: Wifi, label: 'Free WiFi' },
              { icon: Car, label: 'Free Parking' },
              { icon: Utensils, label: 'Full Kitchen' },
              { icon: Tv, label: 'Smart TV' },
              { icon: Wind, label: 'Air Conditioning' },
            ].map((amenity) => (
              <div
                key={amenity.label}
                className="flex flex-col items-center p-6 bg-cream-50 rounded-2xl hover:shadow-card transition-shadow"
              >
                <amenity.icon className="w-8 h-8 text-gold mb-3" />
                <span className="text-sm font-medium text-emerald">{amenity.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Policies Quick View */}
      <section className="py-20 bg-emerald">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-cream mb-6">
                Good to Know
              </h2>
              <ul className="space-y-4">
                {[
                  'Kids 3 years old and below stay FREE',
                  'Pets allowed with diaper (₱350/pet)',
                  'Corkage: Beer ₱150/case, Liquor ₱100/bottle',
                  'Security deposit refundable upon checkout',
                  'Secure payment via GCash',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-cream/90">
                    <CheckCircle className="w-5 h-5 text-gold flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-cream/10 rounded-3xl p-8 text-center">
              <p className="text-cream/70 mb-2">Ready to book?</p>
              <p className="font-display text-4xl font-bold text-gold mb-6">
                Start from ₱8,800
              </p>
              <Link href="/booking">
                <Button size="lg" variant="secondary">
                  Reserve Your Dates
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
