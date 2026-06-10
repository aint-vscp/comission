/**
 * Footer Component
 * Site footer with contact info and links
 */

import Link from 'next/link';
import { Palmtree, Phone, Mail, MapPin, Facebook, Instagram } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-emerald text-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-full bg-gold flex items-center justify-center">
                <Palmtree className="w-6 h-6 text-emerald" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold">Daneyah&apos;s Place</h3>
                <p className="text-xs text-cream/70">Private Resort</p>
              </div>
            </div>
            <p className="text-sm text-cream/70">
              Your perfect escape for celebrations, gatherings, and intimate getaways.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4 text-gold">Quick Links</h4>
            <ul className="space-y-2 text-sm text-cream/70">
              <li>
                <Link href="/#units" className="hover:text-gold transition-colors">
                  Our Units
                </Link>
              </li>
              <li>
                <Link href="/#amenities" className="hover:text-gold transition-colors">
                  Amenities
                </Link>
              </li>
              <li>
                <Link href="/booking" className="hover:text-gold transition-colors">
                  Book Now
                </Link>
              </li>
              <li>
                <Link href="/policies" className="hover:text-gold transition-colors">
                  House Rules
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4 text-gold">Contact Us</h4>
            <ul className="space-y-3 text-sm text-cream/70">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gold" />
                <span>+63 917 123 4567</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gold" />
                <span>book@daneyahsplace.com</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gold mt-0.5" />
                <span>Antipolo City, Rizal, Philippines</span>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-semibold mb-4 text-gold">Follow Us</h4>
            <div className="flex gap-3">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-cream/10 flex items-center justify-center hover:bg-gold hover:text-emerald transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-cream/10 flex items-center justify-center hover:bg-gold hover:text-emerald transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 pt-8 border-t border-cream/10 text-center text-sm text-cream/50">
          <p>&copy; {new Date().getFullYear()} Daneyah&apos;s Place. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
