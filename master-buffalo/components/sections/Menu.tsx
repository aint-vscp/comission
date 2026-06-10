"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import SectionHeading from "@/components/ui/SectionHeading";
import { TieredMenuCard, ItemCard } from "@/components/ui/MenuCard";
import { MENU_CATEGORIES } from "@/lib/constants";

export default function Menu() {
  const [activeTab, setActiveTab] = useState(MENU_CATEGORIES[0].id);
  const tabBarRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const isClickScrolling = useRef(false);

  // Set up IntersectionObserver to update active tab on scroll
  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    MENU_CATEGORIES.forEach((category) => {
      const el = sectionRefs.current.get(category.id);
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !isClickScrolling.current) {
            setActiveTab(category.id);
          }
        },
        {
          rootMargin: "-30% 0px -60% 0px",
          threshold: 0,
        }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  // Scroll active tab pill into view
  useEffect(() => {
    if (!tabBarRef.current) return;
    const activeButton = tabBarRef.current.querySelector(
      `[data-tab="${activeTab}"]`
    );
    if (activeButton) {
      activeButton.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [activeTab]);

  const scrollToCategory = useCallback((categoryId: string) => {
    const el = sectionRefs.current.get(categoryId);
    if (!el) return;

    isClickScrolling.current = true;
    setActiveTab(categoryId);

    const yOffset = -140; // Account for sticky nav + tab bar
    const y = el.getBoundingClientRect().top + window.scrollY + yOffset;
    window.scrollTo({ top: y, behavior: "smooth" });

    // Re-enable observer after scroll settles
    setTimeout(() => {
      isClickScrolling.current = false;
    }, 1000);
  }, []);

  const setSectionRef = useCallback(
    (id: string) => (el: HTMLDivElement | null) => {
      if (el) {
        sectionRefs.current.set(id, el);
      }
    },
    []
  );

  return (
    <section id="menu" className="bg-brand-black py-20 md:py-28">
      {/* Section Heading */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Our Menu"
          subtitle="Wings · Silog · Shake"
          light
        />
      </div>

      {/* Sticky Tab Bar */}
      <div className="sticky top-[56px] z-30 border-b border-white/5 bg-brand-black/95 backdrop-blur-md md:top-[64px]">
        <div
          ref={tabBarRef}
          className="no-scrollbar mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8"
        >
          {MENU_CATEGORIES.map((category) => (
            <button
              key={category.id}
              data-tab={category.id}
              onClick={() => scrollToCategory(category.id)}
              className={`flex-shrink-0 cursor-pointer rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-300 md:text-sm ${
                activeTab === category.id
                  ? "bg-brand-red text-white"
                  : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white/70"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Categories */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {MENU_CATEGORIES.map((category) => (
          <div
            key={category.id}
            ref={setSectionRef(category.id)}
            className="border-b border-white/5 py-12 last:border-b-0 md:py-16"
          >
            {/* Category Header */}
            <div className="mb-8">
              <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white md:text-3xl">
                {category.name}
              </h3>
              <p className="mt-2 text-sm text-white/40 md:text-base">
                {category.description}
              </p>
            </div>

            {/* Cards */}
            {category.layout === "tiered" ? (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <TieredMenuCard category={category} />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
                {category.items.map((item) => (
                  <ItemCard
                    key={item.name}
                    name={item.name}
                    price={item.price}
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
