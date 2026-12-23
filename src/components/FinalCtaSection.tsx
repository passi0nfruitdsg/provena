"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { useEarlyAccess } from "./EarlyAccessContext";
import { trackEvent } from "@/lib/analytics";

interface RetrievalEntry {
  id: string;
  attId: string;
  source: string;
  licenseScope: string;
  provenance: string;
  throughput: string;
  latencyMs: number;
  amount: number;
}

const INITIAL_LOGS: readonly RetrievalEntry[] = [
  {
    id: "r1",
    attId: "att_1yl87xc-p1r3",
    source: "aster-models · medical-peer-reviewed-v1",
    licenseScope: "Verified · Commercial Train · Split v2.4",
    provenance: "SHA-256 · Signed Consent · 90/10 Split",
    throughput: "14.2k tok · Cache HIT",
    latencyMs: 71,
    amount: 0.0029,
  },
  {
    id: "r2",
    attId: "att_4kr92bm-t8q1",
    source: "northstar-ai · meridian-news-archive",
    licenseScope: "Verified · RAG + Fine-tune · Audit Logged",
    provenance: "PL-STD-2026 · Audit Receipt Exported",
    throughput: "38.6k tok · Cache HIT",
    latencyMs: 64,
    amount: 0.0184,
  },
  {
    id: "r3",
    attId: "att_7np31wq-z5v9",
    source: "kestrel-speech · regional-voice-pack-v3",
    licenseScope: "Creator Cleared · Audio Synthesis · 90/10",
    provenance: "Voice Talent Cleared · Monthly ACH",
    throughput: "92.0s audio · Verified",
    latencyMs: 88,
    amount: 0.0412,
  },
  {
    id: "r4",
    attId: "att_2cx64hj-m2k4",
    source: "veridian-research · compliance-briefs-2025",
    licenseScope: "Enterprise Clean · Commercial Train",
    provenance: "SHA-256 · Zero Scrape · PL-STD-2026",
    throughput: "21.4k tok · Cache HIT",
    latencyMs: 59,
    amount: 0.0095,
  },
  {
    id: "r5",
    attId: "att_9zt18rf-n6d2",
    source: "cobalt-ml · clinical-diagnostics-corpus",
    licenseScope: "Signed Provenance · Medical Eval · v1.8",
    provenance: "IRB Cleared · Audit Trail Hash Verified",
    throughput: "51.1k tok · Direct",
    latencyMs: 103,
    amount: 0.0276,
  },
  {
    id: "r6",
    attId: "att_5gh73yu-l4p8",
    source: "helio-labs · peer-stem-monographs-v2",
    licenseScope: "Verified · Pre-train Weights · 90/10",
    provenance: "Publisher Signed · Royalty Auto-Routed",
    throughput: "29.8k tok · Cache HIT",
    latencyMs: 68,
    amount: 0.0138,
  },
  {
    id: "r7",
    attId: "att_8vw49ka-c3x7",
    source: "solis-models · regulatory-filings-global",
    licenseScope: "Audit Trail · Structured JSONL · Live",
    provenance: "PL-STD-2026 · SEC / FCA Lineages",
    throughput: "17.5k tok · Cache HIT",
    latencyMs: 76,
    amount: 0.0064,
  },
  {
    id: "r8",
    attId: "att_3qp55ms-r9b1",
    source: "aster-models · multilingual-audio-eval",
    licenseScope: "Creator Cleared · Eval Suite · 90/10",
    provenance: "SHA-256 · Studio Stems · Direct Payout",
    throughput: "64.4s audio · Verified",
    latencyMs: 92,
    amount: 0.0315,
  },
  {
    id: "r9",
    attId: "att_6df20nt-y1w6",
    source: "northstar-ai · patent-abstracts-dataset",
    licenseScope: "Signed Provenance · Retrieval · Live",
    provenance: "PL-STD-2026 · Full Attribution CSV",
    throughput: "26.3k tok · Cache HIT",
    latencyMs: 61,
    amount: 0.0117,
  },
  {
    id: "r10",
    attId: "att_0mk84re-v4h2",
    source: "kestrel-speech · studio-diarization-eu",
    licenseScope: "Verified · Speaker Diarization · 90/10",
    provenance: "Consent Hash · Monthly Creator Payout",
    throughput: "110.5s audio · Cache HIT",
    latencyMs: 79,
    amount: 0.0368,
  },
  {
    id: "r11",
    attId: "att_4pl71cn-w8s3",
    source: "veridian-research · sovereign-bond-filings",
    licenseScope: "Enterprise Clean · Fin-RAG · Audit Logged",
    provenance: "Zero Scrape · Signed Lineage Receipt",
    throughput: "33.9k tok · Cache HIT",
    latencyMs: 66,
    amount: 0.0152,
  },
  {
    id: "r12",
    attId: "att_9bx35qt-k6m8",
    source: "cobalt-ml · pathology-slide-metadata",
    licenseScope: "De-identified · Vision Benchmark · v3.1",
    provenance: "Signed Consent · Compliance Ready",
    throughput: "44.0k tok · Direct",
    latencyMs: 97,
    amount: 0.0294,
  },
];

