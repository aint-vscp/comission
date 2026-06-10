"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Button from "@/components/ui/Button";

const STORY_SLIDES = [
  {
    heading: "Our Story",
    text: "Born from a love of bold flavors and Filipino comfort food, Master Buffalo brings you the crispiest buffalo wings, heartiest silog meals, and creamiest shakes in Manila.",
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1920&q=80",
  },
  {
    heading: "02 Fresh Wings",
    text: "Crispy, bold, and tossed in your choice of signature sauce. Every wing is made to order — from classic buffalo heat to rich salted egg.",
    image:
      "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=1920&q=80",
  },
  {
    heading: "03 Happy Customers",
    text: "From PUP students to families across Manila — Master Buffalo brings people together over great food. 4.4 stars and counting.",
    image:
      "https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=1920&q=80",
  },
  {
    heading: "04 The Team",
    text: "From our first stall near PUP to four branches across Metro Manila, our team puts passion into every plate we serve.",
    image:
      "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=1920&q=80",
  },
];

export default function About() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [textVisible, setTextVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const handleScroll = () => {
      const rect = section.getBoundingClientRect();
      const sectionHeight = section.scrollHeight - window.innerHeight;
      const scrolled = -rect.top;

      // How far through the section we've scrolled (0 to 1)
      const progress = Math.max(0, Math.min(1, scrolled / sectionHeight));

      // Map progress to slide index
      const slideCount = STORY_SLIDES.length;
      const newIndex = Math.min(
        slideCount - 1,
        Math.floor(progress * slideCount)
      );
      setActiveIndex(newIndex);

      // Text is visible when the section is in view
      const inView = rect.top < window.innerHeight * 0.5 && rect.bottom > 0;
      setTextVisible(inView);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // initial check
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      // 4 slides worth of scroll height so each slide gets ~1 viewport of scroll
      style={{ height: `${STORY_SLIDES.length * 100}vh` }}
      className="relative"
    >
      {/* Sticky viewport container */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Slide backgrounds — all stacked, crossfade via opacity */}
        {STORY_SLIDES.map((slide, i) => (
          <div
            key={i}
            className="absolute inset-0 transition-opacity duration-700 ease-in-out"
            style={{ opacity: activeIndex === i ? 1 : 0 }}
            aria-hidden={activeIndex !== i}
          >
            <Image
              src={slide.image}
              alt=""
              fill
              className="object-cover"
              sizes="100vw"
              priority={i === 0}
            />
            {/* Dark overlay */}
            <div className="absolute inset-0 bg-black/60" />
          </div>
        ))}

        {/* Slide text — crossfades with matching background */}
        <div className="relative z-10 flex h-full items-center justify-center px-4">
          {STORY_SLIDES.map((slide, i) => (
            <div
              key={i}
              className="absolute inset-0 flex items-center justify-center transition-all duration-700 ease-in-out"
              style={{
                opacity: activeIndex === i && textVisible ? 1 : 0,
                transform:
                  activeIndex === i && textVisible
                    ? "translateY(0)"
                    : "translateY(24px)",
              }}
              aria-hidden={activeIndex !== i}
            >
              <div className="mx-auto max-w-3xl text-center">
                <h2 className="font-display text-4xl font-bold uppercase leading-tight tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
                  {slide.heading}
                </h2>
                <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/80 md:text-lg">
                  {slide.text}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Slide indicators */}
        <div className="absolute bottom-28 left-1/2 z-20 flex -translate-x-1/2 gap-2">
          {STORY_SLIDES.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                activeIndex === i
                  ? "w-8 bg-white"
                  : "w-1.5 bg-white/40"
              }`}
            />
          ))}
        </div>

        {/* Fixed Order Now pill at bottom center */}
        <div className="absolute bottom-8 left-1/2 z-20 -translate-x-1/2">
          <div className="rounded-full bg-white px-2 py-2 shadow-lg">
            <Button href="#menu" variant="primary" className="text-sm">
              Order Now
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
