"use client";

import React, { useRef, useState, useEffect, useLayoutEffect } from "react";
import { getImageProps } from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown, Users, Clock, Dumbbell, Star } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useModal } from "@/context/ModalContext";
import { ChalkDustCanvas } from "./ChalkDustCanvas";

const CHIP_CYCLE_MS = 5000;

function StatCountUp({
  target,
  reducedMotion,
}: {
  target: number;
  reducedMotion: boolean;
}) {
  const spanRef = useRef<HTMLSpanElement>(null);
  // Render real final value in initial HTML (SSR + first paint)
  const [count, setCount] = useState<number>(target);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion || hasAnimatedRef.current) return;
    const el = spanRef.current;
    if (!el) return;

    let rafId = 0;
    let fallbackTimer = 0;
    let finished = false;

    const finishToTarget = () => {
      if (finished) return;
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      setCount(target);
    };

    const startAnimation = () => {
      if (hasAnimatedRef.current || finished) return;
      hasAnimatedRef.current = true;

      // Guarantee final value within 2.5s even if rAF stalls
      fallbackTimer = window.setTimeout(finishToTarget, 2200);

      const duration = 1100;
      const start = performance.now();

      const tick = (now: number) => {
        if (finished) return;
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCount(Math.round(target * eased));

        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          finishToTarget();
        }
      };

      rafId = requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver === "undefined") {
      const t = window.setTimeout(finishToTarget, 50);
      return () => window.clearTimeout(t);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          startAnimation();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);

    const observerFallback = window.setTimeout(() => {
      observer.disconnect();
      finishToTarget();
    }, 2400);

    return () => {
      observer.disconnect();
      window.clearTimeout(observerFallback);
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, reducedMotion]);

  return <span ref={spanRef}>{reducedMotion ? target : count}</span>;
}

function renderHeroStatValue(
  stat: { value: string; numeric?: number; suffix?: string },
  reducedMotion: boolean
) {
  if (typeof stat.numeric === "number") {
    return (
      <>
        <StatCountUp target={stat.numeric} reducedMotion={reducedMotion} />
        {stat.suffix && <span>{stat.suffix}</span>}
      </>
    );
  }
  return <>{stat.value}</>;
}

function parseObjectPositionPercent(posStr: string): [number, number] {
  const parts = posStr.trim().split(/\s+/);
  const parsePart = (p: string | undefined, fallback: number) => {
    if (!p) return fallback;
    if (p === "left" || p === "top") return 0;
    if (p === "center") return 50;
    if (p === "right" || p === "bottom") return 100;
    const n = parseFloat(p);
    return Number.isFinite(n) ? n : fallback;
  };
  return [parsePart(parts[0], 50), parsePart(parts[1], 50)];
}

function getPhotoAnchoredChipStyle(
  chip: { x?: number; y?: number; align?: "left" | "center" | "right" },
  containerWidth: number,
  containerHeight: number,
  imgNaturalWidth: number,
  imgNaturalHeight: number,
  focalPointStr: string
): React.CSSProperties {
  const xPct = (chip.x ?? 50) / 100;
  const yPct = (chip.y ?? 50) / 100;
  const [oxPct, oyPct] = parseObjectPositionPercent(focalPointStr);
  const transform =
    chip.align === "center"
      ? "translate3d(-50%, -50%, 0)"
      : chip.align === "right"
        ? "translate3d(-100%, -50%, 0)"
        : "translate3d(0, -50%, 0)";

  if (
    containerWidth <= 0 ||
    containerHeight <= 0 ||
    imgNaturalWidth <= 0 ||
    imgNaturalHeight <= 0
  ) {
    return {
      left: `${chip.x ?? 50}%`,
      top: `${chip.y ?? 50}%`,
      transform,
    };
  }

  const scale = Math.max(
    containerWidth / imgNaturalWidth,
    containerHeight / imgNaturalHeight
  );
  const renderedWidth = imgNaturalWidth * scale;
  const renderedHeight = imgNaturalHeight * scale;
  const offsetX = (containerWidth - renderedWidth) * (oxPct / 100);
  const offsetY = (containerHeight - renderedHeight) * (oyPct / 100);

  return {
    left: `${offsetX + xPct * renderedWidth}px`,
    top: `${offsetY + yPct * renderedHeight}px`,
    transform,
  };
}

