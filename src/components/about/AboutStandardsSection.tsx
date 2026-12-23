"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  cubicBezier,
  motion,
  MotionValue,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_SCROLL_REVEAL_FN = cubicBezier(0.22, 1, 0.36, 1);

interface StandardPillarSpec {
  id: string;
  title: string;
  description: string;
  alt: string;
  mutedSrc: string;
  activeSrc: string;
}

// Figma 2253:9846 (2214:8137 default muted) & 2247:9712 / 2247:9777 (hover/click active)
const STANDARDS_CARDS: readonly StandardPillarSpec[] = [
  {
    id: "permission-first",
    title: "Permission first",
    description:
      "Nothing enters the catalog without the owner's explicit consent. No scraping, no inferred permission.",
    alt: "Permission first — explicit consent between data owner and AI team",
    mutedSrc: "/assets/about/permission-muted.svg",
    activeSrc: "/assets/about/permission-active.svg",
  },
  {
    id: "plain-proof",
    title: "Plain proof",
    description:
      "Every access creates a record the owner can read — file, buyer, date, and earnings.",
    alt: "Plain proof — verified access ledger shield and document",
    mutedSrc: "/assets/about/proof-muted.svg",
    activeSrc: "/assets/about/proof-active.svg",
  },
  {
    id: "fair-pay",
    title: "Fair, accessible pay",
    description:
      "Monthly payouts to bank accounts. A 10% fee only when a creator earns.",
    alt: "Fair, accessible pay — multi-currency bank card and coin payouts",
    mutedSrc: "/assets/about/pay-muted.svg",
    activeSrc: "/assets/about/pay-active.svg",
  },
];

// Matches "Without Provena" stagger timing: header appears first, then cards glide bottom-to-top, left-to-right
const CARD_REVEAL_WINDOWS: readonly [number, number][] = [
  [0.06, 0.25],
  [0.15, 0.34],
  [0.24, 0.43],
];

interface StandardTileProps {
  pillar: StandardPillarSpec;
  index: number;
  isActive: boolean;
  revealProgress?: MotionValue<number>;
  reducedMotion: boolean;
  onHoverChange: (hovered: boolean) => void;
  onTogglePin: () => void;
}

