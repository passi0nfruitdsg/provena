"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  cubicBezier,
  motion,
  MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_OUT_EXPO_FN = cubicBezier(0.16, 1, 0.3, 1);
const EASE_SCROLL_REVEAL_FN = cubicBezier(0.22, 1, 0.36, 1);

interface AiStoryCardSpec {
  id: string;
  title: string;
  description: string;
  alt: string;
  mutedSrc: string;
  activeSrc: string;
}

// Figma 2229:8904 ("Wireframe - 261" / "Wireframe - 259") & 2233:9002 ("Wireframe - 266")
const SCRAPED_CARDS: readonly AiStoryCardSpec[] = [
  {
    id: "recycled",
    title: "Recycled outputs",
    description:
      "More public content is AI-generated. Training on it means models learn from their own echoes.",
    alt: "Recycled outputs loop diagram",
    mutedSrc: "/assets/ai-teams-story/scraped-1-recycled.svg",
    activeSrc: "/assets/ai-teams-story/scraped-1-recycled-active.svg",
  },
  {
    id: "specificity",
    title: "Missing specificity",
    description:
      "Regional, cultural, and industry expertise lives beyond the reach of a general web crawl.",
    alt: "Separated domain blocks diagram",
    mutedSrc: "/assets/ai-teams-story/scraped-2-specificity.svg",
    activeSrc: "/assets/ai-teams-story/scraped-2-specificity-active.svg",
  },
  {
    id: "exposure",
    title: "Rising exposure",
    description:
      "Permission questions are moving from legal footnotes to procurement requirements.",
    alt: "Legal exposure warning shield",
    mutedSrc: "/assets/ai-teams-story/scraped-3-exposure.svg",
    activeSrc: "/assets/ai-teams-story/scraped-3-exposure-active.svg",
  },
];

// Figma 2229:8905 ("Wireframe - 264" / "Wireframe - 262") & 2233:8969 ("Wireframe - 265")
const PAPER_TRAIL_CARDS: readonly AiStoryCardSpec[] = [
  {
    id: "rights",
    title: "Pre-cleared rights",
    description:
      "Each creator explicitly consented. Permission records stay attached to every file.",
    alt: "Pre-cleared consent seal",
    mutedSrc: "/assets/ai-teams-story/trail-1-rights-muted.svg",
    activeSrc: "/assets/ai-teams-story/trail-1-rights-active.svg",
  },
  {
    id: "receipts",
    title: "Audit-ready receipts",
    description:
      "Export clear usage logs for legal teams, customers, or regulators.",
    alt: "Audit-ready usage toggle",
    mutedSrc: "/assets/ai-teams-story/trail-2-receipts-muted.svg",
    activeSrc: "/assets/ai-teams-story/trail-2-receipts-active.svg",
  },
  {
    id: "license",
    title: "One standard license",
    description: "One agreement covers every creator and dataset you access.",
    alt: "Standard license agreement shield",
    mutedSrc: "/assets/ai-teams-story/trail-3-license-muted.svg",
    activeSrc: "/assets/ai-teams-story/trail-3-license-active.svg",
  },
];

// White section frames wait briefly after entry/header, then glide in smoothly bottom-to-top, left-to-right
const SCRAPED_REVEAL_WINDOWS: readonly [number, number][] = [
  [0.04, 0.19],
  [0.1, 0.25],
  [0.16, 0.31],
];

// Teal section frames follow cleanly after the #225560 sheet sweeps up
const TRAIL_REVEAL_WINDOWS: readonly [number, number][] = [
  [0.66, 0.79],
  [0.72, 0.85],
  [0.78, 0.91],
];

interface AiStoryTileProps {
  variant: "scraped" | "trail";
  card: AiStoryCardSpec;
  index: number;
  isActive: boolean;
  revealProgress?: MotionValue<number>;
  reducedMotion: boolean;
  onHoverChange: (hovered: boolean) => void;
  onTogglePin: () => void;
}

