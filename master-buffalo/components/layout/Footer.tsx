import Image from "next/image";
import { Instagram, Facebook } from "lucide-react";
import { NAV_LINKS, BRAND, SOCIAL_LINKS } from "@/lib/constants";
import Marquee from "@/components/ui/Marquee";

export default function Footer() {
  return (
    <footer className="bg-brand-black">
      {/* Red Marquee Divider */}
      <div className="border-y border-white/10 bg-brand-red py-3">
        <Marquee
          speed={12}
          direction="right"
          className="text-sm font-bold uppercase tracking-[0.2em] text-white md:text-base"
        >
          <span className="mx-4">Wings</span>
          <span className="mx-2 text-white/50">&bull;</span>
          <span className="mx-4">Silog</span>
          <span className="mx-2 text-white/50">&bull;</span>
          <span className="mx-4">Shake</span>
          <span className="mx-2 text-white/50">&bull;</span>
          <span className="mx-4">Master Buffalo</span>
          <span className="mx-2 text-white/50">&bull;</span>
          <span className="mx-4">Manila&apos;s Finest</span>
          <span className="mx-2 text-white/50">&bull;</span>
        </Marquee>
      </div>

      {/* Footer Content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Logo & Brand */}
          <div className="flex flex-col items-center md:items-start">
            <Image
              src="/logo.png"
              alt="Master Buffalo"
              width={64}
              height={64}
              className="h-14 w-auto opacity-90"
            />
            <p className="mt-3 font-display text-sm font-medium uppercase tracking-widest text-white/50">
              {BRAND.tagline}
            </p>
            <p className="mt-2 text-xs text-white/30">
              {BRAND.services.join(" · ")} · {BRAND.priceRange}
            </p>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-col items-center gap-3 md:items-start">
            <h4 className="mb-1 text-xs font-semibold uppercase tracking-widest text-white/40">
              Navigation
            </h4>
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-white/70 transition-colors hover:text-brand-red"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Social Links */}
          <div className="flex flex-col items-center gap-3 md:items-start">
            <h4 className="mb-1 text-xs font-semibold uppercase tracking-widest text-white/40">
              Follow Us
            </h4>
            <div className="flex gap-4">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.platform}
                  href={link.url}
                  className="text-white/60 transition-colors hover:text-brand-red"
                  aria-label={link.platform}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.icon === "instagram" && <Instagram size={20} />}
                  {link.icon === "facebook" && <Facebook size={20} />}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10 px-4 py-6 text-center">
        <p className="text-xs text-white/30">
          &copy; {new Date().getFullYear()} Master Buffalo. All rights
          reserved.
        </p>
      </div>
    </footer>
  );
}
