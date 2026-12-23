"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  cubicBezier,
  motion,
  MotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEarlyAccess } from "@/components/EarlyAccessContext";

const EASE_SMOOTH_FN = cubicBezier(0.22, 1, 0.36, 1);

interface CollectionSpec {
  id: string;
  number: 1 | 2 | 3 | 4 | 5;
  title: string;
  alt: string;
  desktopSrc: string;
  mobileSrc: string;
  side: "left" | "right";
}

// Figma 2203:2770 (Desktop parts 1-5) & 2239:9500 (Mobile)
const COLLECTION_STEPS: readonly CollectionSpec[] = [
  {
    id: "journalism",
    number: 1,
    title: "Journalism & long-form publishing",
    alt: "Structured journalism and editorial articles collection",
    desktopSrc: "/assets/ai-teams-collections/collection-1-journalism.svg",
    mobileSrc: "/assets/ai-teams-collections/collection-1-journalism-mobile.svg",
    side: "left",
  },
  {
    id: "audio",
    number: 2,
    title: "Audio, voice & speech recordings",
    alt: "Studio microphone representing licensed voice and speech datasets",
    desktopSrc: "/assets/ai-teams-collections/collection-2-audio.svg",
    mobileSrc: "/assets/ai-teams-collections/collection-2-audio.svg",
    side: "right",
  },
  {
    id: "regional",
    number: 3,
    title: "Regional languages & cultural content",
    alt: "Folder upload icon representing regional language and cultural collections",
    desktopSrc: "/assets/ai-teams-collections/collection-3-regional.svg",
    mobileSrc: "/assets/ai-teams-collections/collection-3-regional.svg",
    side: "left",
  },
  {
    id: "legal",
    number: 4,
    title: "Legal, finance & business documents",
    alt: "Archived folders representing structured legal and financial records",
    desktopSrc: "/assets/ai-teams-collections/collection-4-legal.svg",
    mobileSrc: "/assets/ai-teams-collections/collection-4-legal.svg",
    side: "right",
  },
  {
    id: "visual",
    number: 5,
    title: "Visual archives & specialised media",
    alt: "Media frame representing visual archives and photography datasets",
    desktopSrc: "/assets/ai-teams-collections/collection-5-visual.svg",
    mobileSrc: "/assets/ai-teams-collections/collection-5-visual.svg",
    side: "left",
  },
];

// Scroll progress windows:
// Text & Image transition/slide first, THEN Explore pops up from beneath.
const TEXT_WINDOWS: readonly [number, number, number, number][] = [
  [0.0, 0.01, 0.17, 0.23],
  [0.18, 0.24, 0.36, 0.42],
  [0.37, 0.43, 0.55, 0.61],
  [0.56, 0.62, 0.74, 0.8],
  [0.75, 0.81, 1.0, 1.0],
];

const IMAGE_WINDOWS: readonly [number, number, number, number][] = [
  [0.0, 0.07, 0.17, 0.22],
  [0.19, 0.26, 0.36, 0.41],
  [0.38, 0.45, 0.55, 0.6],
  [0.57, 0.64, 0.74, 0.79],
  [0.76, 0.83, 1.0, 1.0],
];

const BUTTON_WINDOWS: readonly [number, number, number, number][] = [
  [0.06, 0.11, 0.15, 0.18],
  [0.25, 0.29, 0.34, 0.37],
  [0.44, 0.48, 0.53, 0.56],
  [0.63, 0.67, 0.72, 0.75],
  [0.82, 0.86, 1.0, 1.0],
];

function CollectionHeader() {
  return (
    <div className="flex w-full shrink-0 flex-col items-center gap-[10px] text-center text-[var(--neutral)] lg:gap-[20px] lg:px-[80px]">
      <h2
        id="ai-collections-heading"
        className="w-full font-sans text-[40px] font-normal leading-none tracking-[-3.2px] text-balance sm:text-[52px] sm:tracking-[-4.2px] lg:text-[72px] lg:tracking-[-6px]"
      >
        Training data a web crawl can&apos;t give you.
      </h2>
      <p className="w-full max-w-[1200px] font-mono text-[15px] font-normal leading-[1.15] tracking-[-1px] text-balance sm:text-[18px] lg:text-[20px] lg:leading-none lg:tracking-[-2px]">
        Creator-owned, domain-specific collections with permission already
        handled.
      </p>
    </div>
  );
}

