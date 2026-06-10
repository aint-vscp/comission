'use client';

import { motion } from 'framer-motion';
import { FaMapMarkerAlt, FaDirections, FaCar, FaBus } from 'react-icons/fa';
import { RESORT_INFO } from '@/types';

export default function LocationSection() {
  return (
    <section id="location" className="py-24 bg-white">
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
            Find Us
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-[#2F4F4F] mt-4 mb-6">
            Easy to Reach Location
          </h2>
          <div className="divider-gold mb-6" />
          <p className="text-[#6B7280] max-w-2xl mx-auto text-lg">
            Located in the heart of Angono, Rizal - just a short drive from Metro Manila. 
            Your private escape is closer than you think.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Map */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="aspect-video rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3860.5!2d121.1524!3d14.5281!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTTCsDMxJzQxLjIiTiAxMjHCsDA5JzA4LjYiRQ!5e0!3m2!1sen!2sph!4v1234567890"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Xian Private Resort Location"
              />
            </div>
            
            {/* Floating Card */}
            <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl p-6 shadow-xl max-w-xs">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#D4AF37] rounded-xl flex items-center justify-center flex-shrink-0">
                  <FaMapMarkerAlt className="text-white text-xl" />
                </div>
                <div>
                  <h4 className="font-semibold text-[#2F4F4F] mb-1">Our Address</h4>
                  <p className="text-sm text-[#6B7280]">{RESORT_INFO.address}</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Directions Info */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div>
              <h3 className="text-2xl font-bold text-[#2F4F4F] mb-6">How to Get Here</h3>
              
              <div className="space-y-6">
                {/* By Car */}
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-[#F4EBD0] rounded-xl flex items-center justify-center flex-shrink-0">
                    <FaCar className="text-[#D4AF37] text-xl" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#2F4F4F] mb-2">By Private Vehicle</h4>
                    <p className="text-[#6B7280] text-sm leading-relaxed">
                      From Ortigas via C-5, take the exit to Taytay/Angono. 
                      Continue along Manila East Road, turn at Brgy. Kalayaan.
                      The resort is approximately 45 minutes from Ortigas.
                    </p>
                  </div>
                </div>

                {/* By Public Transport */}
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-[#F4EBD0] rounded-xl flex items-center justify-center flex-shrink-0">
                    <FaBus className="text-[#D4AF37] text-xl" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#2F4F4F] mb-2">By Public Transport</h4>
                    <p className="text-[#6B7280] text-sm leading-relaxed">
                      Take a jeepney or UV Express to Angono from SM Marikina or 
                      Cubao. Drop off at Brgy. Kalayaan and take a tricycle to 
                      the resort. Ask for &quot;Xian Private Resort&quot;.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Landmarks */}
            <div className="bg-[#FAF6EC] rounded-2xl p-6">
              <h4 className="font-semibold text-[#2F4F4F] mb-4">Nearby Landmarks</h4>
              <ul className="space-y-2 text-sm text-[#6B7280]">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-[#D4AF37] rounded-full" />
                  Angono Petroglyphs (5 minutes)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-[#D4AF37] rounded-full" />
                  Blanco Family Museum (10 minutes)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-[#D4AF37] rounded-full" />
                  Thunderbird Resort (15 minutes)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-[#D4AF37] rounded-full" />
                  SM City Taytay (20 minutes)
                </li>
              </ul>
            </div>

            {/* CTA Button */}
            <a
              href={RESORT_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold inline-flex items-center gap-2"
            >
              <FaDirections />
              Get Directions
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
