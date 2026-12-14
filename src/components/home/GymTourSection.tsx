"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { siteConfig, GymTourCategory, GymTourItem } from "@/config/site";
import { useModal } from "@/context/ModalContext";

const AUTO_ADVANCE_MS = 4000;

function formatCounter(index: number, total: number): string {
  return `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
}

function getVideoEmbedInfo(url: string): { type: "iframe" | "video"; src: string } {
  const trimmed = url.trim();
  const ytWatchMatch = trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
  if (ytWatchMatch) {
    return {
      type: "iframe",
      src: `https://www.youtube.com/embed/${ytWatchMatch[1]}?autoplay=1&rel=0`,
    };
  }
  const vimeoMatch = trimmed.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) {
    return {
      type: "iframe",
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
    };
  }
  if (trimmed.includes("youtube.com/embed/") || trimmed.includes("player.vimeo.com/")) {
    return { type: "iframe", src: trimmed };
  }
  return { type: "video", src: trimmed };
}

export function GymTourSection() {
  const { openModal } = useModal();
  const shouldReduceMotion = useReducedMotion();

  const items: GymTourItem[] = useMemo(() => siteConfig.gymTour || [], []);
  const categories: GymTourCategory[] = useMemo(
    () =>
      siteConfig.gymTourCategories || [
        "Training Floor",
        "Cardio",
        "Strength Zone",
        "Studio",
        "Locker & Recovery",
      ],
    []
  );
  const videoUrl = siteConfig.gymTourVideoUrl?.trim() || "";

  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobilePaused, setIsMobilePaused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const tabListRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isUserScrollingRef = useRef(false);
  const hasPlayedTabNudgeRef = useRef(false);

  const [tabScrollState, setTabScrollState] = useState({
    canScrollLeft: false,
    canScrollRight: false,
  });

  const safeIndex = Math.min(activeIndex, Math.max(0, items.length - 1));
  const activeItem = items[safeIndex] || items[0];
  const activeCategory = activeItem?.category || categories[0];

  const updateTabScrollState = useCallback(() => {
    const el = tabListRef.current;
    if (!el) return;
    const hasOverflow = el.scrollWidth > el.clientWidth + 2;
    if (!hasOverflow) {
      setTabScrollState((prev) =>
        prev.canScrollLeft || prev.canScrollRight
          ? { canScrollLeft: false, canScrollRight: false }
          : prev
      );
      return;
    }
    const canLeft = el.scrollLeft > 4;
    const canRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setTabScrollState((prev) =>
      prev.canScrollLeft === canLeft && prev.canScrollRight === canRight
        ? prev
        : { canScrollLeft: canLeft, canScrollRight: canRight }
    );
  }, []);

  // Measure tab overflow on mount and resize
  useEffect(() => {
    const el = tabListRef.current;
    if (!el) return;
    const rafId = requestAnimationFrame(updateTabScrollState);
    const resizeObserver = new ResizeObserver(updateTabScrollState);
    resizeObserver.observe(el);
    window.addEventListener("resize", updateTabScrollState);
    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateTabScrollState);
    };
  }, [updateTabScrollState, categories.length]);

  // Smooth-scroll active tab into view when selected or auto-advanced
  useEffect(() => {
    const container = tabListRef.current;
    const catIdx = categories.indexOf(activeCategory);
    const activeBtn = catIdx >= 0 ? tabButtonRefs.current[catIdx] : null;
    if (!container || !activeBtn) return;
    if (container.scrollWidth <= container.clientWidth + 2) return;

    const targetLeft = activeBtn.offsetLeft - (container.clientWidth - activeBtn.offsetWidth) / 2;
    const maxScroll = container.scrollWidth - container.clientWidth;
    container.scrollTo({
      left: Math.max(0, Math.min(targetLeft, maxScroll)),
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  }, [activeCategory, categories, shouldReduceMotion]);

  // First-view nudge hint on touch devices (once per page load, skipped when reduced-motion is active)
  useEffect(() => {
    if (!isInView || shouldReduceMotion || hasPlayedTabNudgeRef.current) return;
    const el = tabListRef.current;
    if (!el) return;
    const isTouchDevice =
      window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
    if (!isTouchDevice) return;
    if (el.scrollWidth <= el.clientWidth + 8 || el.scrollLeft > 4) return;

    hasPlayedTabNudgeRef.current = true;
    let cancelled = false;
    let rafId = 0;

    const cancelNudge = () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
    el.addEventListener("touchstart", cancelNudge, { passive: true, once: true });
    el.addEventListener("pointerdown", cancelNudge, { passive: true, once: true });

    const maxNudge = Math.min(40, el.scrollWidth - el.clientWidth);
    const halfDuration = 400; // ~0.8s total (out + back)
    const startTime = performance.now();

    const step = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      if (elapsed <= halfDuration) {
        const t = elapsed / halfDuration;
        const easeOut = 1 - Math.pow(1 - t, 3);
        el.scrollLeft = maxNudge * easeOut;
        rafId = requestAnimationFrame(step);
      } else if (elapsed <= halfDuration * 2) {
        const t = (elapsed - halfDuration) / halfDuration;
        const easeOut = 1 - Math.pow(1 - t, 3);
        el.scrollLeft = maxNudge * (1 - easeOut);
        rafId = requestAnimationFrame(step);
      } else {
        el.scrollLeft = 0;
        updateTabScrollState();
      }
    };

    const delayTimer = setTimeout(() => {
      if (!cancelled) rafId = requestAnimationFrame(step);
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(delayTimer);
      if (rafId) cancelAnimationFrame(rafId);
      el.removeEventListener("touchstart", cancelNudge);
      el.removeEventListener("pointerdown", cancelNudge);
    };
  }, [isInView, shouldReduceMotion, updateTabScrollState]);

  const scrollTabsBy = (direction: -1 | 1) => {
    const el = tabListRef.current;
    if (!el) return;
    const stepPx = Math.max(140, Math.round(el.clientWidth * 0.48));
    el.scrollBy({
      left: direction * stepPx,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  };

  // Observe section in viewport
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

  // Track page visibility
  useEffect(() => {
    const onVisibility = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Preload adjacent image when active slide changes while in view
  useEffect(() => {
    if (!isInView || items.length <= 1) return;
    const nextItem = items[(safeIndex + 1) % items.length];
    if (nextItem?.image) {
      const img = new window.Image();
      img.src = nextItem.image;
    }
  }, [isInView, safeIndex, items]);

  // Close video lightbox on Escape & lock scroll
  useEffect(() => {
    if (!isVideoOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsVideoOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [isVideoOpen]);

  const scrollMobileToIndex = useCallback(
    (index: number) => {
      const container = mobileScrollRef.current;
      if (!container) return;
      const cards = container.querySelectorAll<HTMLElement>(".tour-mobile-card");
      const target = cards[index];
      if (!target) return;
      container.scrollTo({
        left: target.offsetLeft,
        behavior: shouldReduceMotion ? "auto" : "smooth",
      });
    },
    [shouldReduceMotion]
  );

  const pauseAndScheduleResume = useCallback(() => {
    setIsMobilePaused(true);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      isUserScrollingRef.current = false;
      setIsMobilePaused(false);
    }, 5000);
  }, [setIsMobilePaused]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  // Mobile auto-advance every ~4s when visible, in viewport, not paused, and motion allowed
  useEffect(() => {
    if (
      shouldReduceMotion ||
      !isInView ||
      !isTabVisible ||
      isMobilePaused ||
      isVideoOpen ||
      items.length <= 1
    ) {
      return;
    }

    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % items.length;
        scrollMobileToIndex(next);
        return next;
      });
    }, AUTO_ADVANCE_MS);

    return () => clearInterval(timer);
  }, [
    shouldReduceMotion,
    isInView,
    isTabVisible,
    isMobilePaused,
    isVideoOpen,
    items.length,
    scrollMobileToIndex,
  ]);

  const handleMobileScroll = useCallback(() => {
    const container = mobileScrollRef.current;
    if (!container) return;
    const cards = container.querySelectorAll<HTMLElement>(".tour-mobile-card");
    if (!cards.length) return;

    const center = container.scrollLeft + container.clientWidth / 2;
    let closest = 0;
    let minDistance = Infinity;

    cards.forEach((card, idx) => {
      const cardCenter = card.offsetLeft + card.clientWidth / 2;
      const dist = Math.abs(center - cardCenter);
      if (dist < minDistance) {
        minDistance = dist;
        closest = idx;
      }
    });

    setActiveIndex(closest);
  }, []);

  const handleSelectIndex = useCallback(
    (index: number, fromMobile = false) => {
      setActiveIndex(index);
      if (fromMobile) {
        pauseAndScheduleResume();
        scrollMobileToIndex(index);
      } else {
        scrollMobileToIndex(index);
      }
    },
    [pauseAndScheduleResume, scrollMobileToIndex]
  );

  const handleSelectCategory = (category: GymTourCategory) => {
    const matchIdx = items.findIndex((item) => item.category === category);
    if (matchIdx !== -1) {
      handleSelectIndex(matchIdx, true);
    }
  };

  if (items.length === 0) return null;

  const videoInfo = videoUrl ? getVideoEmbedInfo(videoUrl) : null;

  const tabMaskImage =
    tabScrollState.canScrollLeft && tabScrollState.canScrollRight
      ? "linear-gradient(to right, transparent 0px, black 40px, black calc(100% - 40px), transparent 100%)"
      : tabScrollState.canScrollRight
      ? "linear-gradient(to right, black 0px, black calc(100% - 40px), transparent 100%)"
      : tabScrollState.canScrollLeft
      ? "linear-gradient(to right, transparent 0px, black 40px, black 100%)"
      : "none";

  return (
    <section
      id="gym-tour"
      ref={sectionRef}
      className="relative w-full py-12 md:py-[88px] bg-[#0B0C0E] scroll-mt-24 sm:scroll-mt-28"
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-10">
        {/* Section Header */}
        <div className="mb-7 sm:mb-10">
          <div className="flex items-center gap-2 mb-2 sm:mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent,#E4FF1A)]" />
            <span className="text-xs sm:text-sm font-semibold tracking-widest text-[var(--color-accent,#E4FF1A)] uppercase">
              INSIDE THE GYM
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight uppercase text-white leading-[0.95]">
            SEE WHERE YOU&apos;LL TRAIN.
          </h2>
          <p className="mt-2.5 max-w-xl text-sm sm:text-base text-[#A1A5AD]">
            Take a look inside our training floor, lifting platforms, conditioning studio, and recovery suites.
          </p>
        </div>

        {/* Category Pill Tabs (Matches Pricing Toggle Style, Scrollable with Edge Feather & Arrows) */}
        <div className="mb-6 sm:mb-8 flex items-center justify-start md:justify-center gap-2 w-full">
          {tabScrollState.canScrollLeft && (
            <button
              type="button"
              onClick={() => scrollTabsBy(-1)}
              aria-label="Scroll tour categories left"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#15171B] text-gray-300 transition-colors hover:border-[var(--color-accent,#E4FF1A)] hover:text-[var(--color-accent,#E4FF1A)] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent,#E4FF1A)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}

          <div className="relative min-w-0 max-w-full flex-1 md:flex-initial rounded-full border border-white/10 bg-[#15171B] p-1.5">
            <div
              ref={tabListRef}
              role="tablist"
              aria-label="Gym tour zones"
              onScroll={updateTabScrollState}
              style={{
                WebkitMaskImage: tabMaskImage,
                maskImage: tabMaskImage,
              }}
              className="flex items-center gap-1 overflow-x-auto snap-x snap-proximity no-scrollbar scroll-smooth"
            >
              {categories.map((category, cIdx) => {
                const isSelected = activeCategory === category;
                return (
                  <button
                    key={category}
                    ref={(el) => {
                      tabButtonRefs.current[cIdx] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectCategory(category)}
                    className={`snap-start shrink-0 whitespace-nowrap rounded-full px-4 sm:px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                      isSelected
                        ? "bg-[var(--color-cta,#E4FF1A)] text-[var(--color-cta-text,#0B0C0E)] shadow-sm"
                        : "text-[#A1A5AD] hover:text-white"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {tabScrollState.canScrollRight && (
            <button
              type="button"
              onClick={() => scrollTabsBy(1)}
              aria-label="Scroll tour categories right"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#15171B] text-gray-300 transition-colors hover:border-[var(--color-accent,#E4FF1A)] hover:text-[var(--color-accent,#E4FF1A)] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent,#E4FF1A)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* ================= MOBILE: Swipeable 4:5 Snap Card + Progress Dots ================= */}
        <div
          className="block md:hidden"
          onTouchStart={() => {
            isUserScrollingRef.current = true;
            setIsMobilePaused(true);
            if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
          }}
          onTouchEnd={pauseAndScheduleResume}
          onTouchCancel={pauseAndScheduleResume}
        >
          <div
            ref={mobileScrollRef}
            onScroll={handleMobileScroll}
            style={{ overscrollBehaviorX: "contain" }}
            className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-3"
          >
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="tour-mobile-card relative w-full flex-none snap-center aspect-[4/5] rounded-[20px] overflow-hidden border border-white/10 bg-[#15171B] shadow-2xl"
              >
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  loading="lazy"
                  sizes="(max-width: 767px) 92vw, 60vw"
                  className="object-cover"
                  style={{ filter: "saturate(0.7) contrast(1.08) brightness(0.82)" }}
                />

                {/* Dark Bottom Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/65 to-transparent pointer-events-none" />

                {/* Top Row: Optional Video Tour Button */}
                {videoUrl && (
                  <button
                    type="button"
                    onClick={() => setIsVideoOpen(true)}
                    className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-[var(--color-accent,#E4FF1A)]/60 bg-[#0B0C0E]/80 backdrop-blur-md px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-wider text-white transition-all hover:border-[var(--color-accent,#E4FF1A)] hover:text-[var(--color-accent,#E4FF1A)] active:scale-95 glow-yellow-sm"
                  >
                    <Play className="h-3 w-3 fill-[var(--color-accent,#E4FF1A)] text-[var(--color-accent,#E4FF1A)]" />
                    <span>WATCH THE TOUR</span>
                  </button>
                )}

                {/* Bottom Overlay: Zone Name, One-Line Caption & Accent Counter */}
                <div className="absolute inset-x-0 bottom-0 z-10 p-5 flex flex-col justify-end">
                  <div className="flex items-center justify-between gap-3 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-widest uppercase text-[#A1A5AD]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent,#E4FF1A)]" />
                      {item.category}
                    </span>
                    <span className="font-display text-sm font-extrabold tracking-wider text-[var(--color-accent,#E4FF1A)]">
                      {formatCounter(idx, items.length)}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-extrabold uppercase tracking-tight text-white leading-none">
                    {item.zone}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#A1A5AD] truncate leading-normal">
                    {item.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Mobile Progress Dots */}
          {items.length > 1 && (
            <div className="mt-4 flex items-center justify-center gap-2">
              {items.map((item, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`View ${item.zone}`}
                    aria-current={isActive ? "true" : "false"}
                    onClick={() => handleSelectIndex(idx, true)}
                    className={`h-2 rounded-full transition-all duration-300 ${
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

        {/* ================= DESKTOP: ~60% Featured Image Left + Thumbnails Column Right ================= */}
        <div className="hidden md:grid md:grid-cols-12 gap-5 lg:gap-6 items-stretch">
          {/* Left Featured Image (~58-60% width via 7/12 cols) */}
          <div className="md:col-span-7 relative h-[460px] lg:h-[520px] rounded-[20px] overflow-hidden border border-white/10 bg-[#15171B] shadow-2xl">
            <AnimatePresence mode="sync" initial={false}>
              <motion.div
                key={activeItem.id}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                <Image
                  src={activeItem.image}
                  alt={activeItem.alt}
                  fill
                  loading="lazy"
                  sizes="(min-width: 768px) 60vw, 100vw"
                  className="object-cover"
                  style={{ filter: "saturate(0.7) contrast(1.08) brightness(0.82)" }}
                />
              </motion.div>
            </AnimatePresence>

            {/* Dark Bottom Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/55 to-transparent pointer-events-none z-[1]" />

            {/* Optional Video Play Button */}
            {videoUrl && (
              <button
                type="button"
                onClick={() => setIsVideoOpen(true)}
                className="absolute top-5 right-5 z-20 inline-flex items-center gap-2 rounded-full border border-[var(--color-accent,#E4FF1A)]/60 bg-[#0B0C0E]/80 backdrop-blur-md px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white transition-all hover:border-[var(--color-accent,#E4FF1A)] hover:text-[var(--color-accent,#E4FF1A)] active:scale-95 glow-yellow-sm"
              >
                <Play className="h-3.5 w-3.5 fill-[var(--color-accent,#E4FF1A)] text-[var(--color-accent,#E4FF1A)]" />
                <span>WATCH THE TOUR</span>
              </button>
            )}

            {/* Caption & Counter Overlay */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-6 lg:p-8 flex items-end justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent,#E4FF1A)]" />
                  <span className="text-xs font-semibold tracking-widest uppercase text-[var(--color-accent,#E4FF1A)]">
                    {activeItem.category}
                  </span>
                </div>
                <h3 className="font-display text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-white leading-none">
                  {activeItem.zone}
                </h3>
                <p className="mt-2 text-xs lg:text-sm text-[#A1A5AD] truncate">
                  {activeItem.caption}
                </p>
              </div>

              <span className="shrink-0 font-display text-xl lg:text-2xl font-extrabold tracking-wider text-[var(--color-accent,#E4FF1A)]">
                {formatCounter(safeIndex, items.length)}
              </span>
            </div>
          </div>

          {/* Right Thumbnails Column */}
          <div className="md:col-span-5 flex flex-col justify-between gap-2.5 h-[460px] lg:h-[520px]">
            {items.map((item, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => handleSelectIndex(idx)}
                  onFocus={() => handleSelectIndex(idx)}
                  onClick={() => handleSelectIndex(idx)}
                  aria-current={isActive ? "true" : "false"}
                  className={`group flex flex-1 min-h-0 items-center gap-3.5 rounded-[16px] border p-2.5 lg:p-3 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent,#E4FF1A)] ${
                    isActive
                      ? "border-[var(--color-accent,#E4FF1A)] bg-[#191B20] shadow-[0_0_18px_var(--color-glow-sm,rgba(228,255,26,0.16))]"
                      : "border-white/10 bg-[#15171B] hover:border-white/25 hover:bg-[#191B20]/70"
                  }`}
                >
                  {/* Thumbnail Image */}
                  <div className="relative h-full aspect-[4/3] shrink-0 overflow-hidden rounded-xl bg-[#0B0C0E]">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      loading="lazy"
                      sizes="120px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      style={{ filter: "saturate(0.75) contrast(1.06) brightness(0.85)" }}
                    />
                  </div>

                  {/* Zone Label & Index */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-[#A1A5AD]">
                        {item.category}
                      </span>
                      <span
                        className={`font-display text-xs font-extrabold tracking-wider ${
                          isActive ? "text-[var(--color-accent,#E4FF1A)]" : "text-white/40"
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h4
                      className={`mt-0.5 font-display text-lg lg:text-xl font-extrabold uppercase tracking-tight truncate transition-colors ${
                        isActive ? "text-white" : "text-white/85 group-hover:text-white"
                      }`}
                    >
                      {item.zone}
                    </h4>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Pill CTA */}
        <div className="mt-8 sm:mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => openModal("Gym Tour & Free Pass")}
            className="group flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--color-cta,#E4FF1A)] px-7 py-3.5 text-xs sm:text-sm font-extrabold tracking-wider uppercase text-[var(--color-cta-text,#0B0C0E)] transition-all hover:brightness-105 active:scale-[0.98] glow-yellow-sm"
          >
            <span>BOOK A FREE TOUR</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>

      {/* Optional Tour Video Lightbox (only rendered when video URL is configured & opened) */}
      <AnimatePresence>
        {isVideoOpen && videoInfo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsVideoOpen(false)}
              className="fixed inset-0 bg-black/85 backdrop-blur-md"
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label="Gym Video Tour"
              className="relative z-10 w-full max-w-4xl overflow-hidden rounded-[20px] border border-white/15 bg-[#0B0C0E] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setIsVideoOpen(false)}
                aria-label="Close video tour"
                className="absolute top-3 right-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0B0C0E]/80 text-white transition-colors hover:border-[var(--color-accent,#E4FF1A)] hover:text-[var(--color-accent,#E4FF1A)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent,#E4FF1A)]"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative aspect-video w-full bg-black">
                {videoInfo.type === "iframe" ? (
                  <iframe
                    src={videoInfo.src}
                    title="Gym Video Tour"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                ) : (
                  <video
                    src={videoInfo.src}
                    controls
                    autoPlay
                    playsInline
                    className="h-full w-full object-contain"
                  />
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