interface ImageSlotLayerProps {
  item: CollectionSpec;
  index: number;
  progress: MotionValue<number>;
  mobile?: boolean;
}

function ImageSlotLayer({
  item,
  index,
  progress,
  mobile = false,
}: ImageSlotLayerProps) {
  const [inStart, inEnd, outStart, outEnd] = IMAGE_WINDOWS[index];
  const isLast = index === COLLECTION_STEPS.length - 1;
  const fadeInEnd = inStart + (inEnd - inStart) * 0.5;

  const y = useTransform(
    progress,
    isLast ? [inStart, inEnd] : [inStart, inEnd, outStart, outEnd],
    isLast ? [120, 0] : [120, 0, 0, -90],
    { ease: EASE_SMOOTH_FN },
  );

  const opacity = useTransform(
    progress,
    isLast ? [inStart, fadeInEnd] : [inStart, fadeInEnd, outStart, outEnd],
    isLast ? [0, 1] : [0, 1, 1, 0],
    { ease: EASE_SMOOTH_FN },
  );

  const isTextLeft = item.side === "left";

  return (
    <motion.div
      data-collection-image-motion={item.id}
      style={{ y, opacity, willChange: "transform, opacity" }}
      className="col-start-1 row-start-1 flex w-full flex-col gap-[12px] lg:gap-[20px]"
    >
      <div
        className={`relative aspect-square w-full ${
          mobile
            ? "mx-auto max-w-[min(100%,26dvh)]"
            : "mx-auto max-w-[min(100%,42dvh)]"
        }`}
      >
        <img
          src={mobile ? item.mobileSrc : item.desktopSrc}
          alt={item.alt}
          draggable={false}
          className="pointer-events-none block size-full object-contain"
        />
      </div>

      <p
        data-collection-number={item.number}
        className={`w-full font-sans font-bold leading-none tracking-[-2px] text-[var(--neutral)] ${
          mobile
            ? "text-right text-[36px] sm:text-[44px]"
            : `text-[40px] xl:text-[60px] ${isTextLeft ? "text-right" : "text-left"}`
        }`}
      >
        {item.number}
      </p>
    </motion.div>
  );
}

interface TextMorphLayerProps {
  item: CollectionSpec;
  index: number;
  progress: MotionValue<number>;
  mobile?: boolean;
}

function TextMorphLayer({
  item,
  index,
  progress,
  mobile = false,
}: TextMorphLayerProps) {
  const [inStart, inEnd, outStart, outEnd] = TEXT_WINDOWS[index];
  const isFirst = index === 0;
  const isLast = index === COLLECTION_STEPS.length - 1;

  const domain =
    isFirst && isLast
      ? [0, 1]
      : isFirst
        ? [0, outStart, outEnd]
        : isLast
          ? [inStart, inEnd]
          : [inStart, inEnd, outStart, outEnd];

  const outputOpacity = isFirst
    ? [1, 1, 0]
    : isLast
      ? [0, 1]
      : [0, 1, 1, 0];

  const opacity = useTransform(progress, domain, outputOpacity, {
    ease: EASE_SMOOTH_FN,
  });

  return (
    <motion.p
      data-collection-title={item.id}
      style={{ opacity, willChange: "opacity" }}
      className={`col-start-1 row-start-1 w-full font-sans font-medium leading-none text-[var(--neutral)] text-balance ${
        mobile
          ? "text-[28px] tracking-[-2px] sm:text-[32px]"
          : "text-[36px] tracking-[-3px] xl:text-[48px] xl:tracking-[-4px]"
      }`}
    >
      {item.title}
    </motion.p>
  );
}

