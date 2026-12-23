"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";

type Audience = "providers" | "labs";

interface GridItem {
  id: string;
  label: string;
  defaultSrc: string;
  activeSrc: string;
  alt: string;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const PROVIDER_STEPS = [
  {
    id: "articles",
    src: "/assets/work/articles-step1.svg",
    alt: "Articles — isometric stack of structured written documents",
    activeLead: "Articles, ",
    mutedRest:
      "audio, video, research, and business records — license it on your terms and collect monthly payouts.",
  },
  {
    id: "audio",
    src: "/assets/work/audio-step2.svg",
    alt: "Audio — isometric eighth-note sound icon",
    activeLead: "Articles, audio, ",
    mutedRest:
      "video, research, and business records — license it on your terms and collect monthly payouts.",
  },
  {
    id: "video",
    src: "/assets/work/video-step3.svg",
    alt: "Video — isometric video play frame",
    activeLead: "Articles, audio, video, ",
    mutedRest:
      "research, and business records — license it on your terms and collect monthly payouts.",
  },
  {
    id: "research",
    src: "/assets/work/research-step4.svg",
    alt: "Research — isometric archival folders and business records",
    activeLead: "Articles, audio, video, research, ",
    mutedRest:
      "and business records — license it on your terms and collect monthly payouts.",
  },
] as const;

const PROVIDER_GRID_ITEMS: readonly GridItem[] = [
  {
    id: "articles",
    label: "Articles.",
    defaultSrc: "/assets/work/grid-articles-default.svg",
    activeSrc: "/assets/work/grid-articles-active.svg",
    alt: "Articles — structured journalism and written publications",
  },
  {
    id: "audio",
    label: "Audio.",
    defaultSrc: "/assets/work/grid-audio-default.svg",
    activeSrc: "/assets/work/audio-step2.svg",
    alt: "Audio — podcasts, interviews, and spoken recordings",
  },
  {
    id: "video",
    label: "Video.",
    defaultSrc: "/assets/work/grid-video-default.svg",
    activeSrc: "/assets/work/video-step3.svg",
    alt: "Video — production footage, courses, and media archives",
  },
  {
    id: "research",
    label: "Research.",
    defaultSrc: "/assets/work/grid-research-default.svg",
    activeSrc: "/assets/work/research-step4.svg",
    alt: "Research — papers, studies, and enterprise records",
  },
];

const LAB_STEPS = [
  {
    id: "domain-specific",
    src: "/assets/work/labs-domain-step1.svg",
    alt: "Domain-specific — isometric focus frame around curated datasets",
    activeLead: "Domain-specific, ",
    mutedRest:
      "creator-verified, and audit-ready. No sourcing negotiations or murky permissions.",
  },
  {
    id: "creator-verified",
    src: "/assets/work/labs-verified-step2.svg",
    alt: "Creator-verified — isometric verification badge",
    activeLead: "Domain-specific, creator-verified, ",
    mutedRest:
      "and audit-ready. No sourcing negotiations or murky permissions.",
  },
  {
    id: "audit-ready",
    src: "/assets/work/labs-audit-step3.svg",
    alt: "Audit-ready — isometric consent toggle switch",
    activeLead: "Domain-specific, creator-verified, and audit-ready. ",
    mutedRest: "No sourcing negotiations or murky permissions.",
  },
] as const;

const LAB_ROW_ITEMS: readonly GridItem[] = [
  {
    id: "domain-specific",
    label: "Domain-specific.",
    defaultSrc: "/assets/work/labs-domain-row.svg",
    activeSrc: "/assets/work/labs-domain-hover.svg",
    alt: "Domain-specific datasets curated by vertical",
  },
  {
    id: "creator-verified",
    label: "Creator-verified.",
    defaultSrc: "/assets/work/labs-verified-row.svg",
    activeSrc: "/assets/work/labs-verified-hover.svg",
    alt: "Creator-verified origin and consent chain",
  },
  {
    id: "audit-ready",
    label: "Audit-ready.",
    defaultSrc: "/assets/work/labs-audit-row.svg",
    activeSrc: "/assets/work/labs-audit-hover.svg",
    alt: "Audit-ready provenance and compliance logs",
  },
];

interface InteractiveTileProps {
  item: GridItem;
  isActive: boolean;
  isDimmed: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  onToggle: () => void;
  className?: string;
}

function InteractiveTile({
  item,
  isActive,
  isDimmed,
  onActivate,
  onDeactivate,
  onToggle,
  className = "",
}: InteractiveTileProps) {
  return (
    <button
      type="button"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") onActivate();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") onDeactivate();
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) onActivate();
      }}
      onBlur={onDeactivate}
      onClick={onToggle}
      aria-pressed={isActive}
      className={`group flex cursor-pointer flex-col items-start justify-center gap-[6px] p-[8px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neutral)] sm:gap-[10px] sm:p-[12px] lg:gap-[12px] lg:p-[20px] ${className}`}
      data-work-tile={item.id}
    >
      <div className="relative aspect-square w-full overflow-hidden">
        <img
          src={item.defaultSrc}
          alt={item.alt}
          draggable={false}
          className={`pointer-events-none size-full object-contain transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isDimmed ? "opacity-55" : "opacity-100"
          }`}
        />
        <img
          src={item.activeSrc}
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`pointer-events-none absolute inset-0 size-full object-contain transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isActive ? "scale-[1.015] opacity-100" : "scale-100 opacity-0"
          }`}
        />
      </div>

      <div className="min-h-[24px] w-full overflow-hidden">
        <motion.p
          initial={false}
          animate={{
            opacity: isActive ? 1 : 0,
            y: isActive ? 0 : 8,
          }}
          transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
          className="font-mono text-[18px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] lg:text-[24px]"
        >
          {item.label}
        </motion.p>
      </div>
    </button>
  );
}

