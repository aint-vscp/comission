"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import Marquee from "@/components/ui/Marquee";
import { BRAND } from "@/lib/constants";

export default function Hero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ctx: ReturnType<typeof import("gsap").gsap.context> | null = null;

    const initAnimations = async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);

      if (!heroRef.current || !circleRef.current || !headingRef.current) return;

      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1,
            pin: true,
            pinSpacing: true,
          },
        });

        // Expand the circle
        tl.to(
          circleRef.current,
          {
            clipPath: "circle(100% at 50% 50%)",
            duration: 1,
            ease: "power2.inOut",
          },
          0
        );

        // Fade out and move up the heading
        tl.to(
          headingRef.current,
          {
            opacity: 0,
            y: -60,
            duration: 0.6,
          },
          0.2
        );
      }, heroRef);
    };

    initAnimations();

    return () => {
      ctx?.revert();
    };
  }, []);

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-screen overflow-hidden bg-brand-black"
    >
      {/* Circle Clipped Background Image */}
      <div
        ref={circleRef}
        className="absolute inset-0 z-0"
        style={{
          clipPath: "circle(8rem at 50% 50%)",
        }}
      >
        {/* Gradient placeholder for hero background */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-red via-brand-red-dark to-brand-black">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(255,255,255,0.08),transparent_50%)]" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Image
              src="/bg.jpg"
              alt=""
              width={300}
              height={300}
              className="h-full w-full opacity-20 "
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Hero Content Overlay */}
      <div
        ref={headingRef}
        className="relative z-10 flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center"
      >
        {/* Logo */}
        <div>
          <Image
            src="/textLogo.png"
            alt="Master Buffalo"
            width={160}
            height={160}
            className="mx-auto h-40 w-auto md:h-32 lg:h-100"
            priority
          />
        </div>

        {/* Rating Badge */}
        <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm">
          <span className="text-yellow-400">&#9733;</span>
          <span className="text-sm font-medium text-white">
            {BRAND.rating} ({BRAND.reviewCount} reviews)
          </span>
          <span className="text-white/40">|</span>
          <span className="text-sm text-white/70">{BRAND.priceRange}</span>
        </div>
      </div>

      {/* Marquee Strip */}
      <div className="absolute bottom-16 left-0 right-0 z-20 border-y border-white/10 bg-brand-red py-3 md:py-4">
        <Marquee speed={15} className="text-lg font-bold uppercase tracking-widest text-white md:text-xl lg:text-2xl">
          <span className="mx-4">Wings</span>
          <span className="mx-2 text-white/50">&bull;</span>
          <span className="mx-4">Silog</span>
          <span className="mx-2 text-white/50">&bull;</span>
          <span className="mx-4">Shake</span>
          <span className="mx-2 text-white/50">&bull;</span>
          <span className="mx-4">Master Buffalo</span>
          <span className="mx-2 text-white/50">&bull;</span>
          <span className="mx-4">Dine-in</span>
          <span className="mx-2 text-white/50">&bull;</span>
          <span className="mx-4">Takeout</span>
          <span className="mx-2 text-white/50">&bull;</span>
        </Marquee>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 animate-float">
        <ChevronDown className="h-6 w-6 text-white/60" />
      </div>
    </section>
  );
}
