"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { useEarlyAccess } from "@/components/EarlyAccessContext";
import { trackEvent } from "@/lib/analytics";

const SIDEBAR_ITEMS = [
  "Overview",
  "Catalog",
  "Usage",
  "Payouts",
  "Safety",
] as const;

const TIMEFRAMES = ["7 days", "1 month", "3 months", "12 months"] as const;

interface MonthDatum {
  month: string;
  barHeight: number;
  gross: string;
  earnings: string;
  accesses: string;
  isCurrent?: boolean;
}

const USAGE_MONTHS: MonthDatum[] = [
  {
    month: "Dec",
    barHeight: 102,
    gross: "$320.00",
    earnings: "$288.00",
    accesses: "34",
  },
  {
    month: "Jan",
    barHeight: 89,
    gross: "$280.00",
    earnings: "$252.00",
    accesses: "29",
  },
  {
    month: "Feb",
    barHeight: 135,
    gross: "$410.00",
    earnings: "$369.00",
    accesses: "45",
  },
  {
    month: "Mar",
    barHeight: 170,
    gross: "$520.00",
    earnings: "$468.00",
    accesses: "54",
  },
  {
    month: "Apr",
    barHeight: 195,
    gross: "$610.00",
    earnings: "$549.00",
    accesses: "63",
  },
  {
    month: "Jun",
    barHeight: 227,
    gross: "$720.00",
    earnings: "$648.00",
    accesses: "74",
  },
  {
    month: "Jul",
    barHeight: 165,
    gross: "$510.00",
    earnings: "$459.00",
    accesses: "52",
  },
  {
    month: "Aug",
    barHeight: 289,
    gross: "$910.00",
    earnings: "$819.00",
    accesses: "95",
  },
  {
    month: "Sep",
    barHeight: 322,
    gross: "$1,040.00",
    earnings: "$936.00",
    accesses: "108",
  },
  {
    month: "Oct",
    barHeight: 244,
    gross: "$780.00",
    earnings: "$702.00",
    accesses: "81",
  },
  {
    month: "Nov",
    barHeight: 227,
    gross: "$730.00",
    earnings: "$657.00",
    accesses: "76",
    isCurrent: true,
  },
];

const RECEIPTS = [
  {
    title: "Meridian News Archive (2014–2025)",
    buyer: "Northstar AI Labs",
    amount: "+$4,820.00",
  },
  {
    title: "Regional Voice & Podcast Pack",
    buyer: "Kestrel Speech",
    amount: "+$5,160.00",
  },
  {
    title: "Commercial Compliance Briefs",
    buyer: "Veridian Research",
    amount: "+$2,500.00",
  },
] as const;

