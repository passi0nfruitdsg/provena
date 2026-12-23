"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN_SINE: [number, number, number, number] = [0.4, 0, 1, 1];

type AudienceKey = "providers" | "labs";

interface ExchangeStep {
  number: 1 | 2 | 3;
  title: string;
  description: string;
  desktopSrc: string;
  mobileSrc: string;
  alt: string;
}

const AUDIENCES: readonly { key: AudienceKey; label: string }[] = [
  { key: "providers", label: "For data owners" },
  { key: "labs", label: "For AI teams" },
];

const STEPS_BY_AUDIENCE: Record<AudienceKey, readonly ExchangeStep[]> = {
  providers: [
    {
      number: 1,
      title: "Upload and set your terms",
      description:
        "Allow training, limit access, or approve each buyer yourself.",
      desktopSrc: "/assets/exchange/providers-1-desktop.svg",
      mobileSrc: "/assets/exchange/providers-1-mobile.svg",
      alt: "Isometric folder upload illustration representing data owner terms setup",
    },
    {
      number: 2,
      title: "See every use logged",
      description: "Know the file, buyer, date, and amount earned.",
      desktopSrc: "/assets/exchange/providers-2-desktop.svg",
      mobileSrc: "/assets/exchange/providers-2-mobile.svg",
      alt: "Isometric logged document with eye inspection symbol",
    },
    {
      number: 3,
      title: "Get paid automatically",
      description: "Monthly payouts in USD, EUR, or NGN.",
      desktopSrc: "/assets/exchange/providers-3-desktop.svg",
      mobileSrc: "/assets/exchange/providers-3-mobile.svg",
      alt: "Isometric USD, EUR, and NGN coins with payout card",
    },
  ],
  labs: [
    {
      number: 1,
      title: "Search the licensed catalog",
      description: "Find specific, creator-verified data without scraping.",
      desktopSrc: "/assets/exchange/labs-1-desktop.svg",
      mobileSrc: "/assets/exchange/labs-1-mobile.svg",
      alt: "Isometric document search with magnifying lens illustration",
    },
    {
      number: 2,
      title: "Access with permission records",
      description: "A clear paper trail is attached from day one.",
      desktopSrc: "/assets/exchange/labs-2-desktop.svg",
      mobileSrc: "/assets/exchange/labs-2-mobile.svg",
      alt: "Isometric verified permission shield over licensed record",
    },
    {
      number: 3,
      title: "Pay only for what you use",
      description: "Per-record pricing with compliance receipts included.",
      desktopSrc: "/assets/exchange/labs-3-desktop.svg",
      mobileSrc: "/assets/exchange/labs-3-mobile.svg",
      alt: "Isometric payment card and usage coin illustration",
    },
  ],
};

const STEP_THRESHOLDS = [0.34, 0.68] as const;

function stepFromProgress(progress: number): number {
  if (progress < STEP_THRESHOLDS[0]) return 0;
  if (progress < STEP_THRESHOLDS[1]) return 1;
  return 2;
}

