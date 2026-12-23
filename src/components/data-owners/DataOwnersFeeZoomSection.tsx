"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { BUY_REQUESTS, DASHBOARD_RECEIPTS, USAGE_MONTHS } from "./data";
import {
  HeroStreamKpiGrid,
  HeroStreamSidebar,
  HeroStreamTopBar,
} from "./DashboardOverviewPreview";
import { useHeaderOffset } from "./useHeaderOffset";

const TIMEFRAMES = ["7 days", "1 month", "3 months", "12 months"] as const;

interface MeasuredMetrics {
  vw: number;
  vh: number;
  surfaceW: number;
  surfaceH: number;
  focusCenterX: number;
  focusCenterY: number;
  focusW: number;
  focusH: number;
  targetBoxW: number;
}

/**
 * Computes offsetLeft/offsetTop relative to an un-transformed ancestor surface
 * so canvas focus stays independent of CSS transforms during animation.
 */
function offsetWithinAncestor(el: HTMLElement, ancestor: HTMLElement) {
  let left = 0;
  let top = 0;
  let cur: HTMLElement | null = el;
  while (cur && cur !== ancestor) {
    left += cur.offsetLeft;
    top += cur.offsetTop;
    cur = cur.offsetParent as HTMLElement | null;
  }
  return { left, top };
}

/**
 * Section 4 (Updated Figma 2174:14672 + 2174:14670): "Only 10 percent."
 * Desktop places the #225560 teal canvas frame on the left and copy on the right;
 * mobile places the #225560 frame on top with copy directly beneath and title below it.
 * Uses a single continuous HeroStream canvas performing a fast canvas pan across
 * the dashboard before easing onto the Apr bar cluster & Gross/Earnings indicators.
 */
