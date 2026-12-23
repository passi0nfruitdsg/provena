"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { useEarlyAccess } from "@/components/EarlyAccessContext";
import { trackEvent } from "@/lib/analytics";
import {
  AI_TEAMS_METRICS,
  AI_TEAMS_SIDEBAR_ITEMS,
  type AiTeamsSidebarItem,
  EASE_OUT_EXPO,
  USAGE_REQUESTS,
  type UsageRequestItem,
} from "./data";

type RequestDecision = "approved" | "declined" | null;

interface UsageRequestRowProps {
  request: UsageRequestItem;
  isExpanded: boolean;
  decision: RequestDecision;
  prefersReducedMotion: boolean;
  onToggleExpand: () => void;
  onDecide: (decision: Exclude<RequestDecision, null>) => void;
}

function UsageRequestRow({
  request,
  isExpanded,
  decision,
  prefersReducedMotion,
  onToggleExpand,
  onDecide,
}: UsageRequestRowProps) {
  const isApproved = decision === "approved";
  const isDeclined = decision === "declined";

  return (
    <div
      data-usage-request-id={request.id}
      data-expanded={isExpanded ? "true" : "false"}
      data-decision={decision ?? "pending"}
      className={`border-b border-[var(--white-w400)] transition-colors duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isExpanded
          ? "bg-[var(--neutral)] lg:bg-[var(--neutral-n500)]"
          : "bg-[var(--white)] hover:bg-[#fafaf4]"
      }`}
    >
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={onToggleExpand}
        className="flex w-full cursor-pointer flex-col gap-[12px] p-[12px] text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--blue)] md:flex-row md:items-start md:gap-[40px] md:p-[20px]"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-[12px]">
          <div className="flex items-start justify-between gap-[12px]">
            <span
              className={`min-w-0 break-words font-mono text-[16px] font-normal leading-[1.2] tracking-[-1px] transition-colors duration-200 lg:text-[20px] lg:leading-none ${
                isExpanded ? "text-[var(--white)]" : "text-[var(--neutral)]"
              }`}
            >
              {request.receiptTitle}
            </span>

            {decision && (
              <span
                className={`shrink-0 font-mono text-[13px] leading-none tracking-[-0.5px] ${
                  isApproved
                    ? isExpanded
                      ? "text-[var(--primary)]"
                      : "bg-[var(--primary)] px-[6px] py-[3px] text-[var(--neutral)]"
                    : isExpanded
                      ? "text-[var(--neutral-n75)]"
                      : "text-[var(--neutral-n100)]"
                }`}
              >
                {isApproved ? "Approved" : "Declined"}
              </span>
            )}
          </div>

          <div className="flex w-full flex-col gap-[12px] md:flex-row md:items-start md:justify-between md:gap-[20px]">
            <span className="font-mono text-[16px] font-normal leading-snug tracking-[-1px] text-[var(--neutral-n75)]">
              {isExpanded ? request.details : request.summary}
            </span>

            <span
              className={`shrink-0 font-mono text-[16px] font-normal leading-none tracking-[-1px] transition-colors duration-200 ${
                isExpanded
                  ? "text-[var(--white-w500)] md:text-[var(--foundation-primary-p500)]"
                  : "text-[var(--neutral-n75)]"
              }`}
            >
              {isExpanded ? "see less" : "see more"}
            </span>
          </div>
        </div>

        <div className="flex w-full items-start justify-between gap-[12px] font-mono leading-none tracking-[-1px] md:w-auto md:shrink-0 md:flex-col md:items-start">
          <span className="hidden text-[16px] font-normal text-[var(--neutral-n75)] md:inline">
            Est.
          </span>
          <span
            className={`text-[16px] font-normal tabular-nums transition-colors duration-200 lg:text-[20px] ${
              isExpanded
                ? "text-[var(--white)]"
                : "text-[var(--neutral-n500)]"
            }`}
          >
            {request.estimatedCost}
          </span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="flex flex-col gap-[20px] px-[12px] pt-0 pb-[12px] md:flex-row md:items-end md:justify-between md:px-[20px] md:pb-[20px]"
          >
            <p className="font-mono text-[14px] font-normal leading-snug tracking-[-0.8px] text-[var(--white-w500)]">
              {request.terms}
            </p>

            <div className="grid w-full grid-cols-2 gap-[4px] md:flex md:w-auto md:shrink-0 md:items-start md:justify-end">
              <button
                type="button"
                aria-pressed={isApproved}
                onClick={() => onDecide("approved")}
                className={`min-h-[44px] cursor-pointer px-[20px] py-[12px] text-center font-mono text-[16px] font-normal leading-none tracking-[-2px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                  isApproved
                    ? "bg-[var(--neutral-n75)] text-[var(--neutral)]"
                    : "bg-[var(--white)] text-[var(--neutral)] hover:bg-[#e8e7e8] active:bg-[var(--neutral-n75)]"
                }`}
              >
                {isApproved ? "Approved" : "Approve"}
              </button>

              <button
                type="button"
                aria-pressed={isDeclined}
                onClick={() => onDecide("declined")}
                className={`min-h-[44px] cursor-pointer px-[20px] py-[12px] text-center font-mono text-[16px] font-normal leading-none tracking-[-2px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                  isDeclined
                    ? "bg-[var(--neutral)] text-[var(--neutral-n75)]"
                    : "bg-[#221b25] text-[var(--white)] hover:bg-[var(--neutral)] hover:text-[var(--neutral-n75)] md:bg-[var(--neutral)]"
                }`}
              >
                {isDeclined ? "Declined" : "Decline"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AiTeamsHeroSection() {
  const { openModal } = useEarlyAccess();
  const osReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const prefersReducedMotion = hasMounted && Boolean(osReducedMotion);

  const dashboardTrackRef = useRef<HTMLDivElement>(null);
  const clipViewportRef = useRef<HTMLDivElement>(null);
  const streamContentRef = useRef<HTMLDivElement>(null);

  const [navOffsetPx, setNavOffsetPx] = useState<number>(84);
  const [stickyFrameHeight, setStickyFrameHeight] = useState<number>(832);
  const [maxScrollOffset, setMaxScrollOffset] = useState<number>(380);

  const streamY = useMotionValue(0);

  const [heroMenuOpen, setHeroMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<AiTeamsSidebarItem>("Overview");
  const [showAll, setShowAll] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [decisions, setDecisions] = useState<Record<string, RequestDecision>>(
    {},
  );

  useLayoutEffect(() => {
    const measure = () => {
      const headerEl = document.querySelector("header");
      const isDesktop = window.innerWidth >= 1024;
      const headerHeight = headerEl
        ? Math.round(headerEl.getBoundingClientRect().height)
        : isDesktop
          ? 100
          : 68;
      // Obey Figma designed frame heights (1024px desktop 2212:1494 / 832px mobile 2212:2121)
      // while capping cleanly to the viewport below the fixed header when needed so children never get cut off.
      const designedHeight = isDesktop ? 1024 : 832;
      const frameH = Math.min(
        designedHeight,
        Math.max(460, window.innerHeight - headerHeight),
      );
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
  }, [heroMenuOpen, showAll, expandedId, activeNav]);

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
    const settleTimer = window.setTimeout(syncScroll, 120);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [maxScrollOffset, navOffsetPx, prefersReducedMotion, streamY]);

  useEffect(() => {
    if (!heroMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHeroMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [heroMenuOpen]);

  const visibleRequests = showAll
    ? USAGE_REQUESTS
    : USAGE_REQUESTS.slice(0, 5);

  function handleDecide(
    id: string,
    choice: Exclude<RequestDecision, null>,
  ) {
    setDecisions((prev) => ({
      ...prev,
      [id]: prev[id] === choice ? null : choice,
    }));
  }

  return (
    <section
      aria-label="For AI teams hero and usage requests"
      data-section="ai-teams-hero"
      className="flex w-full flex-col gap-[40px]"
    >
      {/* Headline + Subheadline (Figma 2177:838 -> 2212:1486 lg:px-[80px]) */}
      <div className="flex w-full flex-col items-center gap-[20px] text-center text-[var(--neutral)] lg:px-[80px]">
        <h1 className="w-full font-sans text-[44px] font-normal leading-none tracking-[-3.6px] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[96px] lg:tracking-[-8px]">
          Build AI on clean, legally licensed data.
        </h1>
        <p className="w-full max-w-[1160px] font-mono text-[16px] font-normal leading-[1.2] tracking-[-1.5px] text-balance lg:text-[24px] lg:leading-none">
          Replace noisy, legally risky web scrapes with verified,
          domain-specific datasets — complete with explicit owner permission,
          one standard license, and exportable audit receipts for your
          compliance team.
        </p>
      </div>

      {/* Hero CTAs */}
      <div className="flex w-full flex-col items-center justify-center sm:w-auto sm:flex-row">
        <button
          type="button"
          onClick={(e) => {
            if (e.detail > 0) e.currentTarget.blur();
            openModal("ai_teams_hero_cta");
          }}
          className="w-full cursor-pointer bg-[var(--neutral)] p-[20px] font-mono text-[20px] font-normal leading-none tracking-[-2px] text-[var(--white)] transition-colors duration-200 hover:bg-[#0e0b0f] active:bg-[var(--neutral-n75)] active:text-[var(--neutral)] sm:w-auto lg:text-[24px]"
        >
          Request Access
        </button>
        <Link
          href="/data-owners"
          onClick={() =>
            trackEvent("cta_secondary_click", {
              label: "For data owners",
              href: "/data-owners",
              source: "ai_teams_hero",
            })
          }
          className="w-full bg-[var(--grey)] p-[20px] text-center font-mono text-[20px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] transition-colors duration-200 hover:bg-[var(--grey-2)] sm:w-auto lg:text-[24px]"
        >
          For data owners
        </Link>
      </div>

      {/* Teal Framed HeroStream Dashboard Preview (2212:1494 / 2212:2121) with Sticky Top Scroll Runway */}
      <div
        ref={dashboardTrackRef}
        data-ai-teams-dashboard-track
        data-max-scroll={maxScrollOffset}
        className="relative w-full"
        style={
          prefersReducedMotion
            ? undefined
            : { height: `${stickyFrameHeight + maxScrollOffset}px` }
        }
      >
        <div
          data-ai-teams-dashboard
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
                <motion.div
                  key="ai-teams-hero-drawer"
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  className="flex min-h-0 flex-1 flex-col gap-[24px] overflow-y-auto"
                >
                <div className="flex w-full items-start justify-between">
                  <div className="relative size-[42px] shrink-0">
                    <img
                      src="/assets/logo-mark.svg"
                      alt="Provena workspace mark"
                      width={42}
                      height={42}
                      draggable={false}
                      className="block size-[42px]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setHeroMenuOpen(false)}
                    aria-label="Close dashboard menu"
                    className="flex size-[44px] cursor-pointer items-center justify-center p-[2px] transition-opacity hover:opacity-70"
                  >
                    <img
                      src="/assets/icon-close.svg"
                      alt=""
                      aria-hidden="true"
                      width={40}
                      height={40}
                      className="block size-[40px]"
                    />
                  </button>
                </div>

                <nav
                  aria-label="Mobile dashboard menu"
                  className="mt-auto flex w-full flex-col gap-[20px]"
                >
                  <div className="flex w-full flex-col gap-0">
                    {AI_TEAMS_SIDEBAR_ITEMS.map((item) => {
                      const active = activeNav === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          aria-pressed={active}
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
                      onClick={() => {
                        setHeroMenuOpen(false);
                        openModal("ai_teams_dashboard_logout");
                      }}
                      className="w-full cursor-pointer bg-[var(--foundation-red-r50)] p-[20px] text-left font-mono text-[20px] font-normal leading-none tracking-[-2px] text-[var(--neutral)]"
                    >
                      Log Out
                    </button>
                  </div>
                </nav>
                </motion.div>
              ) : (
                <div
                  key="ai-teams-hero-main"
                  className="flex min-h-0 w-full flex-1 flex-col gap-[24px] lg:gap-[40px]"
                >
                  {/* Embedded App Bar */}
                  <div className="flex w-full shrink-0 items-start justify-between">
                    <div className="relative size-[42px] shrink-0">
                      <img
                        src="/assets/logo-mark.svg"
                        alt="Provena workspace mark"
                        width={42}
                        height={42}
                        draggable={false}
                        className="block size-[42px]"
                      />
                    </div>

                    <div className="hidden items-center lg:flex">
                      <span className="bg-[var(--neutral)] p-[12px] font-mono text-[18px] font-bold leading-none tracking-[-2px] text-[var(--white)]">
                        JD
                      </span>
                      <button
                        type="button"
                        onClick={() => openModal("ai_teams_dashboard_logout")}
                        className="cursor-pointer bg-[var(--foundation-red-r50)] p-[12px] font-mono text-[18px] font-light leading-none tracking-[-2px] text-[var(--neutral)] transition-opacity hover:opacity-80"
                      >
                        Log Out
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setHeroMenuOpen(true)}
                      aria-label="Open dashboard menu"
                      aria-expanded={heroMenuOpen}
                      className="flex size-[44px] cursor-pointer items-center justify-center p-[2px] transition-opacity hover:opacity-70 lg:hidden"
                    >
                      <img
                        src="/assets/icon-menu.svg"
                        alt=""
                        aria-hidden="true"
                        width={40}
                        height={40}
                        className="block size-[40px]"
                      />
                    </button>
                  </div>

                  {/* Clipped Scrollable Dashboard Content Viewport */}
                  <div
                    ref={clipViewportRef}
                    data-ai-teams-stream-viewport
                    className={`min-h-0 w-full flex-1 ${
                      prefersReducedMotion
                        ? "overflow-visible"
                        : "overflow-hidden"
                    }`}
                  >
                    <motion.div
                      ref={streamContentRef}
                      data-ai-teams-stream-content
                      style={
                        prefersReducedMotion ? undefined : { y: streamY }
                      }
                      className="flex w-full items-start gap-[20px] pb-[12px]"
                    >
                      <nav
                        aria-label="Dashboard sections"
                        className="hidden w-[163px] shrink-0 flex-col lg:flex"
                      >
                        {AI_TEAMS_SIDEBAR_ITEMS.map((item) => {
                          const active = activeNav === item;
                          return (
                            <button
                              key={item}
                              type="button"
                              aria-pressed={active}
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
                      </nav>

                      <div className="flex min-w-0 flex-1 flex-col gap-[24px] lg:gap-[40px]">
                        {/* KPI Cards Block */}
                        <div className="w-full bg-[var(--grey-2)] p-[20px]">
                          <div className="grid w-full grid-cols-1 gap-[12px] lg:grid-cols-2 lg:gap-[20px]">
                            {AI_TEAMS_METRICS.map((metric) => (
                              <div
                                key={metric.id}
                                className="flex flex-col gap-[20px] bg-[var(--white)] p-[20px]"
                              >
                                <p className="font-mono text-[18px] font-light leading-none tracking-[-2px] text-[var(--neutral-n75)] sm:text-[20px]">
                                  {metric.label}
                                </p>
                                <p className="font-sans text-[44px] font-medium leading-none tracking-[-2px] text-[var(--neutral-n500)] tabular-nums sm:text-[48px]">
                                  {metric.value}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Usage Requests Board */}
                        <div
                          data-usage-requests-board
                          className="w-full bg-[var(--grey-2)] p-[20px]"
                        >
                          <div className="flex min-h-[236px] w-full flex-col">
                            <div className="flex w-full items-center justify-between py-[20px]">
                              <h2 className="font-sans text-[30px] font-medium leading-none tracking-[-2px] text-[var(--neutral)] lg:text-[48px]">
                                Usage requests
                              </h2>
                              <button
                                type="button"
                                aria-expanded={showAll}
                                onClick={() => setShowAll((prev) => !prev)}
                                className="hidden min-h-[44px] cursor-pointer items-center justify-center bg-[var(--grey-2)] px-[12px] py-[12px] font-mono text-[16px] font-light leading-none tracking-[-2px] text-[var(--neutral)] transition-colors duration-200 hover:bg-[var(--neutral)] hover:text-[var(--white)] lg:inline-flex"
                              >
                                {showAll ? "Show less" : "See all"}
                              </button>
                            </div>

                            <div
                              data-usage-requests-list
                              data-count={visibleRequests.length}
                              className="flex w-full flex-col"
                            >
                              {visibleRequests.map((req) => (
                                <UsageRequestRow
                                  key={req.id}
                                  request={req}
                                  isExpanded={expandedId === req.id}
                                  decision={decisions[req.id] ?? null}
                                  prefersReducedMotion={prefersReducedMotion}
                                  onToggleExpand={() =>
                                    setExpandedId((prev) =>
                                      prev === req.id ? null : req.id,
                                    )
                                  }
                                  onDecide={(choice) =>
                                    handleDecide(req.id, choice)
                                  }
                                />
                              ))}
                            </div>

                            <div className="flex w-full items-start pt-[20px] lg:hidden">
                              <button
                                type="button"
                                aria-expanded={showAll}
                                onClick={() => setShowAll((prev) => !prev)}
                                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center bg-[var(--grey-2)] px-[12px] py-[12px] font-mono text-[16px] font-light leading-none tracking-[-2px] text-[var(--neutral)] transition-colors duration-200 hover:bg-[var(--neutral)] hover:text-[var(--white)]"
                              >
                                {showAll ? "Show less" : "See all"}
                              </button>
                            </div>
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
    </section>
  );
}
