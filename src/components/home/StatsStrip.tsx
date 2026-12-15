"use client";

import React, { useEffect, useState, useRef } from "react";
import { Users, Clock, Dumbbell, UsersRound } from "lucide-react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { siteConfig } from "@/config/site";

function CountUp({
  target,
  active,
  reducedMotion,
}: {
  target: number;
  active: boolean;
  reducedMotion: boolean;
}) {
  const [count, setCount] = useState(0);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion || !active || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const duration = 1200;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // cubic ease-out
      setCount(Math.round(target * eased));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, target, reducedMotion]);

  return <>{reducedMotion ? target : count}</>;
}

function renderStatValue(
  stat: { value: string; numeric?: number; suffix?: string },
  active: boolean,
  reducedMotion: boolean
) {
  if (typeof stat.numeric === "number") {
    return (
      <>
        <span className="text-white">
          <CountUp target={stat.numeric} active={active} reducedMotion={reducedMotion} />
        </span>
        {stat.suffix && (
          <span className="text-[var(--color-accent,#E4FF1A)]">{stat.suffix}</span>
        )}
      </>
    );
  }

  const plusMatch = stat.value.match(/^(.*?)(\+)$/);
  if (plusMatch) {
    return (
      <>
        <span className="text-white">{plusMatch[1]}</span>
        <span className="text-[var(--color-accent,#E4FF1A)]">{plusMatch[2]}</span>
      </>
    );
  }

  return <span className="text-white">{stat.value}</span>;
}

export function StatsStrip() {
  const barRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(barRef, { once: true, amount: 0.25 });
  const shouldReduceMotion = useReducedMotion() ?? false;

  const stats = siteConfig.stats.slice(0, 4);

  if (!siteConfig.sections.showStats || stats.length === 0) {
    return null;
  }

  const icons = [
    <Users key="coaches" className="h-4 w-4 text-[var(--color-accent,#E4FF1A)] stroke-[1.75]" />,
    <Clock key="clock" className="h-4 w-4 text-[var(--color-accent,#E4FF1A)] stroke-[1.75]" />,
    <Dumbbell key="machines" className="h-4 w-4 text-[var(--color-accent,#E4FF1A)] stroke-[1.75]" />,
    <UsersRound key="members" className="h-4 w-4 text-[var(--color-accent,#E4FF1A)] stroke-[1.75]" />,
  ];

  // Mobile 2x2 cross-shaped hairline dividers; sm+ single row vertical hairline dividers
  const getCellDividerClass = (idx: number) => {
    if (stats.length === 4) {
      const mobileBorders =
        idx === 0
          ? "border-r border-b"
          : idx === 1
          ? "border-b"
          : idx === 2
          ? "border-r"
          : "";
      const desktopBorders =
        idx < stats.length - 1 ? "sm:border-b-0 sm:border-r" : "sm:border-b-0 sm:border-r-0";
      return `${mobileBorders} ${desktopBorders} border-white/10`;
    }
    return idx < stats.length - 1 ? "border-r border-white/10" : "";
  };

  return (
    <section className="hidden md:block relative w-full py-7 md:py-12 bg-[#0B0C0E]">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-10">
        <motion.div
          ref={barRef}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-[24px] sm:rounded-full border border-white/10 bg-[rgba(11,12,14,0.92)] backdrop-blur-xl shadow-2xl overflow-hidden"
        >
          <div
            className={`grid ${
              stats.length === 1
                ? "grid-cols-1"
                : stats.length === 2
                ? "grid-cols-2"
                : stats.length === 3
                ? "grid-cols-3"
                : "grid-cols-2 sm:grid-cols-4"
            }`}
          >
            {stats.map((stat, idx) => (
              <div
                key={stat.label}
                className={`group flex items-center justify-center gap-2.5 lg:gap-3 py-3 px-2.5 sm:py-3.5 sm:px-3 md:px-4 lg:px-5 ${getCellDividerClass(
                  idx
                )}`}
              >
                {/* Accent-tinted circle icon (hidden below 480px) */}
                <div className="hidden [@media(min-width:480px)]:flex h-8 w-8 lg:h-9 lg:w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-accent,#E4FF1A)]/20 bg-[var(--color-accent,#E4FF1A)]/10">
                  {icons[idx % icons.length]}
                </div>

                {/* Number + Compact Label */}
                <div className="min-w-0 text-center [@media(min-width:480px)]:text-left">
                  <div className="font-display text-xl sm:text-[22px] lg:text-[26px] font-extrabold tracking-tight leading-none whitespace-nowrap transition-all duration-300 group-hover:drop-shadow-[0_0_12px_var(--color-glow,rgba(228,255,26,0.45))]">
                    {renderStatValue(stat, isInView, shouldReduceMotion)}
                  </div>
                  <p className="mt-1 text-[10px] lg:text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A5AD] whitespace-nowrap truncate">
                    {stat.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {siteConfig.sampleMode && (
          <p className="mt-2 pr-2 sm:pr-5 text-right text-[11px] font-medium tracking-wide text-[#A1A5AD]/60 select-none">
            Sample figures
          </p>
        )}
      </div>
    </section>
  );
}
