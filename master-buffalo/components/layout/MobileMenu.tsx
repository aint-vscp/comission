"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { NAV_LINKS, SOCIAL_LINKS } from "@/lib/constants";
import { Instagram, Facebook } from "lucide-react";
import Button from "@/components/ui/Button";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
}

export default function MobileMenu({
  open,
  onClose,
  onNavigate,
}: MobileMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div
      ref={menuRef}
      className={`fixed inset-0 z-[60] bg-brand-black transition-all duration-500 ${
        open
          ? "visible opacity-100"
          : "invisible opacity-0 pointer-events-none"
      }`}
      aria-hidden={!open}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <Image
          src="/logo.png"
          alt="Master Buffalo"
          width={48}
          height={48}
          className="h-10 w-auto"
        />
        <button
          onClick={onClose}
          className="text-white transition-colors hover:text-brand-red"
          aria-label="Close menu"
        >
          <X size={28} />
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex flex-col items-center justify-center gap-8 pt-20">
        {NAV_LINKS.map((link, i) => (
          <a
            key={link.href}
            href={link.href}
            onClick={(e) => {
              onNavigate(e, link.href);
              onClose();
            }}
            className="font-display text-3xl font-bold uppercase tracking-widest text-white transition-colors hover:text-brand-red"
            style={{
              transitionDelay: open ? `${(i + 1) * 100}ms` : "0ms",
              transform: open ? "translateY(0)" : "translateY(20px)",
              opacity: open ? 1 : 0,
              transition:
                "transform 0.5s ease, opacity 0.5s ease, color 0.3s ease",
            }}
          >
            {link.label}
          </a>
        ))}

        <div
          className="mt-4"
          style={{
            transitionDelay: open
              ? `${(NAV_LINKS.length + 1) * 100}ms`
              : "0ms",
            transform: open ? "translateY(0)" : "translateY(20px)",
            opacity: open ? 1 : 0,
            transition: "transform 0.5s ease, opacity 0.5s ease",
          }}
        >
          <Button
            href="#menu"
            variant="primary"
            onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
              onNavigate(e, "#menu");
              onClose();
            }}
          >
            Order Now
          </Button>
        </div>
      </div>

      {/* Social Links */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-6">
        {SOCIAL_LINKS.map((link) => (
          <a
            key={link.platform}
            href={link.url}
            className="text-white/60 transition-colors hover:text-brand-red"
            aria-label={link.platform}
            target="_blank"
            rel="noopener noreferrer"
          >
            {link.icon === "instagram" && <Instagram size={24} />}
            {link.icon === "facebook" && <Facebook size={24} />}
          </a>
        ))}
      </div>
    </div>
  );
}
