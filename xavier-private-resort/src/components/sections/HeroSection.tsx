'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { FaCalendarCheck, FaSwimmingPool, FaStar } from 'react-icons/fa';

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=2025&auto=format&fit=crop')`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-hero" />
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-20 left-10 w-32 h-32 border border-[#D4AF37]/20 rounded-full animate-pulse-gold" />
      <div className="absolute bottom-32 right-20 w-24 h-24 border border-[#D4AF37]/30 rounded-full animate-float" />
      
      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-[#D4AF37]/30 rounded-full px-5 py-2 mb-8">
            <FaStar className="text-[#D4AF37]" />
            <span className="text-white text-sm font-medium">Bali-Inspired Private Resort</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Experience{' '}
            <span className="text-gradient-gold">Affordable</span>
            <br />
            Luxury in Rizal
          </h1>

          {/* Tagline */}
          <p className="text-xl md:text-2xl text-white/80 max-w-2xl mx-auto mb-10">
            Escape to Xian Private Resort - your exclusive Bali-inspired sanctuary 
            in Angono, Rizal. Perfect for families, celebrations, and unforgettable getaways.
          </p>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-8 mb-12">
            <div className="text-center">
              <div className="text-4xl font-bold text-[#D4AF37]">20</div>
              <div className="text-white/60 text-sm">Max Guests</div>
            </div>
            <div className="w-px bg-white/20 hidden md:block" />
            <div className="text-center">
              <div className="text-4xl font-bold text-[#D4AF37]">2</div>
              <div className="text-white/60 text-sm">Swimming Pools</div>
            </div>
            <div className="w-px bg-white/20 hidden md:block" />
            <div className="text-center">
              <div className="text-4xl font-bold text-[#D4AF37]">22</div>
              <div className="text-white/60 text-sm">Hours Overnight</div>
            </div>
            <div className="w-px bg-white/20 hidden md:block" />
            <div className="text-center">
              <div className="text-4xl font-bold text-[#D4AF37]">200</div>
              <div className="text-white/60 text-sm">Mbps WiFi</div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/book" className="btn-gold inline-flex items-center justify-center gap-2 text-lg px-8 py-4">
              <FaCalendarCheck />
              Book Your Stay
            </Link>
            <Link href="/#amenities" className="btn-outline-gold inline-flex items-center justify-center gap-2 text-lg px-8 py-4 border-white text-white hover:bg-white hover:text-[#2F4F4F]">
              <FaSwimmingPool />
              View Amenities
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div 
        className="absolute bottom-10 left-1/2 transform -translate-x-1/2"
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
      >
        <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center pt-2">
          <div className="w-1.5 h-3 bg-[#D4AF37] rounded-full" />
        </div>
      </motion.div>
    </section>
  );
}