export function ControlWorkSection() {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const suppressScrollUntilRef = useRef<number>(0);

  const [audience, setAudience] = useState<Audience>("providers");
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  const maxStep = audience === "providers" ? 4 : 3;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (prefersReducedMotion) return;
    if (performance.now() < suppressScrollUntilRef.current) {
      if (latest <= 0.02) {
        suppressScrollUntilRef.current = 0;
      }
      return;
    }
    const totalSteps = audience === "providers" ? 5 : 4;
    const nextIndex = Math.min(
      totalSteps - 1,
      Math.max(0, Math.floor(latest * totalSteps + 0.04)),
    );
    setStepIndex((prev) => {
      if (prev === nextIndex) return prev;
      setHasInteracted(true);
      return nextIndex;
    });
  });

  useEffect(() => {
    if (prefersReducedMotion) {
      setStepIndex(maxStep);
      return;
    }
    setHoveredItemId(null);
  }, [audience, maxStep, prefersReducedMotion]);

  function handleAudienceSelect(nextAudience: Audience) {
    setHasInteracted(true);
    setAudience(nextAudience);
    setHoveredItemId(null);

    if (prefersReducedMotion) {
      setStepIndex(nextAudience === "providers" ? 4 : 3);
      return;
    }

    setStepIndex(0);
    const trackEl = trackRef.current;
    if (!trackEl) return;

    const rect = trackEl.getBoundingClientRect();
    const stickyEl = trackEl.firstElementChild as HTMLElement | null;
    const stickyTop =
      stickyEl && getComputedStyle(stickyEl).position === "sticky"
        ? parseFloat(getComputedStyle(stickyEl).top) || 0
        : 0;
    const runwayStartTop = Math.max(0, window.scrollY + rect.top - stickyTop);
    const isPinned = rect.top <= stickyTop && rect.bottom >= window.innerHeight - 4;

    if (window.scrollY > runwayStartTop + 2 || rect.top < stickyTop) {
      suppressScrollUntilRef.current = performance.now() + (isPinned ? 220 : 750);
      window.scrollTo({
        top: runwayStartTop,
        behavior: isPinned ? "instant" : "smooth",
      });
    }
  }

  const effectiveStep = prefersReducedMotion
    ? maxStep
    : Math.min(stepIndex, maxStep);
  const isFinalGrid = effectiveStep === maxStep;

  const activeStepData =
    audience === "providers"
      ? PROVIDER_STEPS[Math.min(effectiveStep, PROVIDER_STEPS.length - 1)]
      : LAB_STEPS[Math.min(effectiveStep, LAB_STEPS.length - 1)];

  const exploreHref = audience === "providers" ? "/data-owners" : "/ai-teams";

  const handleToggleItem = (id: string) => {
    setHoveredItemId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="work-control"
      aria-label="Earn from your work without giving up control"
      data-section="control-work"
      data-audience={audience}
      data-step={effectiveStep}
      className="w-full bg-[var(--white)]"
    >
      <div
        ref={trackRef}
        className={`relative w-full ${
          prefersReducedMotion ? "min-h-fit" : "h-[360dvh] lg:h-[380dvh]"
        }`}
      >
        <div
          className={`${
            prefersReducedMotion
              ? "relative"
              : "sticky top-[68px] flex min-h-[calc(100dvh-68px)] flex-col justify-between lg:top-[100px] lg:min-h-[calc(100dvh-100px)]"
          } mx-auto w-full max-w-[1440px] px-[20px] py-[16px] sm:px-[40px] sm:py-[28px] lg:py-[36px]`}
        >
          <div className="flex w-full flex-col gap-[12px] sm:gap-[20px] lg:gap-[24px]">
            {/* Heading */}
            <div className="flex w-full flex-col items-center">
              <h2 className="w-full max-w-[1058px] text-center font-sans text-[34px] font-normal leading-none tracking-[-3px] text-[var(--neutral)] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[64px] lg:tracking-[-5.5px] xl:text-[72px] xl:tracking-[-6px]">
                Earn from your work without giving up control.
              </h2>
            </div>

            {/* Audience Switcher */}
            <LayoutGroup id="control-work-audience-tabs">
              <div
                role="tablist"
                aria-label="Choose perspective"
                className="flex w-full flex-col items-center px-[12px] lg:flex-row lg:justify-center"
              >
                {(
                  [
                    { id: "providers", label: "For data owners" },
                    { id: "labs", label: "For AI teams" },
                  ] as const
                ).map((tab) => {
                  const selected = audience === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={(e) => {
                        if (e.detail > 0) e.currentTarget.blur();
                        handleAudienceSelect(tab.id);
                      }}
                      className={`relative flex w-full cursor-pointer items-center justify-center p-[12px] font-mono text-[16px] font-normal leading-none tracking-[-1.8px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neutral)] sm:text-[18px] lg:w-auto lg:p-[16px] lg:text-[20px] lg:tracking-[-2px] ${
                        selected
                          ? "text-[var(--white)]"
                          : "text-[var(--neutral)] hover:text-[var(--neutral-n300)]"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="control-work-tab-pill"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 36,
                          }}
                          className="absolute inset-0 bg-[var(--neutral)]"
                        />
                      )}
                      <span className="relative z-10 whitespace-nowrap">
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* Center Dynamic Stage: copy text stays fixed; only SVGs transition on scroll */}
          <div className="my-auto flex w-full flex-col py-[12px] lg:py-[16px]">
            {audience === "providers" ? (
              <div className="flex w-full flex-col-reverse gap-[14px] sm:gap-[20px] lg:flex-row lg:items-end lg:gap-[20px]">
                {/* Static Copy Column (clause colors highlight smoothly without unmounting) */}
                <div className="flex flex-1 flex-col items-start justify-end">
                  <p className="w-full font-mono text-[16px] font-normal leading-none tracking-[-1.6px] text-[var(--neutral)] text-balance sm:text-[18px] sm:tracking-[-2px] lg:text-[24px]">
                    {isFinalGrid ? (
                      "Articles, audio, video, research, and business records — license it on your terms and collect monthly payouts."
                    ) : (
                      <>
                        <span className="text-[var(--neutral)] transition-colors duration-300">
                          {activeStepData.activeLead}
                        </span>
                        <span className="text-[var(--neutral-n75)] transition-colors duration-300">
                          {activeStepData.mutedRest}
                        </span>
                      </>
                    )}
                  </p>
                </div>

                {/* Animated Visual Column: Single icon OR 2x2 interactive hover/tap grid */}
                <div className="flex flex-1 flex-col items-center justify-center">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`providers-visual-${isFinalGrid ? "grid" : activeStepData.id}`}
                      initial={
                        !hasInteracted || prefersReducedMotion
                          ? false
                          : { opacity: 0, y: 16 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion ? undefined : { opacity: 0, y: -12 }
                      }
                      transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
                      className="flex w-full flex-col items-center justify-center"
                    >
                      {isFinalGrid ? (
                        <div
                          className="flex w-full max-w-[260px] flex-col sm:max-w-[340px] lg:max-w-[440px]"
                          onPointerLeave={(e) => {
                            if (e.pointerType === "mouse") setHoveredItemId(null);
                          }}
                        >
                          <div className="grid w-full grid-cols-2">
                            {PROVIDER_GRID_ITEMS.map((item) => {
                              const isActive = hoveredItemId === item.id;
                              const isDimmed =
                                hoveredItemId !== null && hoveredItemId !== item.id;
                              return (
                                <InteractiveTile
                                  key={item.id}
                                  item={item}
                                  isActive={isActive}
                                  isDimmed={isDimmed}
                                  onActivate={() => setHoveredItemId(item.id)}
                                  onDeactivate={() => setHoveredItemId(null)}
                                  onToggle={() => handleToggleItem(item.id)}
                                />
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="relative aspect-square w-full max-w-[240px] sm:max-w-[300px] lg:max-w-[440px]">
                          <img
                            src={activeStepData.src}
                            alt={activeStepData.alt}
                            draggable={false}
                            className="size-full object-contain"
                          />
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              <div className="flex w-full flex-col gap-[14px] lg:gap-[20px]">
                {/* Animated SVG Visuals */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`labs-visual-${isFinalGrid ? "row" : activeStepData.id}`}
                    initial={
                      !hasInteracted || prefersReducedMotion
                        ? false
                        : { opacity: 0, y: 16 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion ? undefined : { opacity: 0, y: -12 }
                    }
                    transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
                    className="w-full"
                  >
                    {isFinalGrid ? (
                      <div
                        className="mx-auto grid w-full max-w-[300px] grid-cols-2 items-center sm:max-w-[380px] lg:max-w-[1020px] lg:grid-cols-3 lg:gap-[32px]"
                        onPointerLeave={(e) => {
                          if (e.pointerType === "mouse") setHoveredItemId(null);
                        }}
                      >
                        {LAB_ROW_ITEMS.map((item, idx) => {
                          const isActive = hoveredItemId === item.id;
                          const isDimmed =
                            hoveredItemId !== null && hoveredItemId !== item.id;
                          return (
                            <InteractiveTile
                              key={item.id}
                              item={item}
                              isActive={isActive}
                              isDimmed={isDimmed}
                              onActivate={() => setHoveredItemId(item.id)}
                              onDeactivate={() => setHoveredItemId(null)}
                              onToggle={() => handleToggleItem(item.id)}
                              className={
                                idx === 2
                                  ? "col-span-2 mx-auto w-1/2 lg:col-span-1 lg:w-full"
                                  : "w-full"
                              }
                            />
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex w-full flex-col items-center justify-center lg:ml-auto lg:w-1/2">
                        <div className="relative aspect-square w-full max-w-[240px] sm:max-w-[300px] lg:max-w-[min(420px,36dvh)]">
                          <img
                            src={activeStepData.src}
                            alt={activeStepData.alt}
                            draggable={false}
                            className="size-full object-contain"
                          />
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Static Body Text beside/below SVGs (stays anchored cleanly without blinking) */}
                <p className="w-full max-w-[680px] font-mono text-[16px] font-normal leading-none tracking-[-1.6px] text-[var(--neutral)] text-balance sm:text-[18px] sm:tracking-[-2px] lg:text-[24px]">
                  {isFinalGrid ? (
                    "Domain-specific, creator-verified, and audit-ready. No sourcing negotiations or murky permissions."
                  ) : (
                    <>
                      <span className="text-[var(--neutral)] transition-colors duration-300">
                        {activeStepData.activeLead}
                      </span>
                      <span className="text-[var(--neutral-n75)] transition-colors duration-300">
                        {activeStepData.mutedRest}
                      </span>
                    </>
                  )}
                </p>
              </div>
            )}
          </div>

          {/* Bottom Explore CTA */}
          <div className="flex w-full items-center justify-between pt-[8px]">
            <Link
              href={exploreHref}
              className="inline-flex items-center justify-center bg-[var(--neutral)] px-[20px] py-[20px] font-mono text-[18px] font-normal leading-none tracking-[-2px] text-[var(--white)] transition-colors duration-200 hover:bg-[#0e0b0f] active:bg-[var(--neutral-n75)] active:text-[var(--neutral)] lg:text-[20px]"
            >
              Explore
            </Link>

            {!prefersReducedMotion && (
              <div
                aria-hidden="true"
                className="flex items-center gap-[6px]"
              >
                {Array.from({ length: maxStep + 1 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-[4px] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      idx === effectiveStep
                        ? "w-[24px] bg-[var(--neutral)]"
                        : "w-[8px] bg-[var(--neutral-n50)]"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