function LiveChipPill({
  message,
  shouldReduceMotion,
}: {
  message: string;
  shouldReduceMotion: boolean;
}) {
  const measureRef = useRef<HTMLSpanElement>(null);
  const [textWidth, setTextWidth] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (measureRef.current) {
      setTextWidth(Math.ceil(measureRef.current.getBoundingClientRect().width));
    }
  }, [message]);

  return (
    <div
      className={`hero-glass-chip inline-flex items-center gap-2 rounded-full ${
        shouldReduceMotion ? "" : "hero-chip-drift"
      }`}
    >
      <span className="relative flex h-1.5 w-1.5 md:h-[7px] md:w-[7px] shrink-0 items-center justify-center">
        {!shouldReduceMotion && (
          <span className="hero-dot-pulse absolute inline-flex h-full w-full rounded-full bg-[#E5FF1A]" />
        )}
        <span
          className="relative inline-flex h-1.5 w-1.5 md:h-[7px] md:w-[7px] rounded-full bg-[#E5FF1A]"
          style={{ boxShadow: "0 0 8px rgba(229, 255, 26, 0.8)" }}
        />
      </span>

      {/* Hidden single-line measurer inside .hero-glass-chip so font metrics match */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 invisible whitespace-nowrap leading-none"
      >
        {message}
      </span>

      <motion.div
        animate={textWidth !== null ? { width: textWidth } : undefined}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.3,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative overflow-hidden h-[14px] md:h-[18px] flex items-center"
        style={textWidth === null ? { width: "auto" } : undefined}
      >
        <AnimatePresence mode="sync" initial={false}>
          <motion.span
            key={message}
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={
              shouldReduceMotion
                ? undefined
                : { opacity: 0, position: "absolute", left: 0 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.28,
              ease: "easeInOut",
            }}
            className="block whitespace-nowrap leading-none text-white"
          >
            {message}
          </motion.span>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function RatingChipPill({
  text,
  shouldReduceMotion,
}: {
  text: string;
  shouldReduceMotion: boolean;
}) {
  return (
    <div
      style={{
        animationDelay: shouldReduceMotion ? undefined : "-4s",
      }}
      className={`hero-glass-chip inline-flex items-center gap-1.5 md:gap-2 rounded-full ${
        shouldReduceMotion ? "" : "hero-chip-drift"
      }`}
    >
      <Star
        className="h-3 w-3 md:h-3.5 md:w-3.5 shrink-0 fill-[#E5FF1A] text-[#E5FF1A]"
        style={{ filter: "drop-shadow(0 0 6px rgba(229, 255, 26, 0.5))" }}
        aria-hidden="true"
      />
      <span className="whitespace-nowrap leading-[14px] md:leading-[18px] uppercase text-white">
        {text}
      </span>
    </div>
  );
}

export function HeroSection() {
  const { openModal } = useModal();
  const shouldReduceMotion = useReducedMotion() ?? false;

  const heroConfig = siteConfig.hero;
  const liveMessages = siteConfig.heroChips.liveMessages;
  const desktopSrc = heroConfig.image;
  const mobileSrc = heroConfig.imageMobile || heroConfig.image;

  const containerRef = useRef<HTMLElement>(null);
  const photoLayerRef = useRef<HTMLDivElement>(null);

  const [liveMsgIndex, setLiveMsgIndex] = useState(0);
  const [isScrolledPastCue, setIsScrolledPastCue] = useState(false);
  const [isHeroInView, setIsHeroInView] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [photoBoxSize, setPhotoBoxSize] = useState({ width: 0, height: 0 });
  const [naturalSize, setNaturalSize] = useState({ width: 1920, height: 1080 });

  // Measure photo container for photo-relative desktop chip anchoring
  useLayoutEffect(() => {
    const el = photoLayerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setPhotoBoxSize((prev) =>
        prev.width === rect.width && prev.height === rect.height
          ? prev
          : { width: rect.width, height: rect.height }
      );
    };

    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Track scroll for desktop scroll cue fade
  useEffect(() => {
    const handleScroll = () => setIsScrolledPastCue(window.scrollY > 80);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Track hero visibility
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsHeroInView(entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Track tab visibility
  useEffect(() => {
    const handleVisibility = () => setIsTabHidden(document.hidden);
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Cycle Chip 1 messages every ~5s
  useEffect(() => {
    if (liveMessages.length <= 1 || isTabHidden) return;
    const id = window.setInterval(() => {
      setLiveMsgIndex((prev) => (prev + 1) % liveMessages.length);
    }, CHIP_CYCLE_MS);
    return () => window.clearInterval(id);
  }, [liveMessages.length, isTabHidden]);

  const handleScrollToNext = () => {
    const nextSection = containerRef.current?.nextElementSibling as HTMLElement | null;
    if (nextSection) {
      nextSection.scrollIntoView({
        behavior: shouldReduceMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  const statsToRender = siteConfig.sections.showStats
    ? siteConfig.stats.slice(0, 3)
    : [];

  const liveMessage = liveMessages[liveMsgIndex] || "";
  const desktopLiveAnchor = heroConfig.chips.desktop.live;
  const desktopRatingAnchor = heroConfig.chips.desktop.rating;
  const ratingGapMin = desktopRatingAnchor.minGapPx ?? 32;
  const ratingGapMax = desktopRatingAnchor.gapPx ?? 56;
  const isHeroPaused = !isHeroInView || isTabHidden;

  const desktopLivePhotoStyle =
    desktopLiveAnchor.anchor === "photo"
      ? getPhotoAnchoredChipStyle(
          desktopLiveAnchor,
          photoBoxSize.width,
          photoBoxSize.height,
          naturalSize.width,
          naturalSize.height,
          heroConfig.focalPoint.desktop
        )
      : undefined;

  const desktopRatingPhotoStyle =
    desktopRatingAnchor.anchor === "photo"
      ? getPhotoAnchoredChipStyle(
          desktopRatingAnchor,
          photoBoxSize.width,
          photoBoxSize.height,
          naturalSize.width,
          naturalSize.height,
          heroConfig.focalPoint.desktop
        )
      : undefined;

  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({
    alt: heroConfig.alt,
    width: 1920,
    height: 1080,
    quality: 75,
    sizes: "100vw",
    src: desktopSrc,
  });

  const {
    props: { srcSet: mobileSrcSet, src: mobileImgFallback },
  } = getImageProps({
    alt: heroConfig.alt,
    width: 900,
    height: 1080,
    quality: 75,
    sizes: "100vw",
    src: mobileSrc,
  });

  return (
    <section
      ref={containerRef}
      aria-label={`${siteConfig.name} Hero`}
      style={{
        marginTop: "var(--demo-h, 0px)",
        minHeight: "calc(100svh - var(--demo-h, 0px))",
      }}
      className={`relative w-full h-auto md:h-[calc(100svh-var(--demo-h,0px))] overflow-x-clip md:overflow-hidden bg-[#0B0B0D] flex flex-col md:justify-between select-none ${
        isHeroPaused ? "hero-animations-paused" : ""
      }`}
    >
      {/* ================= LAYER 1: FULL-BLEED HERO PHOTO + GRADE + KEN BURNS ================= */}
      <div ref={photoLayerRef} className="absolute inset-0 z-0 overflow-hidden bg-[#0B0B0D]">
        <div
          style={{ transformOrigin: "70% 0%" }}
          className={`relative w-full h-full ${
            shouldReduceMotion ? "" : "hero-ken-burns"
          }`}
        >
          <picture className="block relative w-full h-full">
            <source media="(min-width: 768px)" srcSet={desktopSrcSet} sizes="100vw" />
            <source media="(max-width: 767px)" srcSet={mobileSrcSet} sizes="100vw" />
            <img
              src={mobileImgFallback}
              alt={heroConfig.alt}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              onLoad={(e) => {
                const imgEl = e.currentTarget;
                if (imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0 && window.innerWidth >= 768) {
                  setNaturalSize({
                    width: imgEl.naturalWidth,
                    height: imgEl.naturalHeight,
                  });
                }
              }}
              className="hero-bg-img absolute inset-0 w-full h-full object-cover"
              style={{
                filter: "brightness(1.1) contrast(1.08) saturate(0.95)",
                ["--hero-focus-desktop" as string]: heroConfig.focalPoint.desktop,
                ["--hero-focus-mobile" as string]: heroConfig.focalPoint.mobile,
              }}
            />
          </picture>
        </div>

        {/* ================= LAYER 2: OVERLAY STACK ================= */}
        {/* Desktop: dark gradient ONLY on left side where text sits + top vignette + bottom seamless blend into #0B0B0D */}
        <div
          className="hidden md:block absolute inset-y-0 left-0 w-[64%] z-[2] pointer-events-none"
          style={{
            background:
              "linear-gradient(to right, rgba(11,12,14,0.94) 0%, rgba(11,12,14,0.82) 34%, rgba(11,12,14,0.42) 68%, transparent 100%)",
          }}
        />
        <div className="hidden md:block absolute inset-x-0 top-0 h-24 z-[2] bg-gradient-to-b from-[#0B0B0D]/55 to-transparent pointer-events-none" />
        <div
          className="hidden md:block absolute inset-x-0 bottom-0 h-32 z-[2] pointer-events-none"
          style={{
            background:
              "linear-gradient(to top, #0B0B0D 0%, rgba(11,11,13,0.72) 45%, transparent 100%)",
          }}
        />

        {/* Soft #E5FF1A radial glow (~10% opacity) opposite text on desktop */}
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 z-[2] pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 55% 65% at 80% 42%, rgba(229, 255, 26, 0.10) 0%, transparent 72%)",
          }}
        />

        {/* Mobile: light even dim over whole photo + subtle dark gradient (max 80px) under navbar */}
        <div
          aria-hidden="true"
          className="block md:hidden absolute inset-0 z-[2] pointer-events-none"
          style={{ backgroundColor: "rgba(11, 11, 13, 0.35)" }}
        />
        <div
          aria-hidden="true"
          className="block md:hidden absolute inset-x-0 top-0 h-20 z-[2] pointer-events-none"
          style={{
            background:
              "linear-gradient(to bottom, rgba(11, 11, 13, 0.55) 0%, transparent 100%)",
          }}
        />

        {/* Subtle ~3% film grain over hero photo */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2] pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
      </div>

      {/* DESKTOP PHOTO-ANCHORED GLASS CHIPS */}
      {(desktopLiveAnchor.anchor === "photo" || desktopRatingAnchor.anchor === "photo") && (
        <div className="hidden md:block absolute inset-0 z-20 pointer-events-none">
          {desktopLiveAnchor.anchor === "photo" && desktopLivePhotoStyle && (
            <div
              data-hero-chip="desktop-live"
              style={desktopLivePhotoStyle}
              className="absolute"
            >
              <LiveChipPill message={liveMessage} shouldReduceMotion={shouldReduceMotion} />
            </div>
          )}

          {desktopRatingAnchor.anchor === "photo" && desktopRatingPhotoStyle && (
            <div
              data-hero-chip="desktop-rating"
              style={desktopRatingPhotoStyle}
              className="absolute"
            >
              <RatingChipPill
                text={siteConfig.heroChips.ratingText}
                shouldReduceMotion={shouldReduceMotion}
              />
            </div>
          )}
        </div>
      )}

      {/* MOBILE FLOATING GLASS CHIPS (aligned with navbar edges, ~27% and ~35% viewport height) */}
      <div className="md:hidden absolute inset-0 z-20 pointer-events-none">
        <div
          data-hero-chip="mobile-live"
          style={{
            top: `calc(${heroConfig.chips.mobile.live.y}svh - var(--demo-h, 0px))`,
            transform: "translate3d(0, -50%, 0)",
          }}
          className="absolute left-4 sm:left-6"
        >
          <LiveChipPill message={liveMessage} shouldReduceMotion={shouldReduceMotion} />
        </div>

        <div
          data-hero-chip="mobile-rating"
          style={{
            top: `calc(${heroConfig.chips.mobile.rating.y}svh - var(--demo-h, 0px))`,
            transform: "translate3d(0, -50%, 0)",
          }}
          className="absolute right-4 sm:right-6"
        >
          <RatingChipPill
            text={siteConfig.heroChips.ratingText}
            shouldReduceMotion={shouldReduceMotion}
          />
        </div>
      </div>

      {/* ================= LAYER 3: DIAGONAL LIGHT SWEEP (~7s) ================= */}
      {heroConfig && siteConfig.hero.effects?.sweep !== false && !shouldReduceMotion && (
        <div className="hero-sweep-container" aria-hidden="true">
          <div className="hero-sweep-element" />
        </div>
      )}

      {/* ================= LAYER 4: CHALK DUST PARTICLES ================= */}
      {siteConfig.hero.effects?.chalk !== false && !shouldReduceMotion && (
        <ChalkDustCanvas />
      )}

      {/* ================= LAYER 5A: DESKTOP HERO CONTENT (ANCHORED CHIPS) ================= */}
      <div className="hidden md:flex relative z-10 mx-auto w-full max-w-[1200px] h-full flex-col justify-between px-6 lg:px-7 pt-20 pb-12">
        {/* Left-aligned, vertically centered text block */}
        <div className="flex-1 min-h-0 w-full flex flex-col justify-center items-start">
          {/* Eyebrow + Anchored Top Chip (right edge aligned with JOIN NOW, vertical center aligned with eyebrow) */}
          <div className="relative w-full flex items-center justify-between mb-3.5">
            <div
              data-hero-protected="desktop-eyebrow"
              className="flex items-center gap-2.5"
            >
              <span className="h-2 w-2 rounded-full bg-[var(--color-headline-accent,#E5FF1A)]" />
              <span className="text-xs lg:text-[13px] font-semibold tracking-[0.2em] text-[#C8CCD4] uppercase">
                {siteConfig.heroBadge}
              </span>
            </div>

            {heroConfig.chips.desktop.live.anchor === "navbar-right-eyebrow" && (
              <div
                data-hero-chip="desktop-live"
                className="pointer-events-none shrink-0"
              >
                <LiveChipPill message={liveMessage} shouldReduceMotion={shouldReduceMotion} />
              </div>
            )}
          </div>

          {/* 2-line Headline */}
          <h1
            data-hero-protected="desktop-headline"
            style={{ fontSize: "clamp(3.25rem, 6.6vw, 7.5rem)" }}
            className="font-display font-extrabold uppercase leading-[0.95] tracking-tight text-left drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]"
          >
            <span className="block overflow-hidden">
              <motion.span
                initial={shouldReduceMotion ? false : { y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0 }}
                className="block text-white whitespace-nowrap"
              >
                {siteConfig.heroHeadline.line1}
              </motion.span>
            </span>
            <span className="block overflow-hidden mt-[0.04em]">
              <motion.span
                initial={shouldReduceMotion ? false : { y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
                className="block text-[var(--color-headline-accent,#E5FF1A)] whitespace-nowrap"
              >
                {siteConfig.heroHeadline.line2}
              </motion.span>
            </span>
          </h1>

          {/* Subtext */}
          <p
            data-hero-protected="desktop-subtext"
            style={{ fontSize: "clamp(1.05rem, 1.35vw, 1.4rem)" }}
            className="mt-4 max-w-[34ch] text-left text-[#C4C8D0] leading-[1.45] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]"
          >
            {siteConfig.subline}
          </p>

          {/* CTA */}
          <div data-hero-protected="desktop-cta" className="mt-6">
            <button
              type="button"
              onClick={() => openModal()}
              className="group relative overflow-hidden inline-flex min-h-[56px] lg:min-h-[60px] items-center justify-center gap-3 rounded-full bg-[var(--color-cta,#E5FF1A)] px-9 py-3.5 text-sm lg:text-[15px] font-extrabold tracking-wider uppercase text-[var(--color-cta-text,#0B0C0E)] transition-transform duration-200 hover:brightness-105 active:scale-[0.98] glow-yellow shadow-xl cursor-pointer"
            >
              {!shouldReduceMotion && (
                <span
                  aria-hidden="true"
                  className="hero-cta-shine pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                />
              )}
              <span className="relative z-10">{siteConfig.heroCtaText}</span>
              <ArrowRight className="relative z-10 h-4 w-4 lg:h-[18px] lg:w-[18px] transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          {/* Stats Row + Anchored Reviews Chip (same horizontal line, vertically centred, ~56px gap down to min 32px) */}
          <div className="mt-7 flex items-center">
            {statsToRender.length > 0 && (
              <div
                data-hero-protected="desktop-stats"
                className="flex items-stretch divide-x divide-white/15"
              >
                {statsToRender.map((stat, sIdx) => {
                  const StatIcon = sIdx === 0 ? Users : sIdx === 1 ? Clock : Dumbbell;
                  return (
                    <div
                      key={stat.label}
                      className={`flex flex-col items-center text-center ${sIdx === 0 ? "pr-6 lg:pr-8" : "px-6 lg:px-8"
                        }`}
                    >
                      <StatIcon
                        className="h-[18px] w-[18px] text-[var(--color-headline-accent,#E5FF1A)] mb-1"
                        aria-hidden="true"
                      />
                      <span
                        style={{ fontSize: "clamp(1.35rem, 1.85vw, 1.9rem)" }}
                        className="font-display font-extrabold text-white leading-tight whitespace-nowrap"
                      >
                        {renderHeroStatValue(stat, shouldReduceMotion)}
                      </span>
                      <span
                        style={{ fontSize: "clamp(0.68rem, 0.78vw, 0.82rem)" }}
                        className="font-bold tracking-wider text-[#B0B4BC] uppercase mt-0.5 whitespace-nowrap"
                      >
                        {stat.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {desktopRatingAnchor.anchor === "stats-right" && (
              <div
                data-hero-chip="desktop-rating"
                style={{
                  marginLeft: `clamp(${ratingGapMin}px, calc(12vw - 108px), ${ratingGapMax}px)`,
                }}
                className="pointer-events-none shrink-0"
              >
                <RatingChipPill
                  text={siteConfig.heroChips.ratingText}
                  shouldReduceMotion={shouldReduceMotion}
                />
              </div>
            )}
          </div>
        </div>

        {/* Desktop Bottom Edge: Simple SCROLL label with one chevron alone at bottom centre */}
        <div className="relative shrink-0 h-11 flex items-center justify-center">
          <button
            data-hero-protected="desktop-scroll"
            type="button"
            onClick={handleScrollToNext}
            aria-label="Scroll to next section"
            tabIndex={isScrolledPastCue ? -1 : 0}
            className={`flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent,#E5FF1A)] rounded-full px-3 py-1 transition-all duration-300 ${isScrolledPastCue
              ? "opacity-0 translate-y-2 pointer-events-none"
              : "opacity-100 translate-y-0 cursor-pointer"
              }`}
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--color-headline-accent,#E5FF1A)]">
              SCROLL
            </span>
            <ChevronDown
              className={`mt-0.5 h-4 w-4 text-[var(--color-headline-accent,#E5FF1A)] ${!shouldReduceMotion && isHeroInView && !isScrolledPastCue
                ? "hero-chevron-float"
                : ""
                }`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* ================= LAYER 5B: MOBILE HERO CONTENT ================= */}
      <div className="md:hidden relative z-10 w-full flex-1 flex flex-col items-center justify-end text-center">
        {/* Upper text block with soft extra dim behind text zone only */}
        <div className="relative z-20 w-full px-5 flex flex-col items-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-11 bottom-6 inset-x-0 z-0"
            style={{
              background:
                "linear-gradient(to bottom, transparent 0%, rgba(11, 11, 13, 0.24) 24%, rgba(11, 11, 13, 0.24) 76%, transparent 100%)",
            }}
          />

          <div className="relative z-10 w-full max-w-[390px] flex flex-col items-center">
            {/* 1. Eyebrow (0.75rem, tracking 0.2em, pure #FFFFFF, weight 700) */}
            <div
              data-hero-protected="mobile-eyebrow"
              className="flex items-center justify-center gap-2"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-headline-accent,#E5FF1A)]" />
              <span
                style={{
                  color: "#FFFFFF",
                  fontWeight: 700,
                  textShadow:
                    "0 1px 2px rgba(0,0,0,0.9), 0 2px 12px rgba(0,0,0,0.7)",
                }}
                className="text-[0.75rem] tracking-[0.2em] uppercase leading-none"
              >
                {siteConfig.heroBadge}
              </span>
            </div>

            {/* 2. 2-line Headline: clamp(2.25rem, min(10.5vw, 5.2svh), 3.25rem), line-height 0.95 */}
            <h1
              data-hero-protected="mobile-headline"
              style={{
                fontSize: "clamp(2.25rem, min(10.5vw, 5.2svh), 3.25rem)",
                textShadow: "0 2px 16px rgba(0, 0, 0, 0.72)",
              }}
              className="mt-[12px] font-display font-extrabold uppercase leading-[0.95] tracking-tight text-center"
            >
              <span className="block overflow-hidden">
                <motion.span
                  initial={shouldReduceMotion ? false : { y: "105%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0 }}
                  className="block text-white whitespace-nowrap"
                >
                  {siteConfig.heroHeadline.line1}
                </motion.span>
              </span>
              <span className="block overflow-hidden mt-[0.06em]">
                <motion.span
                  initial={shouldReduceMotion ? false : { y: "105%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
                  className="block text-[var(--color-headline-accent,#E5FF1A)] whitespace-nowrap"
                >
                  {siteConfig.heroHeadline.line2}
                </motion.span>
              </span>
            </h1>

            {/* 3. Subtext (0.97rem, line-height 1.5, rgba(255,255,255,0.88), max-w 30ch) */}
            <p
              data-hero-protected="mobile-subtext"
              style={{
                color: "rgba(255, 255, 255, 0.88)",
                textShadow: "0 1px 10px rgba(0, 0, 0, 0.82)",
              }}
              className="mt-[14px] max-w-[30ch] mx-auto text-[0.97rem] leading-[1.5]"
            >
              {siteConfig.subline}
            </p>
          </div>
        </div>

        {/* Bottom block: gradient starts transparent 56px ABOVE CTA top edge and reaches solid #0B0B0D at 65% */}
        <div
          style={{
            background: "linear-gradient(to bottom, transparent 0%, #0B0B0D 65%)",
          }}
          className="relative z-10 -mt-[36px] pt-[56px] w-full flex flex-col items-center px-5 pb-[max(56px,calc(14px+env(safe-area-inset-bottom)))] [@media(max-height:760px)]:pb-[max(34px,calc(14px+env(safe-area-inset-bottom)))]"
        >
          <div className="w-full max-w-[390px] flex flex-col items-center">
            {/* 4. Full-width CTA (height 54px, font-size 1rem) */}
            <div
              id="hero-cta"
              data-hero-protected="mobile-cta"
              className="w-full"
            >
              <button
                type="button"
                onClick={() => openModal()}
                className="group relative overflow-hidden flex w-full h-[54px] items-center justify-center gap-2 rounded-full bg-[var(--color-cta,#E5FF1A)] px-6 text-[1rem] font-extrabold tracking-wider uppercase text-[var(--color-cta-text,#0B0C0E)] transition-transform duration-200 hover:brightness-105 active:scale-[0.98] glow-yellow shadow-xl cursor-pointer"
              >
                {!shouldReduceMotion && (
                  <span
                    aria-hidden="true"
                    className="hero-cta-shine pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                  />
                )}
                <span className="relative z-10">{siteConfig.heroCtaText}</span>
                <ArrowRight className="relative z-10 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            {/* 5. Stats Row (numbers 1.375rem, labels 0.6875rem tracking 0.08em, icons 18px) */}
            {statsToRender.length > 0 && (
              <div
                data-hero-protected="mobile-stats"
                className={`mt-[18px] w-full grid ${statsToRender.length === 1
                  ? "grid-cols-1"
                  : statsToRender.length === 2
                    ? "grid-cols-2"
                    : "grid-cols-3"
                  } divide-x divide-white/15 text-center`}
              >
                {statsToRender.map((stat, sIdx) => {
                  const StatIcon = sIdx === 0 ? Users : sIdx === 1 ? Clock : Dumbbell;
                  return (
                    <div key={stat.label} className="flex flex-col items-center px-1.5">
                      <StatIcon
                        className="h-[18px] w-[18px] text-[var(--color-headline-accent,#E5FF1A)] mb-0.5"
                        aria-hidden="true"
                      />
                      <span className="font-display text-[1.375rem] font-extrabold text-white leading-tight whitespace-nowrap">
                        {renderHeroStatValue(stat, shouldReduceMotion)}
                      </span>
                      <span className="text-[0.6875rem] font-bold tracking-[0.08em] text-[#A1A5AD] uppercase mt-0.5 whitespace-nowrap">
                        {stat.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