export function HeroSection() {
  const { openModal } = useEarlyAccess();
  const prefersReducedMotion = useReducedMotion();

  const [heroMenuOpen, setHeroMenuOpen] = useState(false);
  const [activeNav, setActiveNav] =
    useState<(typeof SIDEBAR_ITEMS)[number]>("Overview");
  const [selectedMonth, setSelectedMonth] = useState<string>("Apr");
  const [selectedTimeframe, setSelectedTimeframe] =
    useState<(typeof TIMEFRAMES)[number]>("7 days");

  const dashboardTrackRef = useRef<HTMLDivElement>(null);
  const clipViewportRef = useRef<HTMLDivElement>(null);
  const streamContentRef = useRef<HTMLDivElement>(null);

  const [navOffsetPx, setNavOffsetPx] = useState<number>(84);
  const [stickyFrameHeight, setStickyFrameHeight] = useState<number>(740);
  const [maxScrollOffset, setMaxScrollOffset] = useState<number>(560);

  const streamY = useMotionValue(0);

  useLayoutEffect(() => {
    const measure = () => {
      const headerEl = document.querySelector("header");
      const headerHeight = headerEl
        ? Math.round(headerEl.getBoundingClientRect().height)
        : window.innerWidth >= 1024
          ? 84
          : 68;
      const frameH = Math.max(440, window.innerHeight - headerHeight);
      setNavOffsetPx(headerHeight);
      setStickyFrameHeight(frameH);

      if (clipViewportRef.current && streamContentRef.current) {
        const clipH = clipViewportRef.current.clientHeight;
        const contentH = streamContentRef.current.scrollHeight;
        setMaxScrollOffset(Math.max(0, Math.ceil(contentH - clipH)));
      }
    };

    measure();

    const ro = new ResizeObserver(() => measure());
    if (clipViewportRef.current) ro.observe(clipViewportRef.current);
    if (streamContentRef.current) ro.observe(streamContentRef.current);
    window.addEventListener("resize", measure);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [heroMenuOpen, selectedMonth, selectedTimeframe, activeNav]);

  useEffect(() => {
    if (prefersReducedMotion) {
      streamY.set(0);
      return;
    }

    let rafId = 0;

    const syncScroll = () => {
      const trackEl = dashboardTrackRef.current;
      if (!trackEl) return;
      const rect = trackEl.getBoundingClientRect();
      const rawOffset = navOffsetPx - rect.top;
      const clamped = Math.min(maxScrollOffset, Math.max(0, rawOffset));
      streamY.set(-clamped);
    };

    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncScroll);
    };

    syncScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [maxScrollOffset, navOffsetPx, prefersReducedMotion, streamY]);

  const activeDatum =
    USAGE_MONTHS.find((m) => m.month === selectedMonth) ?? USAGE_MONTHS[4];

  return (
    <section
      aria-label="Hero"
      data-section="hero"
      className="w-full bg-[var(--white)]"
    >
      {/* Hero Headline & Primary CTAs */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-[32px] px-[20px] pt-[16px] pb-[40px] sm:px-[40px] lg:gap-[40px] lg:pt-[40px]">
        <div className="flex w-full flex-col items-center gap-[20px] text-center text-[var(--neutral)]">
          <h1 className="w-full font-sans text-[44px] font-normal leading-none tracking-[-3.6px] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[96px] lg:tracking-[-8px]">
            Get paid when AI uses your work.
          </h1>
          <p className="w-full max-w-[1080px] font-mono text-[16px] font-normal leading-none tracking-[-1.5px] text-balance lg:text-[24px]">
            Provena lets creators and businesses license their content to AI
            teams — with a clear record of every access and automatic monthly
            payouts to your bank account.
          </p>
        </div>

        <div className="flex w-full flex-col items-center justify-center sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={() => openModal("hero_cta")}
            className="w-full cursor-pointer bg-[var(--neutral)] p-[20px] font-mono text-[20px] font-normal leading-none tracking-[-2px] text-[var(--white)] transition-colors duration-200 hover:bg-[#0e0b0f] active:bg-[var(--neutral-n75)] active:text-[var(--neutral)] sm:w-auto lg:text-[24px]"
          >
            Request Access
          </button>
          <Link
            href="/ai-teams"
            onClick={() =>
              trackEvent("cta_secondary_click", {
                label: "Find licensed data",
                href: "/ai-teams",
                source: "hero",
              })
            }
            className="w-full bg-[var(--grey)] p-[20px] text-center font-mono text-[20px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] transition-colors duration-200 hover:bg-[var(--grey-2)] sm:w-auto lg:text-[24px]"
          >
            Find licensed data
          </Link>
        </div>
      </div>

      {/* Framed Interactive Dashboard Preview (2118:1571) with Sticky Top Scroll Runway */}
      <div className="mx-auto w-full max-w-[1440px] px-[20px] pb-[60px] lg:px-[40px] lg:pb-[100px]">
        <div
          ref={dashboardTrackRef}
          data-hero-dashboard-track
          data-max-scroll={maxScrollOffset}
          className="relative w-full"
          style={
            prefersReducedMotion
              ? undefined
              : { height: `${stickyFrameHeight + maxScrollOffset}px` }
          }
        >
          <div
            data-hero-dashboard
            className={`flex w-full flex-col bg-[var(--blue)] p-[20px] lg:p-[40px] ${
              prefersReducedMotion ? "relative" : "sticky"
            }`}
            style={
              prefersReducedMotion
                ? undefined
                : {
                    top: `${navOffsetPx}px`,
                    height: `${stickyFrameHeight}px`,
                  }
            }
          >
          <div
            data-name="HeroStream"
            className="relative flex min-h-0 w-full flex-1 flex-col bg-[var(--white)] p-[12px] lg:p-[40px]"
          >
            <AnimatePresence mode="wait">
              {heroMenuOpen ? (
                /* Mobile HeroStream Hamburger Drawer View (2118:1339) */
                <motion.div
                  key="hero-drawer"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex min-h-0 flex-1 flex-col gap-[24px] overflow-y-auto"
                >
                  <div className="flex w-full items-start justify-between">
                    <div className="relative size-[42px] shrink-0">
                      <img
                        src="/assets/logo-mark.svg"
                        alt="Provena mark"
                        className="block size-[42px]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setHeroMenuOpen(false)}
                      aria-label="Close dashboard menu"
                      className="cursor-pointer p-0 transition-opacity hover:opacity-70"
                    >
                      <img
                        src="/assets/icon-close.svg"
                        alt=""
                        className="block size-[40px]"
                      />
                    </button>
                  </div>

                  <div className="mt-auto flex w-full flex-col gap-[20px]">
                    <div className="flex w-full flex-col gap-0">
                      {SIDEBAR_ITEMS.map((item) => {
                        const active = activeNav === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => {
                              setActiveNav(item);
                              setHeroMenuOpen(false);
                            }}
                            className={`w-full cursor-pointer p-[20px] text-left font-mono text-[16px] font-light leading-none tracking-[-2px] text-[var(--neutral)] transition-colors ${
                              active
                                ? "bg-[var(--grey-2)]"
                                : "bg-[var(--white)] hover:bg-[var(--grey-2)]"
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex w-full flex-col gap-0">
                      <button
                        type="button"
                        onClick={() => setHeroMenuOpen(false)}
                        className="w-full cursor-pointer p-[20px] text-left font-mono text-[16px] font-light leading-none tracking-[-2px] text-[var(--neutral)] hover:bg-[var(--grey-2)]"
                      >
                        Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => setHeroMenuOpen(false)}
                        className="w-full cursor-pointer bg-[var(--foundation-red-r50)] p-[20px] text-left font-mono text-[20px] font-normal leading-none tracking-[-2px] text-[var(--neutral)]"
                      >
                        Log Out
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div
                  key="hero-main"
                  className="flex min-h-0 w-full flex-1 flex-col gap-[24px] lg:gap-[40px]"
                >
                  {/* Embedded HeroStream App Bar (pinned inside cream dashboard frame) */}
                  <div className="flex w-full shrink-0 items-start justify-between">
                    <div className="relative size-[42px] shrink-0">
                      <img
                        src="/assets/logo-mark.svg"
                        alt="Provena workspace mark"
                        className="block size-[42px]"
                      />
                    </div>

                    <div className="hidden items-center lg:flex">
                      <span className="bg-[var(--neutral)] p-[12px] font-mono text-[18px] font-bold leading-none tracking-[-2px] text-[var(--white)]">
                        JD
                      </span>
                      <button
                        type="button"
                        onClick={() => openModal("hero_dashboard_logout")}
                        className="cursor-pointer bg-[var(--foundation-red-r50)] p-[12px] font-mono text-[18px] font-light leading-none tracking-[-2px] text-[var(--neutral)] transition-opacity hover:opacity-80"
                      >
                        Log Out
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setHeroMenuOpen(true)}
                      aria-label="Open dashboard menu"
                      className="cursor-pointer p-0 transition-opacity hover:opacity-70 lg:hidden"
                    >
                      <img
                        src="/assets/icon-menu.svg"
                        alt=""
                        className="block size-[40px]"
                      />
                    </button>
                  </div>

                  {/* Clipped Scrollable Dashboard Content Viewport */}
                  <div
                    ref={clipViewportRef}
                    data-hero-stream-viewport
                    className={`min-h-0 w-full flex-1 ${
                      prefersReducedMotion
                        ? "overflow-visible"
                        : "overflow-hidden"
                    }`}
                  >
                    <motion.div
                      ref={streamContentRef}
                      data-hero-stream-content
                      style={
                        prefersReducedMotion ? undefined : { y: streamY }
                      }
                      className="flex w-full items-start gap-[20px]"
                    >
                      {/* Desktop Sidebar Navigation */}
                      <div className="hidden w-[163px] shrink-0 flex-col lg:flex">
                        {SIDEBAR_ITEMS.map((item) => {
                          const active = activeNav === item;
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setActiveNav(item)}
                              className={`w-full cursor-pointer p-[12px] text-left font-mono text-[18px] font-light leading-none tracking-[-2px] text-[var(--neutral)] transition-colors ${
                                active
                                  ? "bg-[var(--grey-2)]"
                                  : "bg-[var(--white)] hover:bg-[var(--grey-2)]"
                              }`}
                            >
                              {item}
                            </button>
                          );
                        })}
                      </div>

                      {/* Main Dashboard Feed: KPIs + Usage + Receipts */}
                      <div className="flex min-w-0 flex-1 flex-col gap-[40px] pb-[40px]">
                        {/* KPI Cards Block */}
                        <div className="w-full bg-[var(--grey-2)] p-[20px]">
                          <div className="grid w-full grid-cols-1 gap-[12px] lg:grid-cols-2 lg:gap-[20px]">
                            <div className="flex flex-col gap-[20px] bg-[var(--white)] p-[20px]">
                              <p className="font-mono text-[20px] font-light leading-none tracking-[-2px] text-[var(--neutral-n75)]">
                                Last Month’s Payout
                              </p>
                              <p className="font-sans text-[48px] font-medium leading-none tracking-[-2px] text-[var(--neutral-n500)] tabular-nums">
                                $1,428.30
                              </p>
                            </div>

                            <div className="flex flex-col gap-[20px] bg-[var(--white)] p-[20px]">
                              <p className="font-mono text-[20px] font-light leading-none tracking-[-2px] text-[var(--neutral-n75)]">
                                Pending buyer approvals
                              </p>
                              <p className="font-sans text-[48px] font-medium leading-none tracking-[-2px] text-[var(--neutral-n500)] tabular-nums">
                                3
                              </p>
                            </div>

                            <div className="flex flex-col gap-[20px] bg-[var(--white)] p-[20px]">
                              <p className="font-mono text-[20px] font-light leading-none tracking-[-2px] text-[var(--neutral-n75)]">
                                Active licensed files
                              </p>
                              <p className="font-sans font-medium leading-none tracking-[-2px] text-[var(--neutral-n500)] tabular-nums">
                                <span className="text-[48px]">7</span>
                                <span className="text-[24px] text-[var(--neutral-n75)]">
                                  /8
                                </span>
                              </p>
                            </div>

                            <div className="flex flex-col gap-[20px] bg-[var(--white)] p-[20px]">
                              <p className="font-mono text-[20px] font-light leading-none tracking-[-2px] text-[var(--neutral-n75)]">
                                Blocked unauthorized crawls
                              </p>
                              <p className="font-sans text-[48px] font-medium leading-none tracking-[-2px] text-[var(--neutral-n500)] tabular-nums">
                                1
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Usage Bar Chart Section */}
                        <div className="flex w-full flex-col gap-[20px] bg-[var(--grey-2)] p-[20px]">
                          <div className="flex h-[80px] items-center justify-between">
                            <h2 className="font-sans text-[48px] font-medium leading-none tracking-[-2px] text-[var(--neutral)]">
                              Usage
                            </h2>
                          </div>

                          <div className="flex w-full flex-col gap-[12px]">
                            <div className="w-full overflow-x-auto py-[8px]">
                              <div className="flex min-w-[820px] items-end gap-0 lg:w-full lg:min-w-0">
                                {USAGE_MONTHS.map((datum) => {
                                  const isSelected =
                                    datum.month === selectedMonth;
                                  return (
                                    <button
                                      key={datum.month}
                                      type="button"
                                      onClick={() =>
                                        setSelectedMonth(datum.month)
                                      }
                                      className={`flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-end gap-[12px] transition-colors ${
                                        isSelected
                                          ? "bg-[var(--grey-2)] p-[20px]"
                                          : "p-[12px] hover:bg-[rgba(23,18,25,0.03)]"
                                      }`}
                                    >
                                      <div className="flex w-full flex-col items-start">
                                        <div className="h-[10px] w-full bg-[var(--primary)]" />
                                        <div
                                          style={{
                                            height: `${datum.barHeight}px`,
                                          }}
                                          className={`w-full ${
                                            datum.isCurrent
                                              ? "bg-[var(--neutral-n300)]"
                                              : "bg-[var(--blue)]"
                                          }`}
                                        />
                                      </div>
                                      <span
                                        className={`w-full text-center font-mono leading-none tracking-[-1px] text-[var(--neutral)] ${
                                          isSelected
                                            ? "text-[24px]"
                                            : "text-[18px]"
                                        }`}
                                      >
                                        {datum.month}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Legend + Breakdown Card */}
                            <div className="flex w-full flex-col gap-[20px] lg:flex-row lg:items-center">
                              <div className="flex flex-1 flex-col gap-[12px] py-[8px]">
                                <div className="flex items-center gap-[12px]">
                                  <span className="size-[18px] shrink-0 bg-[var(--primary)]" />
                                  <span className="font-mono text-[18px] leading-none tracking-[-2px] text-[var(--neutral)]">
                                    Gross usage
                                  </span>
                                </div>
                                <div className="flex items-center gap-[12px]">
                                  <span className="size-[18px] shrink-0 bg-[var(--blue)]" />
                                  <span className="font-mono text-[18px] leading-none tracking-[-2px] text-[var(--neutral)]">
                                    Earnings
                                  </span>
                                </div>
                                <div className="flex items-center gap-[12px]">
                                  <span className="size-[18px] shrink-0 bg-[var(--neutral-n300)]" />
                                  <span className="font-mono text-[18px] leading-none tracking-[-2px] text-[var(--neutral)]">
                                    Current period
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-1 flex-col gap-[12px] bg-[var(--grey-2)] p-[20px]">
                                <div className="flex items-center gap-[12px]">
                                  <span className="size-[16px] shrink-0 bg-[var(--primary)] lg:size-[18px]" />
                                  <span className="font-mono text-[16px] font-bold leading-none tracking-[-2px] text-[var(--neutral)] tabular-nums lg:text-[18px]">
                                    {activeDatum.gross}
                                  </span>
                                </div>
                                <div className="flex items-center gap-[12px]">
                                  <span className="size-[16px] shrink-0 bg-[var(--blue)] lg:size-[18px]" />
                                  <span className="font-mono text-[16px] font-bold leading-none tracking-[-2px] text-[var(--neutral)] tabular-nums lg:text-[18px]">
                                    {activeDatum.earnings}
                                  </span>
                                </div>
                                <div className="flex items-center gap-[12px]">
                                  <span className="size-[16px] shrink-0 lg:size-[18px]" />
                                  <span className="font-mono text-[16px] leading-none tracking-[-2px] text-[var(--neutral)] tabular-nums lg:text-[18px]">
                                    Accesses:{" "}
                                    <strong className="font-bold">
                                      {activeDatum.accesses}
                                    </strong>
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Timeframe Tabs */}
                          <div className="grid w-full grid-cols-2 lg:grid-cols-4">
                            {TIMEFRAMES.map((tf) => {
                              const active = selectedTimeframe === tf;
                              return (
                                <button
                                  key={tf}
                                  type="button"
                                  onClick={() => setSelectedTimeframe(tf)}
                                  className={`cursor-pointer p-[12px] text-left font-mono text-[16px] font-light leading-none tracking-[-2px] transition-colors ${
                                    active
                                      ? "bg-[var(--neutral)] text-[var(--white)]"
                                      : "text-[var(--neutral)] hover:bg-[var(--grey-2)]"
                                  }`}
                                >
                                  {tf}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Receipts List Section */}
                        <div className="w-full bg-[var(--grey-2)] p-[20px]">
                          <div className="flex w-full flex-col">
                            <div className="flex items-center justify-between py-[20px]">
                              <h2 className="font-sans text-[30px] font-medium leading-none tracking-[-2px] text-[var(--neutral)] lg:text-[48px]">
                                Receipts
                              </h2>
                              <Link
                                href="/data-owners"
                                className="bg-[var(--grey-2)] p-[12px] font-mono text-[16px] font-light leading-none tracking-[-2px] text-[var(--neutral)] transition-colors hover:bg-[rgba(23,18,25,0.1)]"
                              >
                                See all
                              </Link>
                            </div>

                            {RECEIPTS.map((row) => (
                              <div
                                key={row.title}
                                className="flex w-full flex-col gap-[12px] border-b border-[var(--white-w400)] bg-[var(--white)] p-[12px] lg:flex-row lg:items-start lg:justify-between lg:gap-[20px] lg:p-[20px]"
                              >
                                <div className="flex flex-1 flex-col gap-[4px] font-mono leading-none tracking-[-1px] lg:gap-[12px]">
                                  <p className="text-[16px] text-[var(--neutral)] lg:text-[20px]">
                                    {row.title}
                                  </p>
                                  <p className="text-[16px] text-[var(--neutral-n75)]">
                                    {row.buyer}
                                  </p>
                                </div>
                                <p className="font-mono text-[16px] leading-none tracking-[-1px] text-[var(--neutral-n500)] tabular-nums lg:text-[20px]">
                                  {row.amount}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