function StandardTile({
  pillar,
  index,
  isActive,
  revealProgress,
  reducedMotion,
  onHoverChange,
  onTogglePin,
}: StandardTileProps) {
  const zeroProgress = useMotionValue(0);
  const progressSource = revealProgress ?? zeroProgress;
  const [start, end] = CARD_REVEAL_WINDOWS[index];
  const fadeEnd = start + (end - start) * 0.55;

  const slideY = useTransform(progressSource, [start, end], [120, 0], {
    ease: EASE_SCROLL_REVEAL_FN,
  });
  const slideOpacity = useTransform(progressSource, [start, fadeEnd], [0, 1], {
    ease: EASE_SCROLL_REVEAL_FN,
  });

  const shouldSlideReveal = !reducedMotion && Boolean(revealProgress);

  return (
    <motion.div
      data-about-card-motion={pillar.id}
      style={
        shouldSlideReveal
          ? {
              y: slideY,
              opacity: slideOpacity,
              willChange: "transform, opacity",
            }
          : undefined
      }
      className="flex w-full justify-center lg:min-w-0 lg:flex-1"
    >
      <motion.button
        type="button"
        data-about-card={pillar.id}
        data-active={isActive ? "true" : "false"}
        aria-pressed={isActive}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") onHoverChange(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") onHoverChange(false);
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) onHoverChange(true);
        }}
        onBlur={() => onHoverChange(false)}
        onClick={(e) => {
          if (e.detail > 0) {
            e.currentTarget.blur();
          }
          onTogglePin();
        }}
        animate={reducedMotion ? undefined : { y: isActive ? -6 : 0 }}
        transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
        className="group flex w-full cursor-pointer flex-col items-center justify-center p-[6px] text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--neutral)] lg:items-start lg:gap-[12px] lg:p-[20px] lg:text-left"
      >
        <div className="relative size-[min(118px,13.5dvh)] shrink-0 sm:size-[172px] lg:mx-auto lg:aspect-square lg:size-auto lg:w-full lg:max-w-[min(100%,35dvh)]">
          <img
            src={pillar.mutedSrc}
            alt={pillar.alt}
            draggable={false}
            className={`pointer-events-none block size-full object-contain transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              isActive ? "opacity-0" : "opacity-100"
            }`}
          />
          <img
            src={pillar.activeSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`pointer-events-none absolute inset-0 block size-full object-contain transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              isActive ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>

        {/* Mobile expands inline below centered icon; Desktop reserves fixed height to match Figma 2247:9712 without jitter */}
        <div className="mt-[6px] min-h-[20px] w-full max-w-[320px] overflow-hidden lg:mt-[12px] lg:min-h-[192px] lg:max-w-none">
          <AnimatePresence mode="wait">
            {isActive && (
              <motion.div
                key={pillar.id}
                data-about-card-copy={pillar.id}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reducedMotion
                    ? { opacity: 0, transition: { duration: 0.01 } }
                    : { opacity: 0, y: 4, transition: { duration: 0.16 } }
                }
                transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                className="flex w-full flex-col items-center gap-[6px] text-center leading-none text-balance text-[var(--neutral)] lg:items-start lg:gap-[20px] lg:text-left"
              >
                <p className="font-sans text-[22px] font-medium leading-none tracking-[-1.6px] sm:text-[28px] lg:text-[40px] lg:tracking-[-3.2px] xl:text-[48px] xl:tracking-[-4px]">
                  {pillar.title}
                </p>
                <p className="font-mono text-[13px] font-normal leading-[1.2] tracking-[-0.8px] sm:text-[15px] lg:text-[20px] lg:leading-none lg:tracking-[-2px] xl:text-[24px]">
                  {pillar.description}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.button>
    </motion.div>
  );
}

function StandardsHeader() {
  return (
    <div className="flex w-full shrink-0 flex-col items-center text-center text-[var(--neutral)] lg:px-[80px]">
      <h2
        id="about-standards-heading"
        className="w-full font-sans text-[40px] font-normal leading-none tracking-[-3.2px] text-balance sm:text-[56px] sm:tracking-[-4.5px] lg:text-[72px] lg:tracking-[-6px]"
      >
        The standard we hold ourselves to.
      </h2>
    </div>
  );
}

function AnimatedAboutStandards({
  hoveredIdx,
  pinnedIdx,
  setHoveredIdx,
  setPinnedIdx,
}: {
  hoveredIdx: number | null;
  pinnedIdx: number | null;
  setHoveredIdx: (idx: number | null) => void;
  setPinnedIdx: (
    value: number | null | ((prev: number | null) => number | null),
  ) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [navOffsetPx, setNavOffsetPx] = useState<number | null>(null);
  const [stickyHeightPx, setStickyHeightPx] = useState<number | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const headerEl = document.querySelector("header");
      const navH = headerEl
        ? Math.round(headerEl.getBoundingClientRect().height)
        : window.innerWidth >= 1024
          ? 100
          : 68;
      setNavOffsetPx(navH);
      setStickyHeightPx(Math.max(520, window.innerHeight - navH));
    };

    measure();
    const ro = new ResizeObserver(measure);
    const headerEl = document.querySelector("header");
    if (headerEl) ro.observe(headerEl);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 75%", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 30,
    restDelta: 0.0005,
  });

  const activeIdx = hoveredIdx ?? pinnedIdx;

  return (
    <section
      aria-labelledby="about-standards-heading"
      data-about-standards-section
      className="relative ml-[calc(50%-50vw)] w-screen bg-[var(--white)]"
    >
      <div ref={trackRef} className="relative h-[190dvh] w-full">
        <div
          data-about-standards-sticky
          style={
            navOffsetPx !== null && stickyHeightPx !== null
              ? { top: `${navOffsetPx}px`, height: `${stickyHeightPx}px` }
              : undefined
          }
          className="sticky top-[68px] h-[calc(100dvh-68px)] w-full overflow-hidden bg-[var(--white)] lg:top-[100px] lg:h-[calc(100dvh-100px)]"
        >
          <div className="mx-auto flex size-full max-w-[1440px] flex-col justify-between px-[20px] pt-[36px] pb-[20px] sm:pt-[48px] lg:px-[40px] lg:pt-[clamp(48px,7dvh,100px)] lg:pb-[36px]">
            <StandardsHeader />

            <div className="my-auto flex w-full flex-col items-center justify-center gap-[4px] sm:gap-[16px] lg:flex-row lg:items-start lg:gap-[40px]">
              {STANDARDS_CARDS.map((pillar, idx) => (
                <StandardTile
                  key={pillar.id}
                  pillar={pillar}
                  index={idx}
                  isActive={activeIdx === idx}
                  revealProgress={smoothProgress}
                  reducedMotion={false}
                  onHoverChange={(hovered) =>
                    setHoveredIdx(hovered ? idx : null)
                  }
                  onTogglePin={() => {
                    setHoveredIdx(null);
                    setPinnedIdx((prev) => (prev === idx ? null : idx));
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * About "The standard we hold ourselves to." section matching Figma 2253:9846 & 2247:9712.
 * Mirrors the "Without Provena" choreography: sticky stage reveals header first, staggers
 * the three muted cards bottom-to-top left-to-right on scroll, and swaps to active vectors + copy on hover/click.
 */
export function AboutStandardsSection() {
  const osReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const prefersReducedMotion = hasMounted && Boolean(osReducedMotion);

  if (prefersReducedMotion) {
    const activeIdx = hoveredIdx ?? pinnedIdx;

    return (
      <section
        aria-labelledby="about-standards-heading"
        data-about-standards-section
        className="relative ml-[calc(50%-50vw)] w-screen bg-[var(--white)]"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-[32px] px-[20px] py-[64px] lg:gap-[40px] lg:px-[40px] lg:py-[100px]">
          <StandardsHeader />
          <div className="flex w-full flex-col items-center justify-center gap-[16px] lg:flex-row lg:items-start lg:gap-[40px]">
            {STANDARDS_CARDS.map((pillar, idx) => (
              <StandardTile
                key={pillar.id}
                pillar={pillar}
                index={idx}
                isActive={activeIdx === idx}
                reducedMotion
                onHoverChange={(hovered) =>
                  setHoveredIdx(hovered ? idx : null)
                }
                onTogglePin={() => {
                  setHoveredIdx(null);
                  setPinnedIdx((prev) => (prev === idx ? null : idx));
                }}
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <AnimatedAboutStandards
      hoveredIdx={hoveredIdx}
      pinnedIdx={pinnedIdx}
      setHoveredIdx={setHoveredIdx}
      setPinnedIdx={setPinnedIdx}
    />
  );
}
