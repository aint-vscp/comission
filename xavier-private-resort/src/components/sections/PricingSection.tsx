'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaSun, FaMoon, FaBed, FaCheck, FaInfoCircle } from 'react-icons/fa';
import { PRICING_CONFIG, TourType, DayType } from '@/types';
import { formatPrice } from '@/lib/pricing';
import Link from 'next/link';

const tourIcons = {
  [TourType.DAY]: FaSun,
  [TourType.NIGHT]: FaMoon,
  [TourType.OVERNIGHT]: FaBed,
};

const tourColors = {
  [TourType.DAY]: 'from-amber-400 to-orange-500',
  [TourType.NIGHT]: 'from-indigo-500 to-purple-600',
  [TourType.OVERNIGHT]: 'from-[#D4AF37] to-[#B8962E]',
};

export default function PricingSection() {
  const [dayType, setDayType] = useState<DayType>(DayType.WEEKDAY);

  return (
    <section id="pricing" className="py-24 bg-[#FAF6EC]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="text-[#D4AF37] font-medium uppercase tracking-wider text-sm">
            Transparent Pricing
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-[#2F4F4F] mt-4 mb-6">
            Choose Your Package
          </h2>
          <div className="divider-gold mb-6" />
          <p className="text-[#6B7280] max-w-2xl mx-auto text-lg">
            Affordable rates for an unforgettable experience. All packages include 
            access to our pools, WiFi, and basic amenities.
          </p>
        </motion.div>

        {/* Day Type Toggle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex justify-center mb-12"
        >
          <div className="bg-white rounded-full p-1.5 shadow-lg inline-flex">
            <button
              onClick={() => setDayType(DayType.WEEKDAY)}
              className={`px-8 py-3 rounded-full font-medium transition-all duration-300 ${
                dayType === DayType.WEEKDAY
                  ? 'bg-[#2F4F4F] text-white shadow-md'
                  : 'text-[#6B7280] hover:text-[#2F4F4F]'
              }`}
            >
              Weekday
              <span className="block text-xs opacity-75">Mon - Thu</span>
            </button>
            <button
              onClick={() => setDayType(DayType.WEEKEND)}
              className={`px-8 py-3 rounded-full font-medium transition-all duration-300 ${
                dayType === DayType.WEEKEND
                  ? 'bg-[#D4AF37] text-white shadow-md'
                  : 'text-[#6B7280] hover:text-[#2F4F4F]'
              }`}
            >
              Weekend
              <span className="block text-xs opacity-75">Fri - Sun & Holidays</span>
            </button>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {PRICING_CONFIG.packages.map((pkg, index) => {
            const Icon = tourIcons[pkg.tourType];
            const gradientClass = tourColors[pkg.tourType];
            const prices = dayType === DayType.WEEKEND ? pkg.weekendPrices : pkg.weekdayPrices;
            const isPopular = pkg.tourType === TourType.OVERNIGHT;

            return (
              <motion.div
                key={pkg.tourType}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`relative bg-white rounded-3xl overflow-hidden shadow-xl ${
                  isPopular ? 'ring-2 ring-[#D4AF37] scale-105 z-10' : ''
                }`}
              >
                {isPopular && (
                  <div className="absolute top-4 right-4 bg-[#D4AF37] text-white text-xs font-bold px-3 py-1 rounded-full">
                    MOST POPULAR
                  </div>
                )}

                {/* Header */}
                <div className={`bg-gradient-to-r ${gradientClass} p-8 text-white`}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                      <Icon size={28} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold">{pkg.tourType} Tour</h3>
                      <p className="text-white/80 text-sm">{pkg.timeSlot}</p>
                    </div>
                  </div>
                  <p className="text-white/90">{pkg.duration} of exclusive access</p>
                </div>

                {/* Pricing Table */}
                <div className="p-8">
                  <div className="space-y-4 mb-8">
                    {PRICING_CONFIG.paxRanges.map((range) => {
                      const rangeKey = `${range.min}-${range.max === 15 ? '15' : range.max}`;
                      const displayKey = range.min === 6 ? '6-15' : `${range.min}-${range.max}`;
                      const price = prices[displayKey];
                      
                      return (
                        <div key={range.label} className="flex items-center justify-between py-3 border-b border-[#E8DDB8]">
                          <span className="text-[#6B7280]">{range.label}</span>
                          <span className="text-2xl font-bold text-[#2F4F4F]">
                            {formatPrice(price)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 mb-8">
                    <li className="flex items-center gap-2 text-sm text-[#6B7280]">
                      <FaCheck className="text-green-500 flex-shrink-0" />
                      Access to all pools
                    </li>
                    <li className="flex items-center gap-2 text-sm text-[#6B7280]">
                      <FaCheck className="text-green-500 flex-shrink-0" />
                      Free 200 Mbps WiFi
                    </li>
                    <li className="flex items-center gap-2 text-sm text-[#6B7280]">
                      <FaCheck className="text-green-500 flex-shrink-0" />
                      Videoke & Smart TV
                    </li>
                    <li className="flex items-center gap-2 text-sm text-[#6B7280]">
                      <FaCheck className="text-green-500 flex-shrink-0" />
                      Kitchen amenities
                    </li>
                  </ul>

                  <Link
                    href={`/book?tour=${pkg.tourType}`}
                    className={`block w-full text-center py-4 rounded-xl font-semibold transition-all duration-300 ${
                      isPopular
                        ? 'bg-gradient-to-r from-[#D4AF37] to-[#B8962E] text-white hover:shadow-lg'
                        : 'bg-[#F4EBD0] text-[#2F4F4F] hover:bg-[#E8DDB8]'
                    }`}
                  >
                    Book {pkg.tourType} Tour
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Additional Fees Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-2xl p-8 shadow-lg"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-[#FEF3C7] rounded-xl flex items-center justify-center flex-shrink-0">
              <FaInfoCircle className="text-[#D4AF37] text-xl" />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-[#2F4F4F] mb-4">Additional Information</h4>
              <div className="grid md:grid-cols-3 gap-6 text-sm">
                <div>
                  <h5 className="font-medium text-[#2F4F4F] mb-2">Excess Guests</h5>
                  <p className="text-[#6B7280]">
                    {formatPrice(PRICING_CONFIG.excessPaxFee)} per head for guests beyond 15 pax
                    <br />
                    <span className="text-xs">(Maximum {PRICING_CONFIG.maxPax} guests)</span>
                  </p>
                </div>
                <div>
                  <h5 className="font-medium text-[#2F4F4F] mb-2">Security Deposit</h5>
                  <p className="text-[#6B7280]">
                    {formatPrice(PRICING_CONFIG.securityDeposit)} refundable deposit
                    <br />
                    <span className="text-xs">(Returned after checkout inspection)</span>
                  </p>
                </div>
                <div>
                  <h5 className="font-medium text-[#2F4F4F] mb-2">Weekend Surcharge</h5>
                  <p className="text-[#6B7280]">
                    +{formatPrice(PRICING_CONFIG.weekendSurcharge.dayNight)} for Day/Night Tours
                    <br />
                    +{formatPrice(PRICING_CONFIG.weekendSurcharge.overnight)} for Overnight
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