function computeSlideX(
  scrollYOffset: number,
  dragOffset: number,
  maxSlide: number,
): number {
  const combined = scrollYOffset + dragOffset;
  return -Math.min(maxSlide, Math.max(0, combined));
}

export function FinalCtaSection() {
  const { openModal } = useEarlyAccess();
  const osReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const prefersReducedMotion = hasMounted && Boolean(osReducedMotion);

  const trackRef = useRef<HTMLDivElement>(null);
  const frameViewportRef = useRef<HTMLDivElement>(null);
  const blackFrameRef = useRef<HTMLDivElement>(null);

  const [navOffsetPx, setNavOffsetPx] = useState(84);
  const [stickyHeight, setStickyHeight] = useState(840);
  const [maxSlideX, setMaxSlideX] = useState(810);

  // Horizontal slide value driven cleanly by sticky scroll + optional pointer drag
  const slideX = useMotionValue(0);
  const scrollSlideRef = useRef(0);
  const dragOffsetRef = useRef(0);
  const dragSessionRef = useRef<{
    active: boolean;
    startX: number;
    startOffset: number;
  }>({ active: false, startX: 0, startOffset: 0 });
  const [isDragging, setIsDragging] = useState(false);

  // Live trading-chart telemetry state
  const [latencyMs, setLatencyMs] = useState(112);
  const [cacheHit, setCacheHit] = useState(71.3);
  const [royaltyTotal, setRoyaltyTotal] = useState(12.8611);
  const [tickFlash, setTickFlash] = useState(0);
  const [logs, setLogs] = useState<RetrievalEntry[]>([...INITIAL_LOGS]);

  useLayoutEffect(() => {
    const measure = () => {
      const headerEl = document.querySelector("header");
      const navH = headerEl
        ? Math.round(headerEl.getBoundingClientRect().height)
        : window.innerWidth >= 1024
          ? 100
          : 68;
      const minFrameH = window.innerWidth >= 1024 ? 760 : 720;
      const frameH = Math.max(minFrameH, window.innerHeight - navH);
      setNavOffsetPx(navH);
      setStickyHeight(frameH);

      if (frameViewportRef.current && blackFrameRef.current) {
        const vw = frameViewportRef.current.clientWidth;
        const bw = blackFrameRef.current.scrollWidth;
        const nextMax = Math.max(0, Math.ceil(bw - vw));
        setMaxSlideX(nextMax);
        dragOffsetRef.current = Math.min(
          nextMax - scrollSlideRef.current,
          Math.max(-scrollSlideRef.current, dragOffsetRef.current),
        );
        slideX.set(
          computeSlideX(
            scrollSlideRef.current,
            dragOffsetRef.current,
            nextMax,
          ),
        );
      }
    };

    measure();
    const ro = new ResizeObserver(() => measure());
    if (frameViewportRef.current) ro.observe(frameViewportRef.current);
    if (blackFrameRef.current) ro.observe(blackFrameRef.current);
    window.addEventListener("resize", measure);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [slideX]);

  useEffect(() => {
    if (prefersReducedMotion) {
      slideX.set(0);
      return;
    }

    let rafId = 0;

    const syncScroll = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const progressPx = Math.min(maxSlideX, Math.max(0, navOffsetPx - rect.top));
      scrollSlideRef.current = progressPx;
      slideX.set(
        computeSlideX(progressPx, dragOffsetRef.current, maxSlideX),
      );
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncScroll);
    };

    syncScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [maxSlideX, navOffsetPx, prefersReducedMotion, slideX]);

  // Continuous live trading-chart telemetry updates inside the black frame
  useEffect(() => {
    if (prefersReducedMotion) return;

    let step = 0;
    const interval = window.setInterval(() => {
      step += 1;
      setTickFlash(step);
      setLatencyMs((prev) => {
        const delta = step % 3 === 0 ? -3 : step % 2 === 0 ? 4 : -2;
        return Math.min(129, Math.max(96, prev + delta));
      });
      setCacheHit((prev) => {
        const delta = step % 2 === 0 ? 0.4 : -0.3;
        return Number(Math.min(76.8, Math.max(69.4, prev + delta)).toFixed(1));
      });
      setRoyaltyTotal((prev) => Number((prev + 0.0029 + (step % 4) * 0.0014).toFixed(4)));

      setLogs((prev) =>
        prev.map((row, idx) => ({
          ...row,
          latencyMs: Math.max(
            48,
            Math.min(
              132,
              row.latencyMs + ((step + idx) % 3 === 0 ? 2 : -1),
            ),
          ),
          amount: Number(
            (row.amount + ((step + idx) % 2 === 0 ? 0.0004 : -0.0002)).toFixed(4),
          ),
        })),
      );
    }, 850);

    return () => window.clearInterval(interval);
  }, [prefersReducedMotion]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragSessionRef.current = {
      active: true,
      startX: e.clientX,
      startOffset: dragOffsetRef.current,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragSessionRef.current.active) return;
    const deltaX = dragSessionRef.current.startX - e.clientX;
    const rawDrag = dragSessionRef.current.startOffset + deltaX;
    const clampedDrag = Math.min(
      maxSlideX - scrollSlideRef.current,
      Math.max(-scrollSlideRef.current, rawDrag),
    );
    dragOffsetRef.current = clampedDrag;
    slideX.set(computeSlideX(scrollSlideRef.current, clampedDrag, maxSlideX));
  };

  const handlePointerEnd = () => {
    dragSessionRef.current.active = false;
    setIsDragging(false);
  };

  return (
    <section
      aria-labelledby="final-cta-heading"
      data-final-cta-section
      data-section="final-cta"
      className="relative -mb-[60px] ml-[calc(50%-50vw)] w-screen bg-[var(--primary)] text-[var(--neutral)] lg:-mb-[100px]"
    >
      <div
        ref={trackRef}
        data-cta-slide-track
        data-max-slide={maxSlideX}
        className="relative w-full"
        style={
          prefersReducedMotion
            ? undefined
            : { height: `${stickyHeight + maxSlideX}px` }
        }
      >
        <div
          data-cta-sticky
          className={`flex w-full flex-col overflow-hidden bg-[var(--primary)] ${
            prefersReducedMotion ? "relative" : "sticky"
          }`}
          style={
            prefersReducedMotion
              ? undefined
              : {
                  top: `${navOffsetPx}px`,
                  height: `${stickyHeight}px`,
                }
          }
        >
          {/* Seamless 2D Horizontal + Vertical Looping Pattern Background (2131:3558) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            <div className="cta-pattern-marquee relative h-[2840px] w-[3976px]">
              <img
                src="/assets/cta-pattern.svg"
                alt=""
                width={1968}
                height={1400}
                className="absolute top-0 left-0 block h-[1400px] w-[1968px] max-w-none"
              />
              <img
                src="/assets/cta-pattern.svg"
                alt=""
                width={1968}
                height={1400}
                className="absolute top-0 left-[1988px] block h-[1400px] w-[1968px] max-w-none"
              />
              <img
                src="/assets/cta-pattern.svg"
                alt=""
                width={1968}
                height={1400}
                className="absolute top-[1420px] left-0 block h-[1400px] w-[1968px] max-w-none"
              />
              <img
                src="/assets/cta-pattern.svg"
                alt=""
                width={1968}
                height={1400}
                className="absolute top-[1420px] left-[1988px] block h-[1400px] w-[1968px] max-w-none"
              />
            </div>
          </div>

          {/* Foreground Un-Squeezed CTA Composition (Figma 2131:3310 desktop / 2131:3559 mobile) */}
          <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 flex-col gap-[24px] px-[20px] py-[28px] sm:py-[40px] lg:gap-[48px] lg:px-[40px] lg:py-[56px]">
            <div className="flex w-full shrink-0 flex-col items-center">
              <h2
                id="final-cta-heading"
                className="w-full max-w-[1360px] text-center font-sans text-[40px] font-normal leading-none tracking-[-3.2px] text-[var(--neutral)] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[64px] lg:tracking-[-5.5px] xl:text-[72px] xl:tracking-[-6px]"
              >
                The verifiable data layer for ethical AI.
              </h2>
            </div>

            {/* Desktop: Left Copy+CTAs / Right Slidable Black Panel | Mobile: Panel Top / Copy+CTAs Bottom */}
            <div className="flex min-h-0 w-full flex-1 flex-col-reverse gap-[24px] lg:flex-row lg:items-stretch lg:gap-[20px]">
              {/* Left / Bottom Copy & Action Cluster (2131:3350 / 2131:3599) */}
              <div className="flex w-full shrink-0 flex-col justify-between gap-[20px] lg:w-[49%] lg:py-[4px]">
                <p className="max-w-[670px] font-mono text-[18px] font-normal leading-none tracking-[-1px] text-[var(--neutral)] text-balance sm:text-[20px] lg:text-[24px] lg:tracking-[-2px]">
                  License high-signal enterprise data with its rights, lineage,
                  and compensation intact—from original source to every model
                  retrieval.
                </p>

                <div className="flex w-full flex-col items-stretch gap-0 sm:flex-row sm:items-center lg:w-auto">
                  <button
                    type="button"
                    onClick={(e) => {
                      if (e.detail > 0) e.currentTarget.blur();
                      openModal("final_cta");
                    }}
                    className="nav-cta-tile w-full !py-[16px] text-center !text-[20px] sm:w-auto sm:!py-[20px] lg:!text-[24px] lg:whitespace-nowrap"
                  >
                    Request Access
                  </button>

                  <Link
                    href="/ai-teams"
                    onClick={(e) => {
                      trackEvent("cta_secondary_click", {
                        label: "Find licensed data",
                        href: "/ai-teams",
                        source: "final_cta",
                      });
                      if (e.detail > 0) e.currentTarget.blur();
                    }}
                    className="nav-link-tile w-full !py-[16px] text-center !text-[20px] sm:w-auto sm:!py-[20px] lg:!text-[24px] lg:whitespace-nowrap"
                  >
                    Find licensed data
                  </Link>
                </div>
              </div>

              {/* Right / Top Slidable Un-Squeezed Black Frame (2131:3357 / 2131:3607) */}
              <div
                ref={frameViewportRef}
                data-cta-frame-viewport
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerEnd}
                className={`relative mr-[-20px] min-h-[280px] w-[calc(100%+20px)] flex-1 overflow-hidden touch-pan-y select-none sm:min-h-[380px] lg:mr-[-40px] lg:min-h-0 lg:w-auto lg:flex-1 ${
                  isDragging ? "cursor-grabbing" : "cursor-grab"
                }`}
              >
                <motion.div
                  ref={blackFrameRef}
                  data-cta-black-frame
                  style={prefersReducedMotion ? undefined : { x: slideX }}
                  className="flex h-full w-[1424px] flex-col bg-[var(--neutral-n500)] p-[32px] lg:w-[1480px] lg:p-[60px]"
                >
                  <div className="flex min-h-0 w-[1360px] flex-1 flex-col bg-[var(--white)] leading-none text-[var(--neutral)]">
                    {/* Live Metrics Top Bar (2131:3359 / 2131:3609) */}
                    <div className="grid shrink-0 grid-cols-3 border-b border-[var(--grey-2)] tracking-[-2px]">
                      <div className="flex flex-col gap-[16px] border-r-2 border-[var(--grey-2)] p-[20px] lg:gap-[20px]">
                        <p className="font-mono text-[18px] font-light text-[var(--neutral-n75)] lg:text-[20px]">
                          p95 latency
                        </p>
                        <p
                          data-cta-metric="latency"
                          className="font-mono text-[36px] font-normal text-[var(--neutral)] tabular-nums transition-colors duration-200 lg:text-[48px]"
                        >
                          {latencyMs} ms
                        </p>
                      </div>

                      <div className="flex flex-col gap-[16px] border-r-2 border-[var(--grey-2)] p-[20px] lg:gap-[20px]">
                        <p className="font-mono text-[18px] font-light text-[var(--neutral-n75)] lg:text-[20px]">
                          Cache hit
                        </p>
                        <p
                          data-cta-metric="cache"
                          className="font-mono text-[36px] font-normal text-[var(--neutral)] tabular-nums transition-colors duration-200 lg:text-[48px]"
                        >
                          {cacheHit.toFixed(1)}%
                        </p>
                      </div>

                      <div className="flex flex-col gap-[16px] p-[20px] lg:gap-[20px]">
                        <p className="font-mono text-[18px] font-light text-[var(--neutral-n75)] lg:text-[20px]">
                          Royalty accrued
                        </p>
                        <p
                          data-cta-metric="royalty"
                          data-tick={tickFlash}
                          className="font-mono text-[36px] font-normal text-[var(--neutral)] tabular-nums transition-colors duration-200 lg:text-[48px]"
                        >
                          ${royaltyTotal.toFixed(4)}
                        </p>
                      </div>
                    </div>

                    {/* Continuous Streaming Live Attribution Ticker Tape (2131:3369 / 2131:3619) */}
                    <div
                      data-cta-ticker-list
                      className="relative min-h-0 flex-1 overflow-hidden p-[20px] font-mono font-normal tracking-[-1px]"
                    >
                      <div
                        className={`flex flex-col ${
                          prefersReducedMotion ? "" : "cta-ticker-stream"
                        }`}
                      >
                        {(prefersReducedMotion ? logs : [...logs, ...logs]).map(
                          (row, idx) => (
                            <div
                              key={`${row.id}-${idx}`}
                              className="flex items-start gap-[20px] border-b border-[var(--grey-2)] py-[8px]"
                            >
                              <div className="flex min-w-0 flex-1 flex-col gap-[12px] text-[16px]">
                                <p className="truncate text-[var(--blue)]">
                                  {row.attId}
                                </p>
                                <p className="truncate text-[var(--neutral-n75)]">
                                  {row.source}
                                </p>
                              </div>

                              <div className="flex shrink-0 flex-col items-start gap-[12px] tabular-nums">
                                <p className="text-[16px] text-[var(--neutral-n75)]">
                                  {row.latencyMs} ms
                                </p>
                                <p className="text-[20px] font-normal text-[var(--neutral)]">
                                  +${row.amount.toFixed(4)}
                                </p>
                              </div>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