function AiStoryTile({
  variant,
  card,
  index,
  isActive,
  revealProgress,
  reducedMotion,
  onHoverChange,
  onTogglePin,
}: AiStoryTileProps) {
  const zeroProgress = useMotionValue(0);
  const progressSource = revealProgress ?? zeroProgress;
  const isTrail = variant === "trail";
  const windows = isTrail ? TRAIL_REVEAL_WINDOWS : SCRAPED_REVEAL_WINDOWS;
  const [start, end] = windows[index];
  const fadeEnd = start + (end - start) * 0.55;

  const slideY = useTransform(progressSource, [start, end], [120, 0], {
    ease: isTrail ? EASE_OUT_EXPO_FN : EASE_SCROLL_REVEAL_FN,
  });
  const slideOpacity = useTransform(progressSource, [start, fadeEnd], [0, 1], {
    ease: isTrail ? EASE_OUT_EXPO_FN : EASE_SCROLL_REVEAL_FN,
  });

  const shouldSlideReveal = !reducedMotion && Boolean(revealProgress);

  const focusOutline = isTrail
    ? "focus-visible:outline-[var(--white)]"
    : "focus-visible:outline-[var(--neutral)]";
  const textColor = isTrail ? "text-[var(--white)]" : "text-[var(--neutral)]";

  return (
    <motion.div
      data-ai-story-card-motion={card.id}
      style={
        shouldSlideReveal
          ? {
              y: slideY,
              opacity: slideOpacity,
              willChange: "transform, opacity",
            }
          : undefined
      }
      className="flex w-full justify-center lg:flex-1 lg:min-w-0"
    >
      <motion.button
        type="button"
        data-ai-story-card={card.id}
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
        className={`group flex cursor-pointer flex-col items-center justify-center p-[6px] text-center focus-visible:outline-2 focus-visible:outline-offset-4 lg:w-full lg:items-start lg:gap-[12px] lg:p-[20px] lg:text-left ${focusOutline}`}
      >
        <div className="relative size-[min(126px,14.5dvh)] shrink-0 sm:size-[184px] lg:mx-auto lg:aspect-square lg:size-auto lg:w-full lg:max-w-[min(100%,33dvh)]">
          <img
            src={card.mutedSrc}
            alt={card.alt}
            draggable={false}
            className={`pointer-events-none block size-full object-contain transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              isActive ? "opacity-0" : "opacity-100"
            }`}
          />
          <img
            src={card.activeSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`pointer-events-none absolute inset-0 block size-full object-contain transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              isActive ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>

        {/* Mobile expands inline beneath centered icon (like Without/With Provena); Desktop reserves fixed height to avoid hover jitter */}
        <div className="mt-[6px] min-h-[20px] w-full max-w-[310px] overflow-hidden lg:mt-[12px] lg:min-h-[188px] lg:max-w-none">
          <AnimatePresence mode="wait">
            {isActive && (
              <motion.div
                key={card.id}
                data-ai-story-card-copy={card.id}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reducedMotion
                    ? { opacity: 0, transition: { duration: 0.01 } }
                    : { opacity: 0, y: 4, transition: { duration: 0.16 } }
                }
                transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                className={`flex w-full flex-col items-center gap-[6px] text-center leading-none text-balance lg:items-start lg:gap-[20px] lg:text-left ${textColor}`}
              >
                <p className="font-sans text-[22px] font-medium leading-none tracking-[-1.6px] sm:text-[28px] lg:text-[42px] xl:text-[48px] lg:tracking-[-3.5px] xl:tracking-[-4px]">
                  {card.title}
                </p>
                <p className="font-mono text-[13px] font-normal leading-[1.2] tracking-[-0.8px] sm:text-[15px] lg:text-[20px] xl:text-[24px] lg:leading-none lg:tracking-[-2px]">
                  {card.description}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.button>
    </motion.div>
  );
}

function ScrapedHeader() {
  return (
    <div className="flex w-full shrink-0 flex-col items-center gap-[10px] text-center text-[var(--neutral)] lg:gap-[20px] lg:px-[80px]">
      <h2
        id="ai-teams-story-heading"
        className="w-full font-sans text-[40px] font-normal leading-none tracking-[-3.2px] text-balance sm:text-[56px] sm:tracking-[-4.5px] lg:text-[72px] lg:tracking-[-6px]"
      >
        Scraped at scale. Short on quality
      </h2>
      <p className="max-w-[1200px] font-mono text-[15px] font-normal leading-[1.15] tracking-[-1.4px] text-balance sm:text-[18px] lg:text-[20px] lg:leading-none lg:tracking-[-2px]">
        Web-scraped data creates problems that compound over time — recycled
        outputs, missing regional expertise, and growing legal exposure.
      </p>
    </div>
  );
}

function PaperTrailHeader() {
  return (
    <div className="flex w-full shrink-0 flex-col items-center text-center text-[var(--white)] lg:px-[80px]">
      <h2 className="w-full font-sans text-[40px] font-normal leading-none tracking-[-3.2px] text-balance sm:text-[56px] sm:tracking-[-4.5px] lg:text-[72px] lg:tracking-[-6px]">
        The paper trail comes with the data.
      </h2>
    </div>
  );
}

interface InteractiveStageProps {
  pinnedScrapedIdx: number | null;
  hoveredScrapedIdx: number | null;
  pinnedTrailIdx: number | null;
  hoveredTrailIdx: number | null;
  setPinnedScrapedIdx: (
    value: number | null | ((prev: number | null) => number | null),
  ) => void;
  setHoveredScrapedIdx: (value: number | null) => void;
  setPinnedTrailIdx: (
    value: number | null | ((prev: number | null) => number | null),
  ) => void;
  setHoveredTrailIdx: (value: number | null) => void;
}

function AnimatedAiTeamsStory({
  pinnedScrapedIdx,
  hoveredScrapedIdx,
  pinnedTrailIdx,
  hoveredTrailIdx,
  setPinnedScrapedIdx,
  setHoveredScrapedIdx,
  setPinnedTrailIdx,
  setHoveredTrailIdx,
}: InteractiveStageProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [storyPhase, setStoryPhase] = useState<"without" | "with">("without");
  const [navOffsetPx, setNavOffsetPx] = useState<number | null>(null);
  const [stickyHeightPx, setStickyHeightPx] = useState<number | null>(null);
  const [stepBackScale, setStepBackScale] = useState<number>(0.9444);

  useLayoutEffect(() => {
    const measure = () => {
      const headerEl = document.querySelector("header");
      const navH = headerEl
        ? Math.round(headerEl.getBoundingClientRect().height)
        : window.innerWidth >= 1024
          ? 100
          : 68;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const targetScale =
        vw > 0 ? Math.min(0.9444, Math.max(0.7964, (vw - 80) / vw)) : 0.9444;

      setNavOffsetPx(navH);
      setStickyHeightPx(Math.max(520, vh - navH));
      setStepBackScale(targetScale);
    };

    measure();
    const ro = new ResizeObserver(() => measure());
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
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 30,
    restDelta: 0.0005,
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const nextPhase = latest >= 0.62 ? "with" : "without";
    setStoryPhase((prev) => (prev === nextPhase ? prev : nextPhase));
  });

  const scrapedScale = useTransform(
    smoothProgress,
    [0.35, 0.56],
    [1, stepBackScale],
    { ease: EASE_OUT_EXPO_FN },
  );
  const scrapedOpacity = useTransform(smoothProgress, [0.35, 0.56], [1, 0.9], {
    ease: EASE_OUT_EXPO_FN,
  });
  const trailSheetY = useTransform(
    smoothProgress,
    [0.5, 0.72],
    ["102%", "0%"],
    { ease: EASE_OUT_EXPO_FN },
  );

  const activeScrapedIdx = hoveredScrapedIdx ?? pinnedScrapedIdx;
  const activeTrailIdx = hoveredTrailIdx ?? pinnedTrailIdx;

  return (
    <section
      aria-labelledby="ai-teams-story-heading"
      data-ai-teams-story-section
      data-story-phase={storyPhase}
      className="relative mt-[60px] ml-[calc(50%-50vw)] w-screen bg-[var(--white)] lg:mt-[100px]"
    >
      <div ref={trackRef} className="relative h-[440dvh] w-full">
        <div
          data-ai-story-sticky-viewport
          style={
            navOffsetPx !== null && stickyHeightPx !== null
              ? { top: `${navOffsetPx}px`, height: `${stickyHeightPx}px` }
              : undefined
          }
          className="sticky top-[68px] h-[calc(100dvh-68px)] w-full overflow-hidden bg-[var(--neutral)] lg:top-[100px] lg:h-[calc(100dvh-100px)]"
        >
          {/* Stage 1: Scraped at scale. Short on quality (2229:8904 -> 2233:9002) */}
          <motion.div
            data-ai-story-stage="scraped"
            style={{
              scale: scrapedScale,
              opacity: scrapedOpacity,
              transformOrigin: "center top",
              willChange: "transform, opacity",
            }}
            className={`absolute inset-0 bg-[var(--white)] ${
              storyPhase === "without"
                ? "pointer-events-auto"
                : "pointer-events-none"
            }`}
          >
            <div className="mx-auto flex size-full max-w-[1440px] flex-col justify-between px-[20px] pt-[52px] pb-[16px] sm:pt-[64px] lg:px-[40px] lg:pt-[clamp(48px,7dvh,100px)] lg:pb-[32px]">
              <ScrapedHeader />

              <div className="my-auto flex w-full flex-col items-center justify-center gap-[4px] sm:gap-[16px] lg:flex-row lg:items-start lg:gap-[40px]">
                {SCRAPED_CARDS.map((card, idx) => (
                  <AiStoryTile
                    key={card.id}
                    variant="scraped"
                    card={card}
                    index={idx}
                    isActive={activeScrapedIdx === idx}
                    revealProgress={smoothProgress}
                    reducedMotion={false}
                    onHoverChange={(hovered) =>
                      setHoveredScrapedIdx(hovered ? idx : null)
                    }
                    onTogglePin={() => {
                      setHoveredScrapedIdx(null);
                      setPinnedScrapedIdx((prev) => (prev === idx ? null : idx));
                    }}
                  />
                ))}
              </div>
            </div>
          </motion.div>

          {/* Stage 2: The paper trail comes with the data. (2229:8905 -> 2233:8969) */}
          <motion.div
            data-ai-story-stage="trail"
            style={{
              y: trailSheetY,
              willChange: "transform",
            }}
            className={`absolute inset-x-0 top-[40px] bottom-0 overflow-hidden bg-[var(--blue)] ${
              storyPhase === "with"
                ? "pointer-events-auto"
                : "pointer-events-none"
            }`}
          >
            <div className="mx-auto flex size-full max-w-[1440px] flex-col justify-between px-[20px] pt-[28px] pb-[16px] sm:pt-[40px] lg:px-[40px] lg:pt-[clamp(44px,7dvh,100px)] lg:pb-[32px]">
              <PaperTrailHeader />

              <div className="my-auto flex w-full flex-col items-center justify-center gap-[4px] sm:gap-[16px] lg:flex-row lg:items-start lg:gap-[40px]">
                {PAPER_TRAIL_CARDS.map((card, idx) => (
                  <AiStoryTile
                    key={card.id}
                    variant="trail"
                    card={card}
                    index={idx}
                    isActive={activeTrailIdx === idx}
                    revealProgress={smoothProgress}
                    reducedMotion={false}
                    onHoverChange={(hovered) =>
                      setHoveredTrailIdx(hovered ? idx : null)
                    }
                    onTogglePin={() => {
                      setHoveredTrailIdx(null);
                      setPinnedTrailIdx((prev) => (prev === idx ? null : idx));
                    }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/**
 * Sticky scroll-choreographed transition for For AI Teams:
 * 1. White "Scraped at scale. Short on quality" (2229:8904) reveals header first, then staggers cards upward left-to-right.
 * 2. Receding backdrop reveals #171219 frame as teal "The paper trail comes with the data." (2229:8905) sweeps up.
 * 3. Hovering or clicking any frame reveals its active high-contrast SVG + Title & Description (2233:9002 / 2233:8969).
 */
export function AiTeamsValueStorySection() {
  const reducedMotion = Boolean(useReducedMotion());
  const [hasMounted, setHasMounted] = useState(false);

  const [pinnedScrapedIdx, setPinnedScrapedIdx] = useState<number | null>(null);
  const [hoveredScrapedIdx, setHoveredScrapedIdx] = useState<number | null>(null);
  const [pinnedTrailIdx, setPinnedTrailIdx] = useState<number | null>(null);
  const [hoveredTrailIdx, setHoveredTrailIdx] = useState<number | null>(null);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const prefersReducedMotion = hasMounted && reducedMotion;

  if (prefersReducedMotion) {
    const activeScrapedIdx = hoveredScrapedIdx ?? pinnedScrapedIdx;
    const activeTrailIdx = hoveredTrailIdx ?? pinnedTrailIdx;

    return (
      <section
        aria-labelledby="ai-teams-story-heading"
        data-ai-teams-story-section
        data-story-phase="with"
        className="relative mt-[60px] ml-[calc(50%-50vw)] flex w-screen flex-col lg:mt-[100px]"
      >
        <div className="w-full bg-[var(--white)]">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-[28px] px-[20px] py-[64px] lg:gap-[40px] lg:px-[40px] lg:py-[100px]">
            <ScrapedHeader />
            <div className="flex w-full flex-col items-center justify-center gap-[4px] sm:gap-[16px] lg:flex-row lg:items-start lg:gap-[40px]">
              {SCRAPED_CARDS.map((card, idx) => (
                <AiStoryTile
                  key={card.id}
                  variant="scraped"
                  card={card}
                  index={idx}
                  isActive={activeScrapedIdx === idx}
                  reducedMotion
                  onHoverChange={(hovered) =>
                    setHoveredScrapedIdx(hovered ? idx : null)
                  }
                  onTogglePin={() => {
                    setHoveredScrapedIdx(null);
                    setPinnedScrapedIdx((prev) => (prev === idx ? null : idx));
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="w-full bg-[var(--neutral)] pt-[40px]">
          <div className="w-full bg-[var(--blue)]">
            <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-[28px] px-[20px] py-[64px] lg:gap-[40px] lg:px-[40px] lg:py-[100px]">
              <PaperTrailHeader />
              <div className="flex w-full flex-col items-center justify-center gap-[4px] sm:gap-[16px] lg:flex-row lg:items-start lg:gap-[40px]">
                {PAPER_TRAIL_CARDS.map((card, idx) => (
                  <AiStoryTile
                    key={card.id}
                    variant="trail"
                    card={card}
                    index={idx}
                    isActive={activeTrailIdx === idx}
                    reducedMotion
                    onHoverChange={(hovered) =>
                      setHoveredTrailIdx(hovered ? idx : null)
                    }
                    onTogglePin={() => {
                      setHoveredTrailIdx(null);
                      setPinnedTrailIdx((prev) => (prev === idx ? null : idx));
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

  return (
    <AnimatedAiTeamsStory
      pinnedScrapedIdx={pinnedScrapedIdx}
      hoveredScrapedIdx={hoveredScrapedIdx}
      pinnedTrailIdx={pinnedTrailIdx}
      hoveredTrailIdx={hoveredTrailIdx}
      setPinnedScrapedIdx={setPinnedScrapedIdx}
      setHoveredScrapedIdx={setHoveredScrapedIdx}
      setPinnedTrailIdx={setPinnedTrailIdx}
      setHoveredTrailIdx={setHoveredTrailIdx}
    />
  );
}
