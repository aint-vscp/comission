"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { NAV_LINKS } from "@/lib/constants";
import Button from "@/components/ui/Button";
import MobileMenu from "./MobileMenu";

type NavTheme = "transparent" | "light" | "dark";

export default function Navbar() {
  const [theme, setTheme] = useState<NavTheme>("transparent");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 50);

      const sections = ["hero", "about", "menu", "locations"];
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 80) {
            const sectionThemes: Record<string, NavTheme> = {
              hero: "transparent",
              about: "light",
              menu: "dark",
              locations: "light",
            };
            setTheme(sectionThemes[sections[i]]);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      e.preventDefault();
      const el = document.querySelector(href);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
      setMobileOpen(false);
    },
    []
  );

  const bgClasses: Record<NavTheme, string> = {
    transparent: scrolled
      ? "bg-brand-black/80 backdrop-blur-md"
      : "bg-transparent",
    light: "bg-white/95 backdrop-blur-md shadow-sm",
    dark: "bg-brand-black/95 backdrop-blur-md",
  };

  const textClasses: Record<NavTheme, string> = {
    transparent: "text-white",
    light: "text-brand-black",
    dark: "text-white",
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${bgClasses[theme]}`}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 items-center px-4 py-3 sm:px-6 md:grid-cols-3 lg:px-8">
          {/* Logo */}
          <a
            href="#hero"
            onClick={(e) => scrollToSection(e, "#hero")}
            className="relative z-10 justify-self-start"
          >
            <Image
              src="/logo.png"
              alt="Master Buffalo"
              width={48}
              height={48}
              className="h-10 w-auto md:h-12"
              priority
            />
          </a>

          {/* Desktop Navigation - Center */}
          <div
            className={`hidden items-center justify-self-center gap-8 md:flex ${textClasses[theme]}`}
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => scrollToSection(e, link.href)}
                className="font-display text-sm font-medium uppercase tracking-widest transition-colors duration-300 hover:text-brand-red"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop CTA - Right / Mobile Hamburger */}
          <div className="justify-self-end">
            <div className="hidden md:block">
              <Button
                href="#menu"
                variant="primary"
                onClick={(e: React.MouseEvent<HTMLAnchorElement>) =>
                  scrollToSection(e, "#menu")
                }
                className="text-xs"
              >
                Order Now
              </Button>
            </div>
            <button
              className={`relative z-10 md:hidden ${textClasses[theme]}`}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              <Menu size={28} />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onNavigate={scrollToSection}
      />
    </>
  );
}
