"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown, Users, Clock, Dumbbell } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useModal } from "@/context/ModalContext";
import { useDemo } from "@/context/DemoContext";
import { ChalkDustCanvas } from "./ChalkDustCanvas";

export function HeroSection() {
  const { openModal } = useModal();
  const { name } = useDemo();
  const containerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [canPlayVideo, setCanPlayVideo] = useState(false);
  const [isScrolledPastCue, setIsScrolledPastCue] = useState(false);
  const [isHeroInView, setIsHeroInView] = useState(true);

  useEffect(() => {
    const connection = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
    const isSaveData = connection?.saveData;
    if (siteConfig.hero.video && !shouldReduceMotion && !isSaveData) {
      setCanPlayVideo(true);
    }
  }, [shouldReduceMotion]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolledPastCue(window.scrollY > 80);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsHeroInView(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleScrollToNext = () => {
    const nextSection = containerRef.current?.nextElementSibling as HTMLElement | null;
    if (nextSection) {
      nextSection.scrollIntoView({
        behavior: shouldReduceMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  const animateScrollCue = !shouldReduceMotion && isHeroInView && !isScrolledPastCue;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Parallax: image moves slower than text
  const bgY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? ["0%", "0%"] : ["0%", "18%"]);

  return (
    <section
      ref={containerRef}
      style={{
        marginTop: "var(--demo-h, 0px)",
        height: "calc(100svh - var(--demo-h, 0px))",
      }}
      className="relative min-h-[540px] w-full overflow-hidden bg-[#0B0C0E] flex flex-col justify-between items-center transition-all duration-300"
    >
      {/* ================= LAYER 1: HERO IMAGE (PRESERVED EXACTLY) ================= */}
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-0 z-0 overflow-hidden"
      >
        {canPlayVideo && siteConfig.hero.video ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            poster={siteConfig.images.heroDesktop}
            className="w-full h-full object-cover"
            style={{
              filter: "saturate(0.7) contrast(1.08) brightness(0.82)",
            }}
          >
            <source src={siteConfig.hero.video} type="video/mp4" />
          </video>
        ) : (
          <motion.div
            initial={{ scale: shouldReduceMotion ? 1 : 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 8, ease: "easeOut" }}
            className="relative w-full h-full"
          >
            {/* Desktop Hero Image (Landscape 16:9) */}
            <div className="hidden md:block w-full h-full relative">
              <Image
                src={siteConfig.images.heroDesktop}
                alt={`${name} Elite Athlete Training`}
                fill
                priority
                sizes="100vw"
                className="object-cover"
                style={{
                  filter: "saturate(0.7) contrast(1.08) brightness(0.82)",
                  objectPosition: siteConfig.hero.heroFocus.desktop,
                }}
              />
            </div>

            {/* Mobile Hero Image (Portrait 9:16) */}
            <div className="block md:hidden w-full h-full relative">
              <Image
                src={siteConfig.images.heroMobile}
                alt={`${name} Athlete Training`}
                fill
                priority
                sizes="100vw"
                className="object-cover"
                style={{
                  filter: "saturate(0.7) contrast(1.08) brightness(0.82)",
                  objectPosition: siteConfig.hero.heroFocus.mobile,
                }}
              />
            </div>
          </motion.div>
        )}

        {/* ================= LAYER 2: DARK GRADIENTS (PRESERVED EXACTLY) ================= */}
        {/* Desktop Gradients */}
        <div className="hidden md:block absolute inset-0 z-[1] bg-gradient-to-r from-[#0B0C0E] via-[#0B0C0E]/70 to-transparent pointer-events-none" />
        <div className="hidden md:block absolute inset-0 z-[1] bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/40 to-transparent pointer-events-none" />

        {/* Mobile Gradient */}
        <div className="block md:hidden absolute inset-0 z-[1] bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/85 via-50% to-transparent pointer-events-none" />
      </motion.div>

      {/* ================= LAYER 3: LIGHT SWEEP (CSS ONLY, POINTER-EVENTS NONE) ================= */}
      {siteConfig.hero.effects?.sweep !== false && (
        <div className="hero-sweep-container" aria-hidden="true">
          <div className="hero-sweep-element" />
        </div>
      )}

      {/* ================= LAYER 4: CHALK DUST (CANVAS, POINTER-EVENTS NONE) ================= */}
      {siteConfig.hero.effects?.chalk !== false && <ChalkDustCanvas />}

      {/* ================= LAYER 5: HERO CONTENT ================= */}

      {/* --- DESKTOP HERO CONTENT --- */}
      <div className="hidden md:flex relative z-10 mx-auto w-full max-w-[1200px] h-full flex-col justify-between items-center px-6 lg:px-8 pt-24 lg:pt-28 pb-5 text-center">
        {/* Main Hero Content Centered in Available Space */}
        <div className="w-full max-w-4xl mx-auto flex-1 min-h-0 flex flex-col items-center justify-center">
          {/* Central Text Group */}
          <div className="w-full flex flex-col items-center">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex items-center justify-center gap-2 mb-3"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-headline-accent,#DFFF00)]" />
              <span className="text-xs font-semibold tracking-widest text-[#A1A5AD] uppercase">
                {siteConfig.heroBadge}
              </span>
            </motion.div>

            {/* Headline: Single line on desktop */}
            <div className="w-full">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                className="font-display font-extrabold uppercase leading-[0.92] tracking-tight text-center text-[clamp(52px,6.2vw,86px)] lg:whitespace-nowrap drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]"
              >
                <span className="text-white">{siteConfig.heroHeadline.line1}{" "}</span>
                <span className="text-[var(--color-headline-accent,#DFFF00)]">{siteConfig.heroHeadline.line2}</span>
              </motion.h1>
            </div>

            {/* Supporting Description */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="mt-4 [@media(max-height:680px)]:mt-3 max-w-xl mx-auto text-center text-base text-[#A1A5AD] leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]"
            >
              {siteConfig.subline}
            </motion.p>
          </div>

          {/* Lower Portion: CTA + Statistics */}
          <div className="w-full flex flex-col items-center mt-7 [@media(max-height:680px)]:mt-4">
            {/* Primary CTA Button */}
            <motion.div
              id="hero-cta-desktop"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex items-center justify-center"
            >
              <button
                onClick={() => openModal()}
                className="group flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[var(--color-cta,#DFFF00)] px-8 py-3.5 text-sm font-extrabold tracking-wider uppercase text-[var(--color-cta-text,#0B0C0E)] transition-all hover:brightness-105 active:scale-[0.98] glow-yellow shadow-xl"
              >
                <span>START FREE TRIAL</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </motion.div>

            {/* Desktop Statistics: Single row with neon lime dots & subtle vertical dividers */}
            {siteConfig.sections.showStats && siteConfig.stats.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.65 }}
                className="mt-6 [@media(max-height:680px)]:mt-4 flex items-center justify-center gap-6 lg:gap-8 text-xs font-bold uppercase tracking-wider text-white"
              >
                {siteConfig.stats.slice(0, 3).map((stat, sIdx) => (
                  <React.Fragment key={stat.label}>
                    {sIdx > 0 && <span className="h-3.5 w-px bg-white/20" />}
                    <span className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-headline-accent,#DFFF00)]" />
                      {stat.value} {stat.label}
                    </span>
                  </React.Fragment>
                ))}
              </motion.div>
            )}
          </div>
        </div>

        {/* Tablet (<1024px) & Desktop (>=1024px) Scroll Cue: Reserved bottom flex slot with >= 32px clear gap above */}
        <div className="shrink-0 mt-8 flex justify-center">
          <button
            type="button"
            onClick={handleScrollToNext}
            aria-label="Scroll to next section"
            tabIndex={isScrolledPastCue ? -1 : 0}
            className={`group flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent,#E4FF1A)] rounded-full px-3 py-1 transition-all duration-300 ${
              isScrolledPastCue
                ? "opacity-0 translate-y-2 pointer-events-none"
                : "opacity-100 translate-y-0 cursor-pointer"
            }`}
          >
            {/* Tablet (768px-1023px): Mouse-wheel scroll cue */}
            <span className="flex lg:hidden flex-col items-center">
              <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--color-accent,#E4FF1A)] drop-shadow-[0_0_8px_var(--color-glow-sm,rgba(228,255,26,0.3))]">
                SCROLL
              </span>

              {/* 8px gap above mouse outline pill */}
              <span className="mt-2 relative flex h-8 w-[20px] justify-center rounded-full border border-[var(--color-accent,#E4FF1A)]/85 bg-[#0B0C0E]/55 p-1 shadow-[0_0_14px_var(--color-glow-sm,rgba(228,255,26,0.28))] transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                <motion.span
                  initial={false}
                  animate={
                    animateScrollCue
                      ? { y: [0, 12, 12], opacity: [0.25, 1, 0] }
                      : { y: 2, opacity: 0.95 }
                  }
                  transition={
                    animateScrollCue
                      ? { duration: 1.5, repeat: Infinity, ease: [0.16, 1, 0.3, 1] }
                      : { duration: 0.2 }
                  }
                  className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent,#E4FF1A)] shadow-[0_0_8px_var(--color-accent,#E4FF1A)]"
                />
              </span>

              {/* 6px gap above two bright accent chevrons */}
              <span className="mt-1.5 flex flex-col items-center -space-y-1.5" aria-hidden="true">
                <motion.span
                  initial={false}
                  animate={animateScrollCue ? { opacity: [0.45, 1, 0.45] } : { opacity: 0.9 }}
                  transition={
                    animateScrollCue
                      ? { duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: 0 }
                      : { duration: 0.2 }
                  }
                >
                  <ChevronDown className="h-4 w-4 stroke-[2.5] text-[var(--color-accent,#E4FF1A)] drop-shadow-[0_0_8px_var(--color-glow-sm,rgba(228,255,26,0.35))]" />
                </motion.span>
                <motion.span
                  initial={false}
                  animate={animateScrollCue ? { opacity: [0.45, 1, 0.45] } : { opacity: 0.7 }}
                  transition={
                    animateScrollCue
                      ? { duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: 0.28 }
                      : { duration: 0.2 }
                  }
                >
                  <ChevronDown className="h-4 w-4 stroke-[2.5] text-[var(--color-accent,#E4FF1A)] drop-shadow-[0_0_8px_var(--color-glow-sm,rgba(228,255,26,0.35))]" />
                </motion.span>
              </span>
            </span>

            {/* Desktop (>=1024px): Simple muted label + single bouncing accent chevron */}
            <span className="hidden lg:flex flex-col items-center">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#A1A5AD]">
                SCROLL
              </span>
              <ChevronDown
                className={`mt-1.5 h-4 w-4 text-[var(--color-headline-accent,#DFFF00)] ${
                  animateScrollCue ? "animate-bounce" : ""
                }`}
                aria-hidden="true"
              />
            </span>
          </button>
        </div>
      </div>

      {/* --- MOBILE HERO CONTENT (FIXED COHESIVE VERTICAL COMPOSITION) --- */}
      <div className="md:hidden relative z-10 w-full h-full flex flex-col justify-between items-center px-4 pt-[76px] pb-[88px] text-center">
        {/* Mobile Main Content: Positioned around visual center, slightly above midpoint */}
        <div className="w-full flex flex-col items-center my-auto">
          
          {/* 1. Centered Text Block: Eyebrow + Headline + Description as ONE vertically grouped block */}
          <div className="w-full max-w-[340px] xs:max-w-[360px] mx-auto flex flex-col items-center px-2">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex items-center justify-center gap-2 mb-2.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-headline-accent,#DFFF00)]" />
              <span className="text-[11px] font-semibold tracking-widest text-[#A1A5AD] uppercase">
                {siteConfig.heroBadge}
              </span>
            </motion.div>

            {/* Headline: 2 deliberate lines with comfortable 0.16em line spacing, never touching */}
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              className="font-display font-extrabold uppercase tracking-tight text-center flex flex-col items-center drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]"
            >
              <span className="text-white text-[clamp(44px,11.5vw,52px)] leading-[0.96] block whitespace-nowrap">
                {siteConfig.heroHeadline.line1}
              </span>
              <span className="text-[var(--color-headline-accent,#DFFF00)] text-[clamp(44px,11.5vw,52px)] leading-[0.96] block whitespace-nowrap mt-[0.16em]">
                {siteConfig.heroHeadline.line2}
              </span>
            </motion.h1>

            {/* Supporting Description: Compact, wrapped into 2 balanced lines */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="mt-3 [@media(max-height:660px)]:mt-2 max-w-[260px] xs:max-w-[280px] mx-auto text-xs xs:text-sm text-[#A1A5AD] leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]"
            >
              {siteConfig.subline}
            </motion.p>
          </div>

          {/* 2. Primary CTA Button (Centered beneath description with clear gap) */}
          <motion.div
            id="hero-cta-mobile"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45 }}
            className="mt-5 [@media(max-height:660px)]:mt-3.5 xs:mt-7 w-full flex justify-center"
          >
            <button
              onClick={() => openModal()}
              className="group flex min-h-[48px] w-full max-w-[280px] xs:max-w-[300px] items-center justify-center gap-2 rounded-full bg-[var(--color-cta,#DFFF00)] px-7 py-3.5 text-xs font-extrabold tracking-wider uppercase text-[var(--color-cta-text,#0B0C0E)] transition-all hover:brightness-105 active:scale-[0.98] glow-yellow shadow-xl"
            >
              <span>START FREE TRIAL</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </motion.div>

          {/* 3. Three Integrated Statistics Columns (Directly on background, no black pill) */}
          {siteConfig.sections.showStats && siteConfig.stats.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.55 }}
              className={`mt-4 [@media(max-height:660px)]:mt-3 w-full max-w-[320px] xs:max-w-[350px] mx-auto grid ${
                siteConfig.stats.length === 1 ? "grid-cols-1" : siteConfig.stats.length === 2 ? "grid-cols-2" : "grid-cols-3"
              } divide-x divide-white/10 text-center`}
            >
              {siteConfig.stats.slice(0, 3).map((stat, sIdx) => {
                const StatIcon = sIdx === 0 ? Users : sIdx === 1 ? Clock : Dumbbell;
                return (
                  <div key={stat.label} className="flex flex-col items-center px-1.5">
                    <StatIcon className="h-4 w-4 xs:h-5 xs:w-5 text-[var(--color-headline-accent,#DFFF00)] mb-1" />
                    <span className="font-display text-base xs:text-lg font-extrabold text-white leading-tight">
                      {stat.value}
                    </span>
                    <span className="text-[10px] font-bold tracking-wider text-[#A1A5AD] uppercase mt-0.5">
                      {stat.label}
                    </span>
                  </div>
                );
              })}
            </motion.div>
          )}

        </div>
      </div>

      {/* ================= MOBILE PINNED SCROLL INDICATOR (CENTERED BOTTOM, ABOVE FOLD) ================= */}
      <button
        type="button"
        onClick={handleScrollToNext}
        aria-label="Scroll to next section"
        tabIndex={isScrolledPastCue ? -1 : 0}
        className={`md:hidden group absolute left-1/2 -translate-x-1/2 bottom-[max(12px,env(safe-area-inset-bottom))] z-20 flex flex-col items-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent,#E4FF1A)] rounded-full px-3 py-1 transition-all duration-300 ${
          isScrolledPastCue
            ? "opacity-0 translate-y-2 pointer-events-none"
            : "opacity-100 translate-y-0 cursor-pointer"
        }`}
      >
        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--color-accent,#E4FF1A)]/90 drop-shadow-[0_0_8px_var(--color-glow-sm,rgba(228,255,26,0.22))]">
          SCROLL
        </span>

        {/* Mouse-style slim rounded outline pill */}
        <span className="relative flex h-7 w-[18px] sm:h-8 sm:w-[20px] justify-center rounded-full border border-[var(--color-accent,#E4FF1A)]/75 bg-[#0B0C0E]/55 p-1 shadow-[0_0_14px_var(--color-glow-sm,rgba(228,255,26,0.22))] transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
          <motion.span
            initial={false}
            animate={
              animateScrollCue
                ? { y: [0, 12, 12], opacity: [0.15, 1, 0] }
                : { y: 2, opacity: 0.9 }
            }
            transition={
              animateScrollCue
                ? { duration: 1.5, repeat: Infinity, ease: [0.16, 1, 0.3, 1] }
                : { duration: 0.2 }
            }
            className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent,#E4FF1A)] shadow-[0_0_8px_var(--color-accent,#E4FF1A)]"
          />
        </span>

        {/* Two stacked chevrons fading in sequence */}
        <span className="flex flex-col items-center -space-y-1.5" aria-hidden="true">
          <motion.span
            initial={false}
            animate={animateScrollCue ? { opacity: [0.2, 1, 0.2] } : { opacity: 0.75 }}
            transition={
              animateScrollCue
                ? { duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: 0 }
                : { duration: 0.2 }
            }
          >
            <ChevronDown className="h-3.5 w-3.5 text-[var(--color-accent,#E4FF1A)] drop-shadow-[0_0_6px_var(--color-glow-sm,rgba(228,255,26,0.22))]" />
          </motion.span>
          <motion.span
            initial={false}
            animate={animateScrollCue ? { opacity: [0.2, 1, 0.2] } : { opacity: 0.45 }}
            transition={
              animateScrollCue
                ? { duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: 0.28 }
                : { duration: 0.2 }
            }
          >
            <ChevronDown className="h-3.5 w-3.5 text-[var(--color-accent,#E4FF1A)] drop-shadow-[0_0_6px_var(--color-glow-sm,rgba(228,255,26,0.22))]" />
          </motion.span>
        </span>
      </button>

    </section>
  );
}
