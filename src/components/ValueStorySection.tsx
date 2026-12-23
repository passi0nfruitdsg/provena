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

interface StoryCardSpec {
  id: string;
  label: string;
  alt: string;
  primarySrc: string;
  secondarySrc: string;
}

const WITHOUT_CARDS: readonly StoryCardSpec[] = [
  {
    id: "who",
    label: "Who",
    alt: "Who can access each file",
    primarySrc: "/assets/story/story-without-1-who.svg",
    secondarySrc: "/assets/story/story-without-1-who-dim.svg",
  },
  {
    id: "what",
    label: "What",
    alt: "What files can be accessed",
    primarySrc: "/assets/story/story-without-2-what.svg",
    secondarySrc: "/assets/story/story-without-2-what-dim.svg",
  },
  {
    id: "why",
    label: "Why",
    alt: "Why each file is accessed",
    primarySrc: "/assets/story/story-without-3-why.svg",
    secondarySrc: "/assets/story/story-without-3-why-dim.svg",
  },
];

const WITH_CARDS: readonly StoryCardSpec[] = [
  {
    id: "articles",
    label: "Articles",
    alt: "Archived articles protected with Provena",
    primarySrc: "/assets/story/story-with-1-articles-muted.svg",
    secondarySrc: "/assets/story/story-with-1-articles-active.svg",
  },
  {
    id: "recordings",
    label: "Recordings",
    alt: "Audio recordings protected with Provena",
    primarySrc: "/assets/story/story-with-2-recordings-muted.svg",
    secondarySrc: "/assets/story/story-with-2-recordings-active.svg",
  },
  {
    id: "research",
    label: "Research",
    alt: "Research archives protected with Provena",
    primarySrc: "/assets/story/story-with-3-research-muted.svg",
    secondarySrc: "/assets/story/story-with-3-research-active.svg",
  },
];

// Progressive clause segments for the "Without Provena" hover/tap focus states (2148:5934/5955/5976)
const WITHOUT_HIGHLIGHT_CLAUSE = [
  "You decide who can access each file,",
  "You decide who can access each file, what files can be accessed",
  "You decide who can access each file, what files can be accessed and why.",
] as const;

const WITHOUT_DIM_CLAUSE = [
  " what files can be accessed and why. Every use produces a readable receipt and contributes to your next payout.",
  " and why. Every use produces a readable receipt and contributes to your next payout.",
  " Every use produces a readable receipt and contributes to your next payout.",
] as const;

// Staggered scroll windows [start, end] for "Without Provena" cards gliding up bottom-to-top, left-to-right after header enters
const WITHOUT_CARD_REVEAL_WINDOWS: readonly [number, number][] = [
  [0.04, 0.19],
  [0.1, 0.25],
  [0.16, 0.31],
];

// Staggered scroll windows [start, end] for "With Provena" vector frames sliding up after the teal frame arrives
const WITH_CARD_REVEAL_WINDOWS: readonly [number, number][] = [
  [0.66, 0.79],
  [0.72, 0.85],
  [0.78, 0.91],
];

interface StoryTileProps {
  variant: "without" | "with";
  card: StoryCardSpec;
  index: number;
  activeIdx: number | null;
  revealProgress?: MotionValue<number>;
  reducedMotion: boolean;
  onSelect: (index: number | null) => void;
}

/**
 * Shared interactive story tile for both "Without Provena" (hover/tap dimming) and
 * "With Provena" (staggered exponential ease-out upward glide + active white vector swap).
 */