export function DataOwnersFeeZoomSection() {
  const prefersReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string>("Apr");
  const [metrics, setMetrics] = useState<MeasuredMetrics>({
    vw: 600,
    vh: 540,
    surfaceW: 1200,
    surfaceH: 1700,
    focusCenterX: 660,
    focusCenterY: 790,
    focusW: 480,
    focusH: 410,
    targetBoxW: 540,
  });

  const trackRef = useRef<HTMLDivElement>(null);
  const clipViewportRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const focusBandRef = useRef<HTMLDivElement>(null);
  const aprBarRef = useRef<HTMLButtonElement>(null);
  const indicatorBoxRef = useRef<HTMLDivElement>(null);
  const navOffsetPx = useHeaderOffset();

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useLayoutEffect(() => {
    const clipEl = clipViewportRef.current;
    const surfaceEl = surfaceRef.current;
    const focusEl = focusBandRef.current;
    if (!clipEl || !surfaceEl || !focusEl) return;

    const measure = () => {
      const vw = clipEl.clientWidth || 600;
      const vh = clipEl.clientHeight || 540;
      const surfaceW = surfaceEl.offsetWidth || 1200;
      const surfaceH = surfaceEl.offsetHeight || 1700;
      const { left, top } = offsetWithinAncestor(focusEl, surfaceEl);
      const focusW = focusEl.offsetWidth || 480;
      const focusH = focusEl.offsetHeight || 410;

      // Measure actual Apr bar + Indicator readout bounds so "Accesses: 63" & Apr never clip
      let spanLeft = left + focusW * 0.16;
      let spanRight = left + focusW * 0.82;
      if (aprBarRef.current && indicatorBoxRef.current) {
        const aprOff = offsetWithinAncestor(aprBarRef.current, surfaceEl);
        const indOff = offsetWithinAncestor(indicatorBoxRef.current, surfaceEl);
        spanLeft = Math.min(aprOff.left - 135, indOff.left - 16);
        spanRight = Math.max(
          indOff.left + indicatorBoxRef.current.offsetWidth + 24,
          aprOff.left + aprBarRef.current.offsetWidth + 140,
        );
      }

      setMetrics({
        vw,
        vh,
        surfaceW,
        surfaceH,
        focusCenterX: (spanLeft + spanRight) / 2,
        focusCenterY: top + focusH * 0.52,
        focusW,
        focusH,
        targetBoxW: Math.max(480, spanRight - spanLeft),
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(clipEl);
    ro.observe(surfaceEl);
    return () => ro.disconnect();
  }, []);

  const isReducedMotion = hasMounted && Boolean(prefersReducedMotion);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // Single-canvas pan trajectory:
  // Start (2174:13829 top frame): bottom-right Receipts + Usage indicators edge
  // Hop 1: Top-left Overview KPIs (Last Month's Payout / Sidebar)
  // Hop 2: Mid-right Usage full chart & Jun..Nov columns (2174:12960 middle frame)
  // Settle: Exact measured Apr bar + Gross usage ($610.00) / Earnings ($549.00) / Accesses: 63
  const waypoints = useMemo(() => {
    const {
      vw,
      vh,
      surfaceW,
      surfaceH,
      focusCenterX,
      focusCenterY,
      targetBoxW: measuredBoxW,
    } = metrics;
    const isNarrow = vw < 460;

    const startScale = isNarrow ? 0.84 : 1.0;
    const startX = vw - surfaceW * startScale;
    const startY = Math.min(-240, vh - surfaceH * startScale);

    const hop1Scale = isNarrow ? 0.52 : 0.72;
    const hop1X = 0;
    const hop1Y = -12;

    const hop2Scale = isNarrow ? 0.66 : 0.86;
    const hop2X = vw / 2 - (surfaceW * 0.72) * hop2Scale;
    const hop2Y = vh / 2 - (focusCenterY - 40) * hop2Scale;

    const targetBoxH = 420;
    const fitW = (vw - 16) / measuredBoxW;
    const fitH = (vh - 16) / targetBoxH;
    const endScale = Math.min(1.08, Math.max(0.58, Math.min(fitW, fitH)));
    const endX = vw / 2 - focusCenterX * endScale;
    const endY = vh / 2 - focusCenterY * endScale;

    return {
      input: [0, 0.1, 0.28, 0.48, 0.66, 0.78, 0.88],
      x: [
        startX,
        startX - 40,
        hop1X,
        hop2X,
        endX * 0.88 + hop2X * 0.12,
        endX - 8,
        endX,
      ],
      y: [
        startY,
        startY + 40,
        hop1Y,
        hop2Y,
        endY * 0.88 + hop2Y * 0.12,
        endY + 6,
        endY,
      ],
      scale: [
        startScale,
        startScale * 0.94,
        hop1Scale,
        hop2Scale,
        endScale * 0.94,
        endScale * 0.99,
        endScale,
      ],
      endX,
      endY,
      endScale,
    };
  }, [metrics]);

  const canvasX = useTransform(scrollYProgress, waypoints.input, waypoints.x);
  const canvasY = useTransform(scrollYProgress, waypoints.input, waypoints.y);
  const canvasScale = useTransform(
    scrollYProgress,
    waypoints.input,
    waypoints.scale,
  );

  const activeDatum =
    USAGE_MONTHS.find((m) => m.month === selectedMonth) ?? USAGE_MONTHS[4];

  return (
    <section
      aria-label="Only 10 percent fee breakdown"
      data-section="fee-zoom"
      data-selected-month={selectedMonth}
      className="w-full bg-[var(--white)]"
    >
      <div
        ref={trackRef}
        className={`relative w-full ${
          isReducedMotion ? "min-h-fit py-[60px] lg:py-[100px]" : "h-[280dvh]"
        }`}
      >
        <div
          className={`${
            isReducedMotion
              ? "relative"
              : "sticky flex flex-col justify-center py-[24px] lg:py-[56px]"
          } w-full`}
          style={
            isReducedMotion
              ? undefined
              : {
                  top: `${navOffsetPx}px`,
                  height: `calc(100dvh - ${navOffsetPx}px)`,
                }
          }
        >
          {/* Updated Figma 2174:14672: Desktop [Left Teal Canvas | Right Copy], Mobile [Top Teal Canvas | Subtitle | Heading] */}
          <div className="flex h-full min-h-0 w-full flex-col gap-[24px] lg:max-h-[702px] lg:flex-row lg:items-stretch lg:gap-[40px]">
            {/* LEFT (Desktop) / TOP (Mobile): Teal Container Frame (2174:12964 / 2174:14457) */}
            <div
              data-zoom-stage="usage-closeup"
              className="order-1 relative min-h-[380px] w-full flex-1 overflow-hidden bg-[var(--blue)] pb-[20px] pr-[20px] lg:min-h-0 lg:flex-1 lg:pb-[64px] lg:pr-[64px] xl:pb-[80px] xl:pr-[80px]"
            >
              <div
                ref={clipViewportRef}
                data-canvas-viewport="fee"
                className="relative h-full w-full overflow-hidden bg-[#f4f3ee]"
              >
                <motion.div
                  ref={surfaceRef}
                  data-canvas-surface="fee"
                  style={{
                    x: isReducedMotion ? waypoints.endX : canvasX,
                    y: isReducedMotion ? waypoints.endY : canvasY,
                    scale: isReducedMotion ? waypoints.endScale : canvasScale,
                    transformOrigin: "0 0",
                    willChange: "transform",
                  }}
                  className="relative flex w-[1200px] flex-col gap-[32px] bg-[var(--white)] p-[32px] lg:p-[40px]"
                >
                  <HeroStreamTopBar />

                  <div className="flex w-full items-start gap-[20px]">
                    <HeroStreamSidebar activeIndex={2} />

                    <div className="flex min-w-0 flex-1 flex-col gap-[36px]">
                      <HeroStreamKpiGrid />

                      {/* Usage Analytics Card */}
                      <div className="flex w-full flex-col gap-[16px] bg-[#e8e7e8] p-[20px]">
                        <div className="flex items-center justify-between py-[8px]">
                          <h3 className="font-sans text-[48px] font-medium leading-none tracking-[-2px] text-[var(--neutral)]">
                            Usage
                          </h3>
                        </div>

                        {/* Measured focus band containing Bars + Gross/Earnings Indicator Box */}
                        <div
                          ref={focusBandRef}
                          className="flex w-full flex-col gap-[16px]"
                        >
                          <div className="flex w-full items-end gap-0 py-[6px]">
                            {USAGE_MONTHS.map((datum) => {
                              const isSelected = datum.month === selectedMonth;
                              return (
                                <button
                                  key={datum.month}
                                  ref={datum.month === "Apr" ? aprBarRef : undefined}
                                  type="button"
                                  onClick={() => setSelectedMonth(datum.month)}
                                  aria-pressed={isSelected}
                                  className={`flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-end gap-[12px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[var(--blue)] ${
                                    isSelected
                                      ? "bg-[var(--grey-2)] p-[16px]"
                                      : "p-[10px] hover:bg-[rgba(23,18,25,0.03)]"
                                  }`}
                                >
                                  <div className="flex w-full flex-col items-start">
                                    <div className="h-[10px] w-full bg-[var(--primary)]" />
                                    <div
                                      style={{
                                        height: `${Math.round(datum.barHeight * 0.72)}px`,
                                      }}
                                      className={`w-full ${
                                        datum.isCurrent
                                          ? "bg-[var(--neutral-n300)]"
                                          : "bg-[var(--blue)]"
                                      }`}
                                    />
                                  </div>
                                  <span
                                    className={`font-mono leading-none tracking-[-1px] text-[var(--neutral)] ${
                                      isSelected
                                        ? "text-[24px] font-medium"
                                        : "text-[16px]"
                                    }`}
                                  >
                                    {datum.month}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Gross usage + Earnings Indicator Readout directly under Apr..Jun */}
                          <div className="flex w-full items-center justify-center">
                            <div
                              ref={indicatorBoxRef}
                              className="flex w-[440px] items-center justify-between gap-[16px] bg-[var(--grey-2)] p-[16px]"
                            >
                              <div className="flex flex-col gap-[10px]">
                                <div className="flex items-center gap-[10px]">
                                  <span className="size-[16px] shrink-0 bg-[var(--primary)]" />
                                  <span className="font-mono text-[16px] font-normal leading-none tracking-[-1.5px] text-[var(--neutral)] whitespace-nowrap">
                                    Gross usage
                                  </span>
                                </div>
                                <div className="flex items-center gap-[10px]">
                                  <span className="size-[16px] shrink-0 bg-[var(--blue)]" />
                                  <span className="font-mono text-[16px] font-normal leading-none tracking-[-1.5px] text-[var(--neutral)] whitespace-nowrap">
                                    Earnings
                                  </span>
                                </div>
                                <div className="flex items-center gap-[10px]">
                                  <span className="size-[16px] shrink-0 bg-[var(--neutral-n300)]" />
                                  <span className="font-mono text-[16px] font-normal leading-none tracking-[-1.5px] text-[var(--neutral)] whitespace-nowrap">
                                    Current period
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-col gap-[10px] border-l border-[var(--white-w400)] pl-[18px] font-mono text-[16px] leading-none tracking-[-1.5px] text-[var(--neutral)]">
                                <div className="flex items-center gap-[10px] font-bold tabular-nums">
                                  <span className="size-[16px] shrink-0 bg-[var(--primary)]" />
                                  <span>{activeDatum.gross}</span>
                                </div>
                                <div className="flex items-center gap-[10px] font-bold tabular-nums">
                                  <span className="size-[16px] shrink-0 bg-[var(--blue)]" />
                                  <span>{activeDatum.earnings}</span>
                                </div>
                                <div className="flex items-center gap-[10px]">
                                  <span
                                    className="size-[16px] shrink-0 opacity-0"
                                    aria-hidden="true"
                                  />
                                  <span className="whitespace-nowrap">
                                    Accesses:{" "}
                                    <strong className="tabular-nums">
                                      {activeDatum.accesses}
                                    </strong>
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="grid w-full grid-cols-4 gap-0 font-mono text-[16px] font-light leading-none tracking-[-2px]">
                          {TIMEFRAMES.map((tf, idx) => (
                            <span
                              key={tf}
                              className={`p-[12px] ${
                                idx === 0
                                  ? "bg-[var(--neutral)] text-[var(--white)]"
                                  : "text-[var(--neutral)]"
                              }`}
                            >
                              {tf}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Receipts Feed at Bottom */}
                      <div className="flex w-full flex-col bg-[#e8e7e8] p-[20px]">
                        <div className="flex items-start justify-between py-[16px]">
                          <span className="font-sans text-[42px] font-medium leading-none tracking-[-2px] text-[var(--neutral)]">
                            Receipts
                          </span>
                          <span className="bg-[var(--grey-2)] p-[12px] font-mono text-[16px] font-light leading-none tracking-[-2px] text-[var(--neutral)]">
                            See all
                          </span>
                        </div>
                        {DASHBOARD_RECEIPTS.map((row, idx) => (
                          <div
                            key={row.title}
                            className="flex items-start justify-between border-b border-[var(--white-w400)] bg-[var(--white)] p-[20px] font-mono"
                          >
                            <div className="flex flex-col gap-[8px]">
                              <span className="text-[18px] text-[var(--neutral)]">
                                {row.title}
                              </span>
                              <span className="text-[14px] text-[var(--neutral-n75)]">
                                {row.buyer}
                              </span>
                            </div>
                            <span className="text-[18px] text-[var(--neutral-n500)] tabular-nums">
                              {BUY_REQUESTS[idx]?.estimatedPayout ?? row.amount}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* RIGHT (Desktop) / BOTTOM (Mobile): Static Copy Column (2174:12961 Desktop / 2174:14382 Mobile) */}
            <div className="order-2 flex shrink-0 flex-col-reverse items-center justify-between gap-[16px] lg:min-w-0 lg:flex-1 lg:flex-col lg:items-start">
              <h2 className="w-full text-center font-sans text-[40px] font-normal leading-none tracking-[-3.2px] text-[var(--neutral)] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-left lg:text-[64px] lg:tracking-[-5.5px] xl:text-[72px] xl:tracking-[-6px]">
                Only 10 percent.
              </h2>

              <p className="w-full max-w-[353px] text-center font-mono text-[16px] font-normal leading-none tracking-[-1.5px] text-[var(--neutral)] text-balance lg:max-w-[580px] lg:text-left lg:text-[24px]">
                Free to upload and list. No monthly charge, no fee when your work
                earns nothing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
