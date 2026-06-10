/**
 * Header Component
 * Site navigation and branding
 */

import Link from 'next/link';
import { Palmtree } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-emerald/95 backdrop-blur-sm border-b border-emerald-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-full bg-gold flex items-center justify-center group-hover:scale-110 transition-transform">
              <Palmtree className="w-6 h-6 text-emerald" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-display text-xl font-bold text-cream">
                Daneyah&apos;s Place
              </h1>
              <p className="text-xs text-cream/70 -mt-0.5">Private Resort</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-6">
            <Link
              href="/#units"
              className="text-cream/80 hover:text-gold transition-colors text-sm font-medium"
            >
              Units
            </Link>
            <Link
              href="/#amenities"
              className="text-cream/80 hover:text-gold transition-colors text-sm font-medium"
            >
              Amenities
            </Link>
            <Link
              href="/booking"
              className="bg-gold text-emerald px-4 py-2 rounded-lg font-semibold text-sm hover:bg-gold-400 transition-colors"
            >
              Book Now
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
