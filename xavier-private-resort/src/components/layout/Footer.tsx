import Link from 'next/link';
import { 
  FaFacebook, 
  FaInstagram, 
  FaPhone, 
  FaEnvelope, 
  FaMapMarkerAlt,
  FaHeart
} from 'react-icons/fa';
import { RESORT_INFO } from '@/types';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#2F4F4F] text-white">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-[#D4AF37] to-[#B8962E] rounded-full flex items-center justify-center font-bold text-xl">
                XR
              </div>
              <div>
                <h3 className="text-xl font-bold">{RESORT_INFO.name}</h3>
                <p className="text-[#D4AF37] text-sm">Angono, Rizal</p>
              </div>
            </div>
            <p className="text-white/70 text-sm leading-relaxed mb-6">
              {RESORT_INFO.tagline}
            </p>
            <div className="flex gap-4">
              <a 
                href="#" 
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#D4AF37] transition-colors"
                aria-label="Facebook"
              >
                <FaFacebook />
              </a>
              <a 
                href="#" 
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#D4AF37] transition-colors"
                aria-label="Instagram"
              >
                <FaInstagram />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-[#D4AF37]">Quick Links</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="text-white/70 hover:text-[#D4AF37] transition-colors text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/#amenities" className="text-white/70 hover:text-[#D4AF37] transition-colors text-sm">
                  Amenities
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="text-white/70 hover:text-[#D4AF37] transition-colors text-sm">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/#gallery" className="text-white/70 hover:text-[#D4AF37] transition-colors text-sm">
                  Gallery
                </Link>
              </li>
              <li>
                <Link href="/book" className="text-white/70 hover:text-[#D4AF37] transition-colors text-sm">
                  Book Now
                </Link>
              </li>
            </ul>
          </div>

          {/* Packages */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-[#D4AF37]">Packages</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/book?tour=Day" className="text-white/70 hover:text-[#D4AF37] transition-colors text-sm">
                  Day Tour (10AM - 5PM)
                </Link>
              </li>
              <li>
                <Link href="/book?tour=Night" className="text-white/70 hover:text-[#D4AF37] transition-colors text-sm">
                  Night Tour (8PM - 7AM)
                </Link>
              </li>
              <li>
                <Link href="/book?tour=Overnight" className="text-white/70 hover:text-[#D4AF37] transition-colors text-sm">
                  Overnight (22 Hours)
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-[#D4AF37]">Contact Us</h4>
            <ul className="space-y-4">
              <li>
                <a 
                  href={`tel:${RESORT_INFO.phone}`}
                  className="flex items-start gap-3 text-white/70 hover:text-[#D4AF37] transition-colors text-sm"
                >
                  <FaPhone className="mt-1 flex-shrink-0" />
                  <span>{RESORT_INFO.phone}</span>
                </a>
              </li>
              <li>
                <a 
                  href={`mailto:${RESORT_INFO.email}`}
                  className="flex items-start gap-3 text-white/70 hover:text-[#D4AF37] transition-colors text-sm"
                >
                  <FaEnvelope className="mt-1 flex-shrink-0" />
                  <span>{RESORT_INFO.email}</span>
                </a>
              </li>
              <li>
                <a 
                  href={RESORT_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-white/70 hover:text-[#D4AF37] transition-colors text-sm"
                >
                  <FaMapMarkerAlt className="mt-1 flex-shrink-0" />
                  <span>{RESORT_INFO.address}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-white/50">
            <p>
              &copy; {currentYear} {RESORT_INFO.name}. All rights reserved.
            </p>
            <p className="flex items-center gap-1">
              Made with <FaHeart className="text-[#D4AF37]" /> in the Philippines
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
