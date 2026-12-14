"use client";

import React from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useDemo } from "@/context/DemoContext";
import { GymLogo } from "@/components/ui/GymLogo";
import {
  InstagramOutlineIcon,
  YoutubeOutlineIcon,
  FacebookOutlineIcon,
  WhatsAppOutlineIcon,
  SOCIAL_BUTTON_CLASS,
} from "@/components/ui/SocialIcons";

function formatHours(value: string): string {
  return value.replace(/\s*[–—-]\s*/g, " – ").trim();
}

export function Footer() {
  const currentYear = 2026;
  const {
    name,
    city,
    phone,
    phoneRaw,
    whatsappNumber,
    insta,
    instaUrl,
    email,
    mapsUrl,
    getInternalHref,
  } = useDemo();

  return (
    <footer id="footer" className="relative border-t border-white/10 bg-[#0B0C0E] text-[#A1A5AD] pt-12 pb-24 md:pb-14">
      {/* Strict container aligned with rest of site */}
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-10">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)_minmax(0,1.45fr)_minmax(0,1fr)] md:gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)_minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10 pb-10 border-b border-white/5">
          {/* Col 1: Brand & Socials */}
          <div className="col-span-2 md:col-span-1 space-y-3.5">
            <Link href={getInternalHref("/")} className="inline-flex items-center gap-2 group">
              <GymLogo size="md" showSubtitle />
            </Link>
            <p className="text-xs text-[#A1A5AD] leading-relaxed max-w-sm">
              A premium gym for people who want more from themselves. Train harder. Live stronger.
            </p>

            {/* Social Icons: Uniform 44px buttons & 20px outline glyphs */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={instaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={SOCIAL_BUTTON_CLASS}
                aria-label={`Instagram: @${insta}`}
              >
                <InstagramOutlineIcon className="h-5 w-5" />
              </a>
              <a
                href={siteConfig.gym.socials?.youtube || "https://youtube.com"}
                target="_blank"
                rel="noopener noreferrer"
                className={SOCIAL_BUTTON_CLASS}
                aria-label="YouTube"
              >
                <YoutubeOutlineIcon className="h-5 w-5" />
              </a>
              <a
                href={siteConfig.gym.socials?.facebook || "https://facebook.com"}
                target="_blank"
                rel="noopener noreferrer"
                className={SOCIAL_BUTTON_CLASS}
                aria-label="Facebook"
              >
                <FacebookOutlineIcon className="h-5 w-5" />
              </a>
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className={SOCIAL_BUTTON_CLASS}
                aria-label="WhatsApp"
              >
                <WhatsAppOutlineIcon className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links (Matches Nav + Compare Plans) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-widest text-white uppercase">
              Quick Links
            </h4>
            <ul className="space-y-1.5 text-xs sm:text-sm">
              {siteConfig.sections.showAbout && (
                <li>
                  <Link href={getInternalHref("/#about")} className="hover:text-[var(--color-accent,#E4FF1A)] transition-colors">
                    About
                  </Link>
                </li>
              )}
              {siteConfig.sections.showPrograms && (
                <li>
                  <Link href={getInternalHref("/#programs")} className="hover:text-[var(--color-accent,#E4FF1A)] transition-colors">
                    Programs
                  </Link>
                </li>
              )}
              {siteConfig.sections.showCoaches && (
                <li>
                  <Link href={getInternalHref("/#coaches")} className="hover:text-[var(--color-accent,#E4FF1A)] transition-colors">
                    Coaches
                  </Link>
                </li>
              )}
              {siteConfig.sections.showMemberships && (
                <li>
                  <Link href={getInternalHref("/#plans")} className="hover:text-[var(--color-accent,#E4FF1A)] transition-colors">
                    Memberships
                  </Link>
                </li>
              )}
              {siteConfig.sections.showReviews && (
                <li>
                  <Link href={getInternalHref("/#reviews")} className="hover:text-[var(--color-accent,#E4FF1A)] transition-colors">
                    Reviews
                  </Link>
                </li>
              )}
              <li>
                <Link href={getInternalHref("/contact")} className="hover:text-[var(--color-accent,#E4FF1A)] transition-colors">
                  Contact
                </Link>
              </li>
              {siteConfig.sections.showMemberships && (
                <li className="pt-1">
                  <Link href={getInternalHref("/memberships")} className="text-[var(--color-accent,#E4FF1A)] hover:underline font-semibold flex items-center gap-1">
                    <span>Compare plans</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Col 3: Opening Hours (Full-width block < 640px, 2-col CSS grid with aligned times) */}
          <div className="col-span-2 sm:col-span-1 space-y-3 min-w-0">
            <h4 className="text-xs font-bold tracking-widest text-white uppercase">
              Opening Hours
            </h4>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center text-xs">
              <span className="text-gray-400 pr-4 pt-0 pb-2 sm:py-1 border-b border-white/5 sm:border-b-0">
                Mon – Fri
              </span>
              <span className="text-white font-bold whitespace-nowrap tabular-nums text-right pt-0 pb-2 sm:py-1 border-b border-white/5 sm:border-b-0">
                {formatHours(siteConfig.hours.monFri)}
              </span>

              <span className="text-gray-400 pr-4 py-2 sm:py-1 border-b border-white/5 sm:border-b-0">
                Saturday
              </span>
              <span className="text-white font-bold whitespace-nowrap tabular-nums text-right py-2 sm:py-1 border-b border-white/5 sm:border-b-0">
                {formatHours(siteConfig.hours.saturday)}
              </span>

              <span className="text-gray-400 pr-4 pt-2 pb-0 sm:py-1">
                Sunday
              </span>
              <span className="text-white font-bold whitespace-nowrap tabular-nums text-right pt-2 pb-0 sm:py-1">
                {formatHours(siteConfig.hours.sunday)}
              </span>
            </div>
          </div>

          {/* Col 4: Contact & Location */}
          <div className="col-span-2 md:col-span-1 space-y-3">
            <h4 className="text-xs font-bold tracking-widest text-white uppercase">
              Get In Touch
            </h4>
            <div className="space-y-2 text-xs sm:text-sm">
              <a
                href={`tel:${phoneRaw}`}
                className="flex items-center gap-2 text-white hover:text-[var(--color-accent,#E4FF1A)] transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-[var(--color-accent,#E4FF1A)]" />
                <span suppressHydrationWarning data-demo="phone">{phone}</span>
              </a>
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2 hover:text-[var(--color-accent,#E4FF1A)] transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-[var(--color-accent,#E4FF1A)]" />
                <span suppressHydrationWarning data-demo="email" className="truncate">{email}</span>
              </a>
              <div className="flex items-start gap-2 pt-0.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent,#E4FF1A)] mt-0.5" />
                <span suppressHydrationWarning data-demo="city" className="text-xs text-gray-300">{city}</span>
              </div>
              <div className="flex items-center gap-2 pt-0.5">
                <InstagramOutlineIcon className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent,#E4FF1A)]" />
                <a
                  href={instaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-gray-300 hover:text-[var(--color-accent,#E4FF1A)] transition-colors"
                >
                  <span suppressHydrationWarning data-demo="insta">@{insta}</span>
                </a>
              </div>
              <div className="pt-1.5">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[var(--color-accent,#E4FF1A)] hover:underline"
                >
                  <span>Open in Maps</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 text-xs text-gray-500">
          <p>© {currentYear} <span suppressHydrationWarning data-demo="name">{name}</span>. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <span className="hover:text-gray-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-gray-400 cursor-pointer">Terms & Conditions</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
