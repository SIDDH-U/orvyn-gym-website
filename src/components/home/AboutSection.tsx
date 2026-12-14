"use client";

import React, { useRef, useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useDemo } from "@/context/DemoContext";
import { Photo } from "@/components/ui/Photo";

const CYCLE_DURATION_MS = 3500;
const RING_RADIUS = 48.2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function AboutSection() {
  const { name, instaUrl } = useDemo();
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const photos = useMemo(
    () =>
      siteConfig.communityPhotos && siteConfig.communityPhotos.length > 0
        ? siteConfig.communityPhotos
        : [
            {
              id: "default",
              src: siteConfig.images.aboutCommunity,
              alt: `${name} Gym Community Training`,
              caption: "Community Training",
            },
          ],
    [name]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);

  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const imgScale = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [1, 1] : [1, 1.08]);

  // Observe viewport visibility so animations only run while in viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pause when tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Preload next image when activeIndex or viewport changes
  useEffect(() => {
    if (!isInView || photos.length <= 1) return;
    const nextIdx = (activeIndex + 1) % photos.length;
    const nextPhoto = photos[nextIdx];
    if (nextPhoto?.src) {
      const preloadImg = new window.Image();
      preloadImg.src = nextPhoto.src;
    }
  }, [activeIndex, isInView, photos]);

  // Progress ring & 3.5s photo cycle
  useEffect(() => {
    if (shouldReduceMotion || !isInView || !isTabVisible || isPaused || photos.length <= 1) {
      lastFrameRef.current = null;
      return;
    }

    let rafId: number;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const delta = now - lastFrameRef.current;
      lastFrameRef.current = now;

      elapsedRef.current += delta;
      if (elapsedRef.current >= CYCLE_DURATION_MS) {
        elapsedRef.current = 0;
        setProgress(0);
        setActiveIndex((prev) => (prev + 1) % photos.length);
      } else {
        setProgress(elapsedRef.current / CYCLE_DURATION_MS);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [shouldReduceMotion, isInView, isTabVisible, isPaused, photos.length]);

  const handleSelectPhoto = useCallback((idx: number) => {
    setActiveIndex(idx);
    elapsedRef.current = 0;
    setProgress(0);
  }, []);

  const currentPhoto = photos[activeIndex] || photos[0];
  const ringProgress = shouldReduceMotion ? 1 : progress;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - ringProgress);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative w-full py-12 md:py-[88px] bg-[#0B0C0E] overflow-hidden scroll-mt-24 sm:scroll-mt-28"
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
          
          {/* Left: Circular Photo (max width min(68vw, 280px) on mobile) */}
          <div className="lg:col-span-6 flex flex-col items-center relative">
            <div
              className="relative"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onPointerDown={() => setIsPaused(true)}
              onPointerUp={() => setIsPaused(false)}
              onPointerCancel={() => setIsPaused(false)}
            >
              {/* Outer Glow */}
              <div className="absolute inset-0 rounded-full bg-[var(--color-accent,#E4FF1A)]/10 blur-2xl pointer-events-none" />

              {/* Circular Photo Link with Animated SVG Progress Ring */}
              <a
                href={instaUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${name} community on Instagram`}
                className="group/circle relative block w-[min(68vw,280px)] h-[min(68vw,280px)] sm:w-[360px] sm:h-[360px] lg:w-[400px] lg:h-[400px] rounded-full p-2.5 sm:p-3.5 shadow-2xl transition-transform duration-300 ease-out hover:scale-[1.015] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent,#E4FF1A)]"
              >
                {/* SVG Progress Ring: dim track + bright clockwise stroke */}
                <svg
                  viewBox="0 0 100 100"
                  className="pointer-events-none absolute inset-0 h-full w-full -rotate-90 z-10"
                  aria-hidden="true"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="var(--color-accent,#E4FF1A)"
                    strokeOpacity="0.22"
                    strokeWidth="2.8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="var(--color-accent,#E4FF1A)"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>

                <div className="relative h-full w-full rounded-full overflow-hidden bg-[#15171B]">
                  <motion.div style={{ scale: imgScale }} className="relative h-full w-full">
                    <AnimatePresence mode="sync" initial={false}>
                      <motion.div
                        key={currentPhoto.id}
                        initial={shouldReduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0"
                      >
                        <Photo
                          src={currentPhoto.src}
                          alt={currentPhoto.alt || `${name} Gym Community Training`}
                          fill
                          priority={false}
                          sizes="(max-width: 640px) 280px, 400px"
                        />
                      </motion.div>
                    </AnimatePresence>
                  </motion.div>
                </div>
              </a>

              {/* Single Circular Badge with Rotating SVG Text-on-Path & Arrow */}
              <a
                href={instaUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${name} Instagram profile`}
                className="group/badge absolute -bottom-2 -right-2 sm:bottom-1 sm:right-1 z-20 flex h-20 w-20 sm:h-28 sm:w-28 items-center justify-center rounded-full bg-[#0B0C0E] border-2 border-[var(--color-accent,#E4FF1A)] shadow-2xl transition-transform duration-300 ease-out hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent,#E4FF1A)]"
              >
                <motion.svg
                  viewBox="0 0 100 100"
                  animate={shouldReduceMotion || !isInView ? { rotate: 0 } : { rotate: 360 }}
                  transition={
                    shouldReduceMotion || !isInView
                      ? { duration: 0 }
                      : { repeat: Infinity, duration: 16, ease: "linear" }
                  }
                  className="absolute inset-0 h-full w-full pointer-events-none"
                >
                  <path
                    id="badgeCirclePathRev"
                    d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
                    fill="none"
                  />
                  <text className="text-[9px] font-extrabold uppercase tracking-[0.18em] fill-white">
                    <textPath href="#badgeCirclePathRev" startOffset="0%">
                      STRONGER PEOPLE • BRIGHTER DAYS •
                    </textPath>
                  </text>
                </motion.svg>

                {/* Center Arrow */}
                <div className="relative z-10 flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[var(--color-accent,#E4FF1A)] text-[var(--color-cta-text,#0B0C0E)] shadow-md transition-transform duration-300 group-hover/badge:translate-x-0.5 group-hover/badge:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5 stroke-[2.5]" />
                </div>
              </a>
            </div>

            {/* Progress Dots under the circle */}
            {photos.length > 1 && (
              <div
                className="mt-5 flex items-center justify-center gap-2"
                role="tablist"
                aria-label="Community photos"
              >
                {photos.map((photo, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show community photo ${idx + 1}: ${photo.caption || photo.alt}`}
                      onClick={() => handleSelectPhoto(idx)}
                      className={`h-2 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-accent,#E4FF1A)] ${
                        isActive
                          ? "w-6 bg-[var(--color-accent,#E4FF1A)] shadow-[0_0_8px_var(--color-glow-sm,rgba(228,255,26,0.22))]"
                          : "w-2 bg-white/25 hover:bg-white/45"
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Content - Strict Left Alignment */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 flex flex-col items-start"
          >
            {/* Eyebrow */}
            <div className="flex items-center gap-2 mb-2 sm:mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent,#E4FF1A)]" />
              <span className="text-xs sm:text-sm font-semibold tracking-widest text-[var(--color-accent,#E4FF1A)] uppercase">
                OUR COMMUNITY
              </span>
            </div>

            {/* Headline (Max 2 lines) */}
            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight uppercase text-white leading-[0.95]">
              MORE THAN JUST A GYM.
            </h2>

            {/* ONE short sentence on mobile; secondary line on desktop */}
            <p className="mt-4 sm:mt-5 text-sm sm:text-base lg:text-lg text-[#A1A5AD] leading-relaxed">
              At{" "}
              <span suppressHydrationWarning data-demo="name">
                {name}
              </span>
              , you&apos;ll find support, discipline and a community that pushes you to be your best.
            </p>
            <p className="hidden md:block mt-2 text-base text-[#A1A5AD] leading-relaxed">
              A place to train, grow and belong with like-minded athletes.
            </p>

            {/* One Button */}
            <div className="mt-6 sm:mt-8">
              <a
                href={instaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--color-cta,#E4FF1A)] px-7 py-3 text-xs sm:text-sm font-extrabold tracking-wider uppercase text-[var(--color-cta-text,#0B0C0E)] transition-all hover:brightness-105 active:scale-[0.98] glow-yellow-sm"
              >
                <span>JOIN OUR COMMUNITY</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
