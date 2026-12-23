"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  cubicBezier,
  motion,
  MotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

const EASE_SMOOTH_FN = cubicBezier(0.22, 1, 0.36, 1);

interface PromiseSpec {
  id: string;
  title: string;
  description: string;
  alt: string;
  src: string;
  side: "left" | "right";
}

// Figma 2264:11958 / 2214:8112 ("Wireframe - 250")
const PROMISES: readonly PromiseSpec[] = [
  {
    id: "fast-removal",
    title: "Fast removal",
    description:
      "Delete a file and it is pulled from buyer access within 24 hours.",
    alt: "Fast removal — isometric trash bin with lightning bolt",
    src: "/assets/about/promise-1-removal.svg",
    side: "left",
  },
  {
    id: "no-resale",
    title: "No unauthorised resale",
    description:
      "Only buyers you approve can access files under the conditions you set.",
    alt: "No unauthorised resale — isometric tag with prohibition mark",
    src: "/assets/about/promise-2-resale.svg",
    side: "right",
  },
  {
    id: "encrypted-storage",
    title: "Encrypted storage",
    description: "Content is protected at rest and in transit.",
    alt: "Encrypted storage — isometric security shield with checkmark",
    src: "/assets/about/promise-3-encryption.svg",
    side: "left",
  },
  {
    id: "audit-trail",
    title: "Clear audit trail",
    description:
      "Buyer identity, file reference, and time are visible for every access.",
    alt: "Clear audit trail — isometric verification toggle switch",
    src: "/assets/about/promise-4-audit.svg",
    side: "right",
  },
];

// Scroll progress windows modeled after AiTeamsCollectionsSection (instruction 2264:11512)
const TEXT_WINDOWS: readonly [number, number, number, number][] = [
  [0.0, 0.01, 0.21, 0.28],
  [0.22, 0.29, 0.46, 0.53],
  [0.47, 0.54, 0.71, 0.78],
  [0.72, 0.79, 1.0, 1.0],
];

const IMAGE_WINDOWS: readonly [number, number, number, number][] = [
  [0.0, 0.08, 0.21, 0.27],
  [0.23, 0.31, 0.46, 0.52],
  [0.48, 0.56, 0.71, 0.77],
  [0.73, 0.81, 1.0, 1.0],
];

function PromisesHeader() {
  return (
    <div className="flex w-full shrink-0 flex-col items-center text-center text-[var(--white)] lg:px-[80px]">
      <h2
        id="about-promises-heading"
        className="w-full font-sans text-[40px] font-normal leading-none tracking-[-3.2px] text-balance sm:text-[52px] sm:tracking-[-4.2px] lg:text-[72px] lg:tracking-[-6px]"
      >
        Promises you can hold us to.
      </h2>
    </div>
  );
}

function PromiseImageLayer({
  item,
  index,
  progress,
  mobile = false,
}: {
  item: PromiseSpec;
  index: number;
  progress: MotionValue<number>;
  mobile?: boolean;
}) {
  const [inStart, inEnd, outStart, outEnd] = IMAGE_WINDOWS[index];
  const isLast = index === PROMISES.length - 1;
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

  return (
    <motion.div
      data-promise-image-motion={item.id}
      style={{ y, opacity, willChange: "transform, opacity" }}
      className="col-start-1 row-start-1 flex w-full flex-col items-center justify-center"
    >
      <div
        className={`relative aspect-square w-full ${
          mobile
            ? "mx-auto max-w-[min(100%,38dvh)]"
            : "mx-auto max-w-[min(100%,54dvh)]"
        }`}
      >
        <img
          src={item.src}
          alt={item.alt}
          draggable={false}
          className="pointer-events-none block size-full object-contain"
        />
      </div>
    </motion.div>
  );
}

function PromiseTextLayer({
  item,
  index,
  progress,
  mobile = false,
}: {
  item: PromiseSpec;
  index: number;
  progress: MotionValue<number>;
  mobile?: boolean;
}) {
  const [inStart, inEnd, outStart, outEnd] = TEXT_WINDOWS[index];
  const isFirst = index === 0;
  const isLast = index === PROMISES.length - 1;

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
    <motion.div
      data-promise-copy={item.id}
      style={{ opacity, willChange: "opacity" }}
      className="col-start-1 row-start-1 flex w-full flex-col items-start gap-[14px] leading-none text-[var(--white)] text-balance lg:gap-[20px]"
    >
      <h3
        className={`w-full font-sans font-medium leading-none ${
          mobile
            ? "text-[30px] tracking-[-2.2px] sm:text-[36px] sm:tracking-[-2.8px]"
            : "text-[38px] tracking-[-3px] xl:text-[48px] xl:tracking-[-4px]"
        }`}
      >
        {item.title}
      </h3>
      <p
        className={`w-full font-mono font-normal leading-[1.15] ${
          mobile
            ? "text-[16px] tracking-[-1.2px] sm:text-[18px]"
            : "text-[20px] tracking-[-1.6px] xl:text-[24px] xl:leading-none xl:tracking-[-2px]"
        }`}
      >
        {item.description}
      </p>
    </motion.div>
  );
}