export function FairExchangeSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [audience, setAudience] = useState<AudienceKey>("providers");
  const [stepIndex, setStepIndex] = useState<number>(0);
  const suppressScrollUntilRef = useRef<number>(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (performance.now() < suppressScrollUntilRef.current) {
      if (latest <= 0.02) {
        suppressScrollUntilRef.current = 0;
      }
      return;
    }
    const next = stepFromProgress(latest);
    setStepIndex((prev) => (prev === next ? prev : next));
  });

  const steps = STEPS_BY_AUDIENCE[audience];
  const currentStep = steps[stepIndex];

  function handleAudienceSelect(nextAudience: AudienceKey) {
    setAudience(nextAudience);
    setStepIndex(0);

    const trackEl = trackRef.current;
    if (!trackEl) return;

    const rect = trackEl.getBoundingClientRect();
    const runwayStartTop = Math.max(0, window.scrollY + rect.top);
    const isPinned = rect.top <= 0 && rect.bottom >= window.innerHeight - 4;

    if (window.scrollY > runwayStartTop + 2 || rect.top < 0) {
      suppressScrollUntilRef.current = performance.now() + (isPinned ? 220 : 750);
      window.scrollTo({
        top: runwayStartTop,
        behavior: prefersReducedMotion || isPinned ? "instant" : "smooth",
      });
    }
  }

  return (
    <section
      aria-labelledby="fair-exchange-heading"
      data-fair-exchange-section
      data-audience={audience}
      data-exchange-step={currentStep.number}
      className="relative w-full bg-[var(--white)]"
    >
      {/* Scroll choreography track flowing Steps 1 -> 2 -> 3 */}
      <div ref={trackRef} className="relative h-[360dvh] w-full">
        <div className="sticky top-0 flex h-dvh w-full flex-col justify-between overflow-x-visible overflow-y-clip bg-[var(--white)] pt-[76px] pb-[18px] lg:pt-[116px] lg:pb-[28px]">
          {/* Section Header + Audience Switcher */}
          <div className="flex w-full shrink-0 flex-col items-center gap-[16px] lg:gap-[28px]">
            <div className="flex w-full flex-col items-center gap-[10px] text-center text-[var(--neutral)] lg:gap-[16px]">
              <h2
                id="fair-exchange-heading"
                className="w-full font-sans text-[40px] font-normal leading-none tracking-[-3px] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[64px] lg:tracking-[-5.5px] xl:text-[72px] xl:tracking-[-6px]"
              >
                A fair exchange, from either side.
              </h2>

              <p className="max-w-[1060px] font-mono text-[15px] font-normal leading-[1.15] tracking-[-1px] text-balance sm:text-[18px] lg:text-[20px] lg:leading-none lg:tracking-[-2px]">
                Whether you own valuable work or need trusted data, Provena
                keeps permission and proof in the open.
              </p>
            </div>

            {/* Interactive Segmented Audience Switcher */}
            <LayoutGroup id="fair-exchange-audience-tabs">
              <div
                role="tablist"
                aria-label="Choose your workflow perspective"
                className="flex w-full flex-col items-center justify-center sm:w-auto sm:flex-row"
              >
                {AUDIENCES.map((item) => {
                  const selected = audience === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={(e) => {
                        if (e.detail > 0) e.currentTarget.blur();
                        handleAudienceSelect(item.key);
                      }}
                      className={`relative w-full cursor-pointer px-[20px] py-[14px] font-mono text-[18px] font-normal leading-none tracking-[-1.5px] transition-colors sm:w-auto lg:p-[20px] lg:text-[20px] lg:tracking-[-2px] ${
                        selected
                          ? "text-[var(--white)]"
                          : "text-[var(--neutral)] hover:bg-[var(--grey-2)]"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId={
                            prefersReducedMotion
                              ? undefined
                              : "fair-exchange-active-pill"
                          }
                          transition={{
                            layout: { duration: 0.36, ease: EASE_OUT_EXPO },
                          }}
                          className="absolute inset-0 z-0 bg-[var(--neutral)]"
                        />
                      )}
                      <span className="relative z-10 whitespace-nowrap">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* 2-Column Interactive Showcase Stage: body text stays static while SVGs swap on scroll */}
          <div className="relative my-auto flex min-h-0 w-full flex-1 flex-col justify-center py-[8px] lg:py-[16px]">
            <div className="flex w-full flex-col-reverse items-start justify-between gap-[16px] lg:grid lg:grid-cols-2 lg:items-end lg:gap-[20px]">
              {/* Left Copy (Static container; updates in place without disappearing) */}
              <div className="flex w-full flex-col gap-[10px] text-[var(--neutral)] lg:gap-[20px]">
                <h3 className="font-sans text-[30px] font-medium leading-none tracking-[-2px] text-balance lg:text-[48px] lg:tracking-[-4px]">
                  {currentStep.title}
                </h3>
                <p className="max-w-[540px] font-mono text-[16px] font-normal leading-[1.15] tracking-[-1px] text-balance lg:text-[24px] lg:leading-none lg:tracking-[-2px]">
                  {currentStep.description}
                </p>
              </div>

              {/* Right Vector (Animated SVG transition) + Static Number Badge */}
              <div className="flex w-full flex-col items-center gap-[10px] lg:items-end lg:gap-[20px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${audience}-${currentStep.number}`}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 18 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0, transition: { duration: 0.01 } }
                        : {
                            opacity: 0,
                            y: -12,
                            transition: { duration: 0.24, ease: EASE_IN_SINE },
                          }
                    }
                    transition={{ duration: 0.44, ease: EASE_OUT_EXPO }}
                    style={{ willChange: "transform, opacity" }}
                    className="aspect-square w-[min(220px,26dvh)] shrink-0 sm:w-[min(270px,31dvh)] lg:w-[min(470px,42dvh)]"
                  >
                    <picture className="block size-full">
                      <source
                        media="(min-width: 1024px)"
                        srcSet={currentStep.desktopSrc}
                      />
                      <img
                        src={currentStep.mobileSrc}
                        alt={currentStep.alt}
                        className="block size-full object-contain"
                      />
                    </picture>
                  </motion.div>
                </AnimatePresence>

                <p className="w-full text-right font-sans text-[44px] font-bold leading-none tracking-[-2px] text-[var(--neutral)] tabular-nums lg:text-[60px]">
                  {currentStep.number}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
