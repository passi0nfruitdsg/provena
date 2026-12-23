"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { BUY_REQUESTS } from "./data";

const SECTION_LOOP_SPEED_PX_PER_SEC = 24;

/**
 * Section 3 (Figma 2170:10059 Desktop & 2174:13488 Mobile): "Know who uses your work."
 * Standard two-column layout on desktop (left heading + bottom caption; right #225560
 * teal-framed Buy requests card clipped cleanly on right/bottom) and vertical stack
 * on mobile, with a gradual continuous looped scroll on Buy requests.
 */
export function DataOwnersRequestsZoomSection() {
  const prefersReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);

  const firstSetRef = useRef<HTMLDivElement>(null);
  const [loopHeight, setLoopHeight] = useState<number>(0);
  const loopY = useMotionValue(0);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const isReducedMotion = hasMounted && Boolean(prefersReducedMotion);
  const isPaused =
    isReducedMotion || isHovered || isFocusWithin || selectedId !== null;

  useLayoutEffect(() => {
    const el = firstSetRef.current;
    if (!el) return;

    const measure = () => {
      setLoopHeight(el.offsetHeight);
    };
    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [selectedId]);

  useEffect(() => {
    if (isReducedMotion) {
      loopY.set(0);
    }
  }, [isReducedMotion, loopY]);

  useAnimationFrame((_, delta) => {
    if (isPaused || loopHeight <= 0) return;
    const clampedDelta = Math.min(delta, 50);
    let next = loopY.get() - (clampedDelta / 1000) * SECTION_LOOP_SPEED_PX_PER_SEC;
    if (next <= -loopHeight) {
      next += loopHeight;
    }
    loopY.set(next);
  });

  return (
    <section
      aria-label="Know who uses your work"
      data-section="requests-zoom"
      className="w-full bg-[var(--white)] py-[60px] lg:py-[100px]"
    >
      <div className="flex w-full flex-col gap-[20px] lg:flex-row lg:items-stretch lg:gap-[40px]">
        {/* Left Copy Column (2170:10070 Desktop / 2174:13489 Mobile) */}
        <div className="flex flex-col items-center gap-[20px] text-center text-[var(--neutral)] lg:min-w-0 lg:flex-1 lg:items-start lg:justify-between lg:self-stretch lg:text-left">
          <h2 className="w-full font-sans text-[44px] font-normal leading-none tracking-[-3.6px] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[72px] lg:tracking-[-6px]">
            Know who uses your work.
          </h2>

          <p className="w-full font-mono text-[16px] font-normal leading-none tracking-[-1.5px] text-balance lg:text-[24px]">
            These are the content types AI teams are actively seeking.
          </p>
        </div>

        {/* Right Teal-Framed Buy Requests Card (2174:10677 Desktop / 2174:13758 Mobile) */}
        <div
          data-zoom-stage="requests"
          className="relative h-[580px] w-full overflow-hidden bg-[var(--blue)] pt-[20px] pl-[20px] sm:h-[702px] lg:flex-1 lg:pt-[80px] lg:pl-[80px]"
        >
          <div className="flex w-[640px] flex-col bg-[#e8e7e8] p-[20px] sm:w-[920px] lg:w-[1280px]">
            <div className="flex w-full items-start justify-between py-[20px]">
              <h3 className="font-sans text-[40px] font-medium leading-none tracking-[-2px] text-[var(--neutral)] lg:text-[48px]">
                Buy requests
              </h3>
              <span className="bg-[var(--grey-2)] p-[12px] font-mono text-[16px] font-light leading-none tracking-[-2px] text-[var(--neutral)]">
                See all
              </span>
            </div>

            <div
              data-requests-marquee-window
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setIsHovered(true);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") setIsHovered(false);
              }}
              onFocusCapture={() => setIsFocusWithin(true)}
              onBlurCapture={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setIsFocusWithin(false);
                }
              }}
              className="h-[460px] w-full overflow-hidden sm:h-[540px]"
            >
              <motion.div
                data-requests-loop-track
                style={
                  isReducedMotion
                    ? undefined
                    : { y: loopY, willChange: "transform" }
                }
                className="flex w-full flex-col"
              >
                <div ref={firstSetRef} className="flex w-full flex-col">
                  {BUY_REQUESTS.map((req) => {
                    const active = selectedId === req.id;
                    return (
                      <button
                        key={`${req.id}-a`}
                        type="button"
                        onClick={() =>
                          setSelectedId((prev) =>
                            prev === req.id ? null : req.id,
                          )
                        }
                        aria-pressed={active}
                        className={`flex w-full cursor-pointer items-start justify-between gap-[40px] border-b border-[var(--white-w400)] p-[20px] text-left font-mono transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--blue)] ${active
                          ? "bg-[var(--neutral-n500)] text-[var(--white)]"
                          : "bg-[var(--white)] text-[var(--neutral)] hover:bg-[#fafaf4]"
                          }`}
                      >
                        <div className="flex min-w-0 flex-1 flex-col gap-[12px]">
                          <span className="text-[20px] leading-none tracking-[-1px]">
                            {req.buyer}
                          </span>
                          <div className="flex w-full items-start justify-between gap-[20px]">
                            <span className="text-[16px] leading-snug tracking-[-1px] text-[var(--neutral-n75)]">
                              {active ? req.details : req.summary}
                            </span>
                            <span
                              className={`shrink-0 text-[16px] leading-none tracking-[-1px] ${active
                                ? "text-[var(--foundation-primary-p500)]"
                                : "text-[var(--neutral-n75)]"
                                }`}
                            >
                              {active ? "see less" : "see more"}
                            </span>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-start gap-[12px] leading-none tracking-[-1px]">
                          <span className="text-[16px] text-[var(--neutral-n75)]">
                            Est.
                          </span>
                          <span
                            className={`text-[20px] tabular-nums ${active
                              ? "text-[var(--white)]"
                              : "text-[var(--neutral-n500)]"
                              }`}
                          >
                            {req.estimatedPayout}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {!isReducedMotion && (
                  <div className="flex w-full flex-col" aria-hidden="true">
                    {BUY_REQUESTS.map((req) => {
                      const active = selectedId === req.id;
                      return (
                        <button
                          key={`${req.id}-b`}
                          type="button"
                          tabIndex={-1}
                          onClick={() =>
                            setSelectedId((prev) =>
                              prev === req.id ? null : req.id,
                            )
                          }
                          className={`flex w-full cursor-pointer items-start justify-between gap-[40px] border-b border-[var(--white-w400)] p-[20px] text-left font-mono transition-colors duration-200 ${active
                            ? "bg-[var(--neutral-n500)] text-[var(--white)]"
                            : "bg-[var(--white)] text-[var(--neutral)] hover:bg-[#fafaf4]"
                            }`}
                        >
                          <div className="flex min-w-0 flex-1 flex-col gap-[12px]">
                            <span className="text-[20px] leading-none tracking-[-1px]">
                              {req.buyer}
                            </span>
                            <div className="flex w-full items-start justify-between gap-[20px]">
                              <span className="text-[16px] leading-snug tracking-[-1px] text-[var(--neutral-n75)]">
                                {active ? req.details : req.summary}
                              </span>
                              <span
                                className={`shrink-0 text-[16px] leading-none tracking-[-1px] ${active
                                  ? "text-[var(--foundation-primary-p500)]"
                                  : "text-[var(--neutral-n75)]"
                                  }`}
                              >
                                {active ? "see less" : "see more"}
                              </span>
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-col items-start gap-[12px] leading-none tracking-[-1px]">
                            <span className="text-[16px] text-[var(--neutral-n75)]">
                              Est.
                            </span>
                            <span
                              className={`text-[20px] tabular-nums ${active
                                ? "text-[var(--white)]"
                                : "text-[var(--neutral-n500)]"
                                }`}
                            >
                              {req.estimatedPayout}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