function AnimatedPromises() {
  const trackRef = useRef<HTMLDivElement>(null);
  const desktopStageRef = useRef<HTMLDivElement>(null);

  const [navOffsetPx, setNavOffsetPx] = useState(100);
  const [stickyHeightPx, setStickyHeightPx] = useState(800);
  const [colShiftPx, setColShiftPx] = useState(690);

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
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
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

  // Alternating horizontal text slide matching AiTeamsCollectionsSection:
  // Left (0) -> Right (colShiftPx) -> Left (0) -> Right (colShiftPx)
  const textX = useTransform(
    smoothProgress,
    [0, 0.21, 0.3, 0.46, 0.55, 0.71, 0.8, 1],
    [0, 0, colShiftPx, colShiftPx, 0, 0, colShiftPx, colShiftPx],
    { ease: EASE_SMOOTH_FN },
  );

  return (
    <section
      aria-labelledby="about-promises-heading"
      data-about-promises-section
      className="relative ml-[calc(50%-50vw)] w-screen bg-[var(--neutral)]"
    >
      <div ref={trackRef} className="relative h-[540dvh] w-full">
        <div
          data-about-promises-sticky
          style={{ top: `${navOffsetPx}px`, height: `${stickyHeightPx}px` }}
          className="sticky top-[68px] h-[calc(100dvh-68px)] w-full overflow-hidden bg-[var(--neutral)] lg:top-[100px] lg:h-[calc(100dvh-100px)]"
        >
          <div className="mx-auto flex size-full max-w-[1440px] flex-col justify-between px-[20px] pt-[32px] pb-[28px] sm:pt-[44px] lg:px-[40px] lg:pt-[clamp(40px,6dvh,88px)] lg:pb-[clamp(32px,5dvh,64px)]">
            <PromisesHeader />

            {/* Desktop Alternating Morph Showcase (2214:8112 + instruction 2264:11512) */}
            <div
              ref={desktopStageRef}
              className="my-auto hidden w-full lg:block"
            >
              <div className="relative grid w-full grid-cols-2 items-end gap-[20px]">
                {/* Left Image Slot (Hosts items 2 & 4) */}
                <div className="col-start-1 row-start-1 grid w-full overflow-hidden">
                  {[PROMISES[1], PROMISES[3]].map((item, idx) => (
                    <PromiseImageLayer
                      key={item.id}
                      item={item}
                      index={idx === 0 ? 1 : 3}
                      progress={smoothProgress}
                    />
                  ))}
                </div>

                {/* Right Image Slot (Hosts items 1 & 3) */}
                <div className="col-start-2 row-start-1 grid w-full overflow-hidden">
                  {[PROMISES[0], PROMISES[2]].map((item, idx) => (
                    <PromiseImageLayer
                      key={item.id}
                      item={item}
                      index={idx === 0 ? 0 : 2}
                      progress={smoothProgress}
                    />
                  ))}
                </div>

                {/* Sliding Title + Description Layer gliding Left <-> Right */}
                <motion.div
                  data-promise-text-track
                  style={{ x: textX, willChange: "transform" }}
                  className="pointer-events-none col-start-1 row-start-1 grid w-full items-end self-end"
                >
                  {PROMISES.map((item, idx) => (
                    <PromiseTextLayer
                      key={item.id}
                      item={item}
                      index={idx}
                      progress={smoothProgress}
                    />
                  ))}
                </motion.div>
              </div>
            </div>

            {/* Mobile Vertical Stack Showcase */}
            <div className="my-auto flex w-full flex-col items-start justify-center gap-[20px] lg:hidden">
              <div className="grid w-full overflow-hidden">
                {PROMISES.map((item, idx) => (
                  <PromiseImageLayer
                    key={item.id}
                    item={item}
                    index={idx}
                    progress={smoothProgress}
                    mobile
                  />
                ))}
              </div>

              <div className="grid w-full items-start">
                {PROMISES.map((item, idx) => (
                  <PromiseTextLayer
                    key={item.id}
                    item={item}
                    index={idx}
                    progress={smoothProgress}
                    mobile
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * About "Promises you can hold us to." section matching Figma 2264:11958 / 2214:8112.
 * Follows instruction 2264:11512 by replicating the AiTeamsCollectionsSection scroll choreography.
 */
export function AboutPromisesSection() {
  const osReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const prefersReducedMotion = hasMounted && Boolean(osReducedMotion);

  if (prefersReducedMotion) {
    return (
      <section
        aria-labelledby="about-promises-heading"
        data-about-promises-section
        className="relative ml-[calc(50%-50vw)] w-screen bg-[var(--neutral)]"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[40px] px-[20px] py-[64px] lg:px-[40px] lg:py-[100px]">
          <PromisesHeader />
          <div className="flex w-full flex-col gap-[40px]">
            {PROMISES.map((item) => {
              const isLeft = item.side === "left";
              return (
                <div
                  key={item.id}
                  className={`flex w-full flex-col gap-[20px] lg:flex-row lg:items-end ${
                    isLeft ? "" : "lg:flex-row-reverse"
                  }`}
                >
                  <div className="flex flex-1 flex-col items-start gap-[16px] leading-none text-[var(--white)] text-balance lg:gap-[20px]">
                    <h3 className="font-sans text-[32px] font-medium leading-none tracking-[-2.4px] lg:text-[48px] lg:tracking-[-4px]">
                      {item.title}
                    </h3>
                    <p className="font-mono text-[16px] font-normal leading-[1.15] tracking-[-1.2px] lg:text-[24px] lg:leading-none lg:tracking-[-2px]">
                      {item.description}
                    </p>
                  </div>
                  <div className="flex flex-1 items-center justify-center">
                    <div className="aspect-square w-full max-w-[420px] lg:max-w-[670px]">
                      <img
                        src={item.src}
                        alt={item.alt}
                        className="block size-full object-contain"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return <AnimatedPromises />;
}
