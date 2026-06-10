'use client';

import { motion } from 'framer-motion';
import { 
  FaSwimmingPool, 
  FaWater, 
  FaSpa, 
  FaTv, 
  FaMicrophone, 
  FaWifi,
  FaSnowflake,
  FaUtensils,
  FaFire,
  FaFireAlt,
  FaBed,
  FaCrown,
} from 'react-icons/fa';
import { RESORT_AMENITIES } from '@/types';

const iconMap: Record<string, React.ElementType> = {
  FaSwimmingPool,
  FaWater,
  FaSpa,
  FaTv,
  FaMicrophone,
  FaWifi,
  FaSnowflake,
  FaBox: FaUtensils, // Mapping FaBox to FaUtensils as fallback
  FaUtensils,
  FaFire,
  FaFireAlt,
  FaBed,
  FaCrown,
};

const categories = ['Pools', 'Entertainment', 'Kitchen', 'Accommodation'];

export default function AmenitiesSection() {
  return (
    <section id="amenities" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-[#D4AF37] font-medium uppercase tracking-wider text-sm">
            Resort Features
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-[#2F4F4F] mt-4 mb-6">
            World-Class Amenities
          </h2>
          <div className="divider-gold mb-6" />
          <p className="text-[#6B7280] max-w-2xl mx-auto text-lg">
            Indulge in our premium facilities designed for your ultimate comfort and relaxation. 
            Everything you need for the perfect getaway.
          </p>
        </motion.div>

        {/* Amenities Grid by Category */}
        <div className="space-y-16">
          {categories.map((category, categoryIndex) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: categoryIndex * 0.1 }}
            >
              <h3 className="text-2xl font-semibold text-[#2F4F4F] mb-8 flex items-center gap-3">
                <span className="w-10 h-1 bg-[#D4AF37] rounded" />
                {category}
              </h3>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {RESORT_AMENITIES.filter(a => a.category === category).map((amenity, index) => {
                  const IconComponent = iconMap[amenity.icon] || FaUtensils;
                  
                  return (
                    <motion.div
                      key={amenity.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                      className={`card-luxury p-6 ${
                        amenity.isAddOn 
                          ? 'border-[#D4AF37] bg-gradient-to-br from-[#FAF6EC] to-white' 
                          : ''
                      }`}
                    >
                      {amenity.isAddOn && (
                        <span className="absolute top-3 right-3 bg-[#D4AF37] text-white text-xs px-2 py-1 rounded-full font-medium">
                          Add-on
                        </span>
                      )}
                      
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${
                        amenity.isAddOn 
                          ? 'bg-gradient-to-br from-[#D4AF37] to-[#B8962E] text-white' 
                          : 'bg-[#F4EBD0] text-[#D4AF37]'
                      }`}>
                        <IconComponent size={28} />
                      </div>
                      
                      <h4 className="font-semibold text-[#2F4F4F] mb-2">
                        {amenity.name}
                      </h4>
                      <p className="text-sm text-[#6B7280]">
                        {amenity.description}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-20 bg-gradient-to-r from-[#2F4F4F] to-[#4A6B6B] rounded-3xl p-8 md:p-12 text-center relative overflow-hidden"
        >
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37]/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#D4AF37]/10 rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative z-10">
            <h3 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Experience Luxury?
            </h3>
            <p className="text-white/80 max-w-xl mx-auto mb-8">
              Book now and enjoy all these amazing amenities. 
              Perfect for family gatherings, celebrations, and weekend getaways.
            </p>
            <a href="/book" className="btn-gold inline-flex items-center gap-2">
              Check Availability
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
