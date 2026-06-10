'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { FaBars, FaTimes, FaPhone, FaMapMarkerAlt } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/#amenities', label: 'Amenities' },
  { href: '/#pricing', label: 'Pricing' },
  { href: '/#location', label: 'Location' },
  { href: '/book', label: 'Book Now', isButton: true },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-lg'
          : 'bg-transparent'
      }`}
    >
      {/* Top Bar */}
      <div className={`hidden md:block border-b transition-colors duration-300 ${
        scrolled ? 'border-[#E8DDB8] bg-[#2F4F4F]' : 'border-white/20 bg-[#2F4F4F]/80'
      }`}>
        <div className="max-w-7xl mx-auto px-6 py-2 flex justify-between items-center text-sm">
          <div className="flex items-center gap-6 text-white/90">
            <a href="tel:+639XXXXXXXXX" className="flex items-center gap-2 hover:text-[#D4AF37] transition-colors">
              <FaPhone className="text-[#D4AF37]" />
              <span>+63 917 XXX XXXX</span>
            </a>
            <a 
              href="https://maps.google.com/?q=L1+B13+Lt.+Aguinaldo+cor+J.+Espinas+Sts.,+Brgy.+Kalayaan,+Angono,+Rizal" 
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-[#D4AF37] transition-colors"
            >
              <FaMapMarkerAlt className="text-[#D4AF37]" />
              <span>Angono, Rizal</span>
            </a>
          </div>
          <div className="text-[#D4AF37] font-medium">
            Affordable Luxury Private Resort
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl transition-colors duration-300 ${
              scrolled 
                ? 'bg-gradient-to-br from-[#D4AF37] to-[#B8962E] text-white' 
                : 'bg-white/10 backdrop-blur text-white border border-[#D4AF37]'
            }`}>
              XR
            </div>
            <div>
              <h1 className={`text-xl font-bold transition-colors duration-300 ${
                scrolled ? 'text-[#2F4F4F]' : 'text-white'
              }`}>
                Xian Private Resort
              </h1>
              <p className={`text-xs transition-colors duration-300 ${
                scrolled ? 'text-[#D4AF37]' : 'text-[#D4AF37]'
              }`}>
                Angono, Rizal
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              link.isButton ? (
                <Link
                  key={link.href}
                  href={link.href}
                  className="btn-gold text-sm"
                >
                  {link.label}
                </Link>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors duration-300 hover:text-[#D4AF37] ${
                    scrolled ? 'text-[#2F4F4F]' : 'text-white'
                  }`}
                >
                  {link.label}
                </Link>
              )
            ))}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`md:hidden p-2 rounded-lg transition-colors ${
              scrolled ? 'text-[#2F4F4F] hover:bg-[#F4EBD0]' : 'text-white hover:bg-white/10'
            }`}
            aria-label="Toggle menu"
          >
            {isOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden overflow-hidden"
            >
              <div className="py-4 mt-4 border-t border-[#E8DDB8] space-y-3">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className={`block py-3 px-4 rounded-lg transition-colors ${
                      link.isButton
                        ? 'bg-gradient-to-r from-[#D4AF37] to-[#B8962E] text-white text-center font-semibold'
                        : scrolled
                          ? 'text-[#2F4F4F] hover:bg-[#F4EBD0]'
                          : 'text-white hover:bg-white/10'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