function StoryTile({
  variant,
  card,
  index,
  activeIdx,
  revealProgress,
  reducedMotion,
  onSelect,
}: StoryTileProps) {
  const isWith = variant === "with";
  const zeroProgress = useMotionValue(0);
  const progressSource = revealProgress ?? zeroProgress;
  const revealWindows = isWith
    ? WITH_CARD_REVEAL_WINDOWS
    : WITHOUT_CARD_REVEAL_WINDOWS;
  const [start, end] = revealWindows[index];
  const fadeEnd = start + (end - start) * 0.55;

  const slideY = useTransform(progressSource, [start, end], [120, 0], {
    ease: isWith ? EASE_OUT_EXPO_FN : EASE_SCROLL_REVEAL_FN,
  });
  const slideOpacity = useTransform(progressSource, [start, fadeEnd], [0, 1], {
    ease: isWith ? EASE_OUT_EXPO_FN : EASE_SCROLL_REVEAL_FN,
  });

  const hasActive = activeIdx !== null;
  const isActive = activeIdx === index;
  const showSecondary = isWith ? isActive : hasActive && !isActive;

  const focusOutline = isWith
    ? "focus-visible:outline-[var(--white)]"
    : "focus-visible:outline-[var(--neutral)]";
  const captionColor = isWith ? "text-[var(--white)]" : "text-[var(--neutral)]";
  const mediaSize = isWith
    ? "size-[min(126px,14.5dvh)] sm:size-[184px]"
    : "size-[min(130px,15dvh)] sm:size-[188px]";

  const shouldSlideReveal = !reducedMotion && Boolean(revealProgress);

  return (
    <motion.div
      data-story-card-motion={card.id}
      style={
        shouldSlideReveal
          ? {
              y: slideY,
              opacity: slideOpacity,
              willChange: "transform, opacity",
            }
          : undefined
      }
      className="flex flex-1 justify-center lg:min-w-0"
    >
      <motion.button
        type="button"
        data-story-card={card.id}
        aria-pressed={isActive}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") onSelect(index);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") onSelect(null);
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) onSelect(index);
        }}
        onBlur={(e) => {
          if (e.relatedTarget !== null) onSelect(null);
        }}
        onClick={(e) => {
          if (e.detail > 0) {
            e.currentTarget.blur();
          }
          onSelect(isActive ? null : index);
        }}
        animate={reducedMotion ? undefined : { y: isActive ? -6 : 0 }}
        transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
        className={`group flex cursor-pointer flex-col items-start justify-center p-[6px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 lg:w-full lg:p-[20px] ${focusOutline}`}
      >
        <div
          className={`relative ${mediaSize} lg:mx-auto lg:aspect-square lg:size-auto lg:w-full lg:max-w-[min(100%,40dvh)]`}
        >
          <img
            src={card.primarySrc}
            alt={card.alt}
            draggable={false}
            className={`pointer-events-none block size-full object-contain transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              showSecondary ? "opacity-0" : "opacity-100"
            }`}
          />
          <img
            src={card.secondarySrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`pointer-events-none absolute inset-0 block size-full object-contain transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              showSecondary ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>

        <div className="mt-[6px] min-h-[20px] w-full overflow-hidden lg:mt-[12px] lg:min-h-[28px]">
          <AnimatePresence mode="wait">
            {isActive && (
              <motion.span
                key={card.id}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reducedMotion
                    ? { opacity: 0, transition: { duration: 0.01 } }
                    : { opacity: 0, y: 4, transition: { duration: 0.16 } }
                }
                transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                className={`block w-full font-mono text-[16px] font-normal leading-none tracking-[-1.5px] lg:text-[24px] lg:tracking-[-2px] ${captionColor}`}
              >
                {card.label}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </motion.button>
    </motion.div>
  );
}

function WithoutHeader({ activeIdx }: { activeIdx: number | null }) {
  return (
    <div className="flex w-full shrink-0 flex-col items-center gap-[10px] text-center lg:gap-[20px]">
      <h2
        id="value-story-heading"
        className="w-full font-sans text-[40px] font-normal leading-none tracking-[-3.2px] text-[var(--neutral)] text-balance sm:text-[56px] sm:tracking-[-4.5px] lg:text-[72px] lg:tracking-[-6px]"
      >
        Without Provena
      </h2>
      <p className="max-w-[1160px] font-mono text-[15px] font-normal leading-[1.15] tracking-[-1.4px] text-balance sm:text-[18px] lg:text-[24px] lg:leading-none lg:tracking-[-2px]">
        {activeIdx === null ? (
          <span className="text-[var(--neutral)]">
            You decide who can access each file, what files can be accessed and
            why. Every use produces a readable receipt and contributes to your
            next payout.
          </span>
        ) : (
          <>
            <span className="text-[var(--neutral)] transition-colors duration-300">
              {WITHOUT_HIGHLIGHT_CLAUSE[activeIdx]}
            </span>
            <span className="text-[var(--neutral-n75)] transition-colors duration-300">
              {WITHOUT_DIM_CLAUSE[activeIdx]}
            </span>
          </>
        )}
      </p>
    </div>
  );
}

function WithHeader({ hasHighlight }: { hasHighlight: boolean }) {
  return (
    <div className="flex w-full shrink-0 flex-col items-center gap-[10px] text-center lg:gap-[20px]">
      <h2
        className={`w-full font-sans text-[40px] font-normal leading-none tracking-[-3.2px] text-balance transition-colors duration-300 sm:text-[56px] sm:tracking-[-4.5px] lg:text-[72px] lg:tracking-[-6px] ${
          hasHighlight
            ? "text-[var(--foundation-blue-b75)]"
            : "text-[var(--white)]"
        }`}
      >
        With Provena
      </h2>
      <p
        className={`max-w-[1160px] font-mono text-[15px] font-normal leading-[1.15] tracking-[-1.4px] text-balance transition-colors duration-300 sm:text-[18px] lg:text-[24px] lg:leading-none lg:tracking-[-2px] ${
          hasHighlight
            ? "text-[var(--foundation-blue-b75)]"
            : "text-[var(--white)]"
        }`}
      >
        Your archived articles, recordings, and research get accessed without a
        record, attribution, or a share of the value.
      </p>
    </div>
  );
}

function AnimatedValueStory({
  activeWithoutIdx,
  activeWithIdx,
  setActiveWithoutIdx,
  setActiveWithIdx,
}: {
  activeWithoutIdx: number | null;
  activeWithIdx: number | null;
  setActiveWithoutIdx: (idx: number | null) => void;
  setActiveWithIdx: (idx: number | null) => void;
}) {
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
          : 84;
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

  const withoutScale = useTransform(
    smoothProgress,
    [0.35, 0.56],
    [1, stepBackScale],
    { ease: EASE_OUT_EXPO_FN },
  );
  const withoutOpacity = useTransform(smoothProgress, [0.35, 0.56], [1, 0.9], {
    ease: EASE_OUT_EXPO_FN,
  });
  const withSheetY = useTransform(
    smoothProgress,
    [0.5, 0.72],
    ["102%", "0%"],
    { ease: EASE_OUT_EXPO_FN },
  );

  return (
    <section
      aria-labelledby="value-story-heading"
      data-value-story-section
      data-story-phase={storyPhase}
      className="relative mt-[40px] ml-[calc(50%-50vw)] w-screen bg-[var(--white)] lg:mt-[60px]"
    >
      <div ref={trackRef} className="relative h-[440dvh] w-full">
        <div
          data-story-sticky-viewport
          style={
            navOffsetPx !== null && stickyHeightPx !== null
              ? { top: `${navOffsetPx}px`, height: `${stickyHeightPx}px` }
              : undefined
          }
          className="sticky top-[84px] h-[calc(100dvh-84px)] w-full overflow-hidden bg-[var(--neutral)] lg:top-[100px] lg:h-[calc(100dvh-100px)]"
        >
          {/* Layer 1: Without Provena (steps backward & dims to expose #171219 behind it) */}
          <motion.div
            data-story-stage="without"
            style={{
              scale: withoutScale,
              opacity: withoutOpacity,
              transformOrigin: "center top",
              willChange: "transform, opacity",
            }}
            className={`absolute inset-0 bg-[var(--white)] ${
              storyPhase === "without"
                ? "pointer-events-auto"
                : "pointer-events-none"
            }`}
          >
            <div className="mx-auto flex size-full max-w-[1440px] flex-col justify-between px-[20px] pt-[52px] pb-[18px] sm:pt-[64px] lg:px-[40px] lg:pt-[clamp(56px,8dvh,100px)] lg:pb-[36px]">
              <WithoutHeader activeIdx={activeWithoutIdx} />

              <div className="my-auto flex w-full flex-col items-center justify-center gap-[4px] sm:gap-[16px] lg:flex-row lg:gap-[40px]">
                {WITHOUT_CARDS.map((card, idx) => (
                  <StoryTile
                    key={card.id}
                    variant="without"
                    card={card}
                    index={idx}
                    activeIdx={activeWithoutIdx}
                    revealProgress={smoothProgress}
                    reducedMotion={false}
                    onSelect={setActiveWithoutIdx}
                  />
                ))}
              </div>
            </div>
          </motion.div>

          {/* Layer 2: With Provena (glides up smoothly to top-40px peek, then inner frames slide up) */}
          <motion.div
            data-story-stage="with"
            style={{
              y: withSheetY,
              willChange: "transform",
            }}
            className={`absolute inset-x-0 top-[40px] bottom-0 overflow-hidden bg-[var(--blue)] ${
              storyPhase === "with"
                ? "pointer-events-auto"
                : "pointer-events-none"
            }`}
          >
            <div className="mx-auto flex size-full max-w-[1440px] flex-col justify-between px-[20px] pt-[28px] pb-[16px] sm:pt-[40px] lg:px-[40px] lg:pt-[clamp(44px,7.5dvh,96px)] lg:pb-[36px]">
              <WithHeader hasHighlight={activeWithIdx !== null} />

              <div className="my-auto flex w-full flex-col items-center justify-center gap-[4px] sm:gap-[16px] lg:flex-row lg:gap-[40px]">
                {WITH_CARDS.map((card, idx) => (
                  <StoryTile
                    key={card.id}
                    variant="with"
                    card={card}
                    index={idx}
                    activeIdx={activeWithIdx}
                    revealProgress={smoothProgress}
                    reducedMotion={false}
                    onSelect={setActiveWithIdx}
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
 * Sticky scroll-choreographed transition between "Without Provena" (Figma 2148:6053)
 * and "With Provena" (Figma 2148:6086).
 *
 * Beat 1 [0.08 -> 0.34]: "Without Provena" steps backward (`scale` inset ~40px on each side)
 * and dims (`opacity: 1 -> 0.90`) over the `--neutral` (#171219) backdrop.
 * Beat 2 [0.28 -> 0.56]: Full-bleed teal "With Provena" sheet sweeps up from below with
 * exponential deceleration (`EASE_OUT_EXPO_FN`), landing at `top: 40px` to preserve the
 * 40px top peek of the recessed white stage flanked by #171219.
 * Beat 3 [0.50 -> 0.86]: The three "With Provena" vector frames slide upward cleanly in
 * staggered sequence, accelerating in and settling softly before the section scrolls away
 * directly into the #171219 ComparisonSection below.
 */
export function ValueStorySection() {
  const reducedMotion = Boolean(useReducedMotion());
  const [hasMounted, setHasMounted] = useState(false);
  const [activeWithoutIdx, setActiveWithoutIdx] = useState<number | null>(null);
  const [activeWithIdx, setActiveWithIdx] = useState<number | null>(null);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const prefersReducedMotion = hasMounted && reducedMotion;

  if (prefersReducedMotion) {
    return (
      <section
        aria-labelledby="value-story-heading"
        data-value-story-section
        data-story-phase="with"
        className="relative mt-[40px] ml-[calc(50%-50vw)] flex w-screen flex-col lg:mt-[60px]"
      >
        {/* Without Provena Static Stage */}
        <div className="w-full bg-[var(--white)]">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-[28px] px-[20px] py-[64px] lg:gap-[40px] lg:px-[40px] lg:py-[100px]">
            <WithoutHeader activeIdx={activeWithoutIdx} />
            <div className="flex w-full flex-col items-center justify-center gap-[16px] lg:flex-row lg:gap-[40px]">
              {WITHOUT_CARDS.map((card, idx) => (
                <StoryTile
                  key={card.id}
                  variant="without"
                  card={card}
                  index={idx}
                  activeIdx={activeWithoutIdx}
                  reducedMotion
                  onSelect={setActiveWithoutIdx}
                />
              ))}
            </div>
          </div>
        </div>

        {/* With Provena Static Stage */}
        <div className="w-full bg-[var(--neutral)] pt-[40px]">
          <div className="w-full bg-[var(--blue)]">
            <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-[28px] px-[20px] py-[64px] lg:gap-[40px] lg:px-[40px] lg:py-[100px]">
              <WithHeader hasHighlight={activeWithIdx !== null} />
              <div className="flex w-full flex-col items-center justify-center gap-[16px] lg:flex-row lg:gap-[40px]">
                {WITH_CARDS.map((card, idx) => (
                  <StoryTile
                    key={card.id}
                    variant="with"
                    card={card}
                    index={idx}
                    activeIdx={activeWithIdx}
                    reducedMotion
                    onSelect={setActiveWithIdx}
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
    <AnimatedValueStory
      activeWithoutIdx={activeWithoutIdx}
      activeWithIdx={activeWithIdx}
      setActiveWithoutIdx={setActiveWithoutIdx}
      setActiveWithIdx={setActiveWithIdx}
    />
  );
}