function AnimatedCollections({ openModal }: { openModal: () => void }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const desktopStageRef = useRef<HTMLDivElement>(null);
  const exploreBtnMeasureRef = useRef<HTMLDivElement>(null);

  const [navOffsetPx, setNavOffsetPx] = useState<number>(84);
  const [stickyHeightPx, setStickyHeightPx] = useState<number>(740);
  const [colShiftPx, setColShiftPx] = useState<number>(690);
  const [btnRightShiftPx, setBtnRightShiftPx] = useState<number>(1212);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  useLayoutEffect(() => {
    const measure = () => {
      const headerEl = document.querySelector("header");
      const navH = headerEl
        ? Math.round(headerEl.getBoundingClientRect().height)
        : window.innerWidth >= 1024
          ? 100
          : 68;
      setNavOffsetPx(navH);
      setStickyHeightPx(Math.max(540, window.innerHeight - navH));

      if (desktopStageRef.current) {
        const w = desktopStageRef.current.clientWidth;
        const gap = 20;
        const colW = (w - gap) / 2;
        setColShiftPx(colW + gap);

        const btnW = exploreBtnMeasureRef.current
          ? exploreBtnMeasureRef.current.offsetWidth
          : 126;
        setBtnRightShiftPx(Math.max(0, w - btnW));
      }
    };

    measure();
    const ro = new ResizeObserver(() => measure());
    const headerEl = document.querySelector("header");
    if (headerEl) ro.observe(headerEl);
    if (desktopStageRef.current) ro.observe(desktopStageRef.current);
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
    stiffness: 125,
    damping: 28,
    restDelta: 0.0005,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const idx =
      latest < 0.19
        ? 0
        : latest < 0.38
          ? 1
          : latest < 0.57
            ? 2
            : latest < 0.76
              ? 3
              : 4;
    setActiveIndex((prev) => (prev === idx ? prev : idx));
  });

  // Desktop Text horizontal slide keyframes: Left (0) -> Right (colShiftPx) -> Left -> Right -> Left
  const textX = useTransform(
    smoothProgress,
    [0, 0.17, 0.25, 0.36, 0.44, 0.55, 0.63, 0.74, 0.82, 1],
    [
      0,
      0,
      colShiftPx,
      colShiftPx,
      0,
      0,
      colShiftPx,
      colShiftPx,
      0,
      0,
    ],
    { ease: EASE_SMOOTH_FN },
  );

  // Desktop Explore button pops up from beneath AFTER image & text land on that side
  const buttonY = useTransform(
    smoothProgress,
    [
      0,
      BUTTON_WINDOWS[0][0],
      BUTTON_WINDOWS[0][1],
      BUTTON_WINDOWS[0][2],
      BUTTON_WINDOWS[0][3],
      BUTTON_WINDOWS[1][0],
      BUTTON_WINDOWS[1][1],
      BUTTON_WINDOWS[1][2],
      BUTTON_WINDOWS[1][3],
      BUTTON_WINDOWS[2][0],
      BUTTON_WINDOWS[2][1],
      BUTTON_WINDOWS[2][2],
      BUTTON_WINDOWS[2][3],
      BUTTON_WINDOWS[3][0],
      BUTTON_WINDOWS[3][1],
      BUTTON_WINDOWS[3][2],
      BUTTON_WINDOWS[3][3],
      BUTTON_WINDOWS[4][0],
      BUTTON_WINDOWS[4][1],
      1,
    ],
    [
      56,
      56,
      0,
      0,
      56,
      56,
      0,
      0,
      56,
      56,
      0,
      0,
      56,
      56,
      0,
      0,
      56,
      56,
      0,
      0,
    ],
    { ease: EASE_SMOOTH_FN },
  );

  const buttonOpacity = useTransform(
    smoothProgress,
    [
      0,
      BUTTON_WINDOWS[0][0],
      BUTTON_WINDOWS[0][1],
      BUTTON_WINDOWS[0][2],
      BUTTON_WINDOWS[0][3],
      BUTTON_WINDOWS[1][0],
      BUTTON_WINDOWS[1][1],
      BUTTON_WINDOWS[1][2],
      BUTTON_WINDOWS[1][3],
      BUTTON_WINDOWS[2][0],
      BUTTON_WINDOWS[2][1],
      BUTTON_WINDOWS[2][2],
      BUTTON_WINDOWS[2][3],
      BUTTON_WINDOWS[3][0],
      BUTTON_WINDOWS[3][1],
      BUTTON_WINDOWS[3][2],
      BUTTON_WINDOWS[3][3],
      BUTTON_WINDOWS[4][0],
      BUTTON_WINDOWS[4][1],
      1,
    ],
    [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1],
    { ease: EASE_SMOOTH_FN },
  );

  const buttonX = useTransform(
    smoothProgress,
    [0, 0.19, 0.2, 0.38, 0.39, 0.57, 0.58, 0.76, 0.77, 1],
    [
      0,
      0,
      btnRightShiftPx,
      btnRightShiftPx,
      0,
      0,
      btnRightShiftPx,
      btnRightShiftPx,
      0,
      0,
    ],
  );

  const activeStep = COLLECTION_STEPS[activeIndex];

  return (
    <section
      aria-labelledby="ai-collections-heading"
      data-ai-collections-section
      data-active-collection={activeStep.number}
      className="relative mt-0 ml-[calc(50%-50vw)] w-screen bg-[var(--white)]"
    >
      <div ref={trackRef} className="relative h-[660dvh] w-full">
        <div
          data-ai-collections-sticky
          style={{ top: `${navOffsetPx}px`, height: `${stickyHeightPx}px` }}
          className="sticky top-[68px] h-[calc(100dvh-68px)] w-full overflow-hidden bg-[var(--white)] lg:top-[100px] lg:h-[calc(100dvh-100px)]"
        >
          <div className="mx-auto flex size-full max-w-[1440px] flex-col justify-between px-[20px] pt-[28px] pb-[20px] sm:pt-[40px] lg:px-[40px] lg:pt-[clamp(36px,5.5dvh,80px)] lg:pb-[36px]">
            <CollectionHeader />

            {/* Desktop Alternating Morph Showcase (2203:2770) */}
            <div
              ref={desktopStageRef}
              className="my-auto hidden w-full flex-col gap-[24px] lg:flex xl:gap-[36px]"
            >
              {/* Held Frame: Fixed height container where Images rise from underneath and Text slides horizontally across */}
              <div className="relative grid w-full grid-cols-2 items-end gap-[20px]">
                {/* Left Image Slot (Hosts Parts 2 & 4) */}
                <div className="col-start-1 row-start-1 grid w-full overflow-hidden">
                  {[COLLECTION_STEPS[1], COLLECTION_STEPS[3]].map((item) => {
                    const idx = item.number - 1;
                    return (
                      <ImageSlotLayer
                        key={item.id}
                        item={item}
                        index={idx}
                        progress={smoothProgress}
                      />
                    );
                  })}
                </div>

                {/* Right Image Slot (Hosts Parts 1, 3 & 5) */}
                <div className="col-start-2 row-start-1 grid w-full overflow-hidden">
                  {[
                    COLLECTION_STEPS[0],
                    COLLECTION_STEPS[2],
                    COLLECTION_STEPS[4],
                  ].map((item) => {
                    const idx = item.number - 1;
                    return (
                      <ImageSlotLayer
                        key={item.id}
                        item={item}
                        index={idx}
                        progress={smoothProgress}
                      />
                    );
                  })}
                </div>

                {/* Morphing Title Layer gliding smoothly left <-> right over the held 2-column stage */}
                <motion.div
                  data-collection-text-track
                  style={{ x: textX, willChange: "transform" }}
                  className="pointer-events-none col-start-1 row-start-1 grid w-full items-end self-end"
                >
                  {COLLECTION_STEPS.map((item, idx) => (
                    <TextMorphLayer
                      key={item.id}
                      item={item}
                      index={idx}
                      progress={smoothProgress}
                    />
                  ))}
                </motion.div>
              </div>

              {/* Clipped Floor where Explore Button slides up from underneath AFTER transition settles */}
              <div className="relative w-full overflow-hidden">
                <motion.div
                  style={{ x: buttonX, y: buttonY, opacity: buttonOpacity }}
                  className="inline-flex"
                >
                  <div ref={exploreBtnMeasureRef} className="inline-flex">
                    <button
                      type="button"
                      data-collection-explore-desktop
                      onClick={(e) => {
                        if (e.detail > 0) e.currentTarget.blur();
                        openModal();
                      }}
                      aria-label={`Explore ${activeStep.title}`}
                      className="nav-cta-tile !text-[24px] whitespace-nowrap"
                    >
                      Explore
                    </button>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Mobile Vertical Stack Showcase (2239:9500) */}
            <div className="my-auto flex w-full flex-col items-start justify-center gap-[16px] sm:gap-[20px] lg:hidden">
              <div className="grid w-full overflow-hidden">
                {COLLECTION_STEPS.map((item, idx) => (
                  <ImageSlotLayer
                    key={item.id}
                    item={item}
                    index={idx}
                    progress={smoothProgress}
                    mobile
                  />
                ))}
              </div>

              <div className="grid w-full items-start">
                {COLLECTION_STEPS.map((item, idx) => (
                  <TextMorphLayer
                    key={item.id}
                    item={item}
                    index={idx}
                    progress={smoothProgress}
                    mobile
                  />
                ))}
              </div>

              <div className="w-full overflow-hidden">
                <motion.div style={{ y: buttonY, opacity: buttonOpacity }}>
                  <button
                    type="button"
                    data-collection-explore-mobile
                    onClick={(e) => {
                      if (e.detail > 0) e.currentTarget.blur();
                      openModal();
                    }}
                    aria-label={`Explore ${activeStep.title}`}
                    className="nav-cta-tile w-full text-center !text-[22px] sm:!text-[24px]"
                  >
                    Explore
                  </button>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AiTeamsCollectionsSection() {
  const { openModal } = useEarlyAccess();
  const osReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const prefersReducedMotion = hasMounted && Boolean(osReducedMotion);

  if (prefersReducedMotion) {
    return (
      <section
        aria-labelledby="ai-collections-heading"
        data-ai-collections-section
        data-active-collection="5"
        className="relative mt-0 ml-[calc(50%-50vw)] w-screen bg-[var(--white)]"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[64px] px-[20px] py-[64px] lg:gap-[80px] lg:px-[40px] lg:py-[100px]">
          <CollectionHeader />

          {COLLECTION_STEPS.map((item) => {
            const isLeft = item.side === "left";
            return (
              <div
                key={item.id}
                className={`flex w-full flex-col gap-[24px] lg:gap-[40px] ${
                  isLeft ? "lg:items-start" : "lg:items-end"
                }`}
              >
                <div
                  className={`flex w-full flex-col gap-[20px] lg:flex-row lg:items-center ${
                    isLeft ? "" : "lg:flex-row-reverse"
                  }`}
                >
                  <div className="flex flex-1 flex-col justify-end">
                    <h3 className="font-sans text-[30px] font-medium leading-none tracking-[-2px] text-[var(--neutral)] lg:text-[48px] lg:tracking-[-4px]">
                      {item.title}
                    </h3>
                  </div>
                  <div className="flex flex-1 flex-col gap-[20px]">
                    <div className="aspect-square w-full">
                      <img
                        src={item.desktopSrc}
                        alt={item.alt}
                        className="block size-full object-contain"
                      />
                    </div>
                    <p
                      data-collection-number={item.number}
                      className={`font-sans text-[40px] font-bold leading-none tracking-[-2px] text-[var(--neutral)] lg:text-[60px] ${
                        isLeft ? "text-right" : "text-right lg:text-left"
                      }`}
                    >
                      {item.number}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openModal()}
                  className="nav-cta-tile w-full text-center !text-[24px] lg:w-auto"
                >
                  Explore
                </button>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return <AnimatedCollections openModal={openModal} />;
}
