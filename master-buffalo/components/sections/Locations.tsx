"use client";

import { useRef, useEffect } from "react";
import SectionHeading from "@/components/ui/SectionHeading";
import LocationCard from "@/components/ui/LocationCard";
import { LOCATIONS } from "@/lib/constants";

export default function Locations() {
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ctx: ReturnType<typeof import("gsap").gsap.context> | null = null;

    const initAnimations = async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);

      if (!cardsRef.current) return;

      const cards = cardsRef.current.querySelectorAll(".location-card");

      ctx = gsap.context(() => {
        gsap.from(cards, {
          y: 40,
          opacity: 0,
          duration: 0.6,
          stagger: 0.15,
          ease: "power2.out",
          scrollTrigger: {
            trigger: cardsRef.current,
            start: "top 80%",
            once: true,
          },
        });
      }, cardsRef);
    };

    initAnimations();

    return () => {
      ctx?.revert();
    };
  }, []);

  const featured = LOCATIONS.filter((l) => l.featured);
  const branches = LOCATIONS.filter((l) => !l.featured);

  return (
    <section id="locations" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Find Us"
          subtitle="4 branches across Metro Manila, open daily from 10AM to 10PM"
        />

        <div ref={cardsRef} className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {/* Featured location */}
          {featured.map((location) => (
            <div key={location.id} className="location-card md:col-span-2">
              <LocationCard location={location} />
            </div>
          ))}

          {/* Branch locations */}
          {branches.map((location) => (
            <div key={location.id} className="location-card">
              <LocationCard location={location} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
