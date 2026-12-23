"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { useEarlyAccess } from "@/components/EarlyAccessContext";
import { trackEvent } from "@/lib/analytics";
import { BUY_REQUESTS, type BuyRequestItem, EASE_OUT_EXPO } from "./data";

type RequestDecision = "approved" | "declined" | null;

const LOOP_SPEED_PX_PER_SEC = 26;

interface BuyRequestRowProps {
  request: BuyRequestItem;
  isExpanded: boolean;
  decision: RequestDecision;
  isDuplicate?: boolean;
  onToggleExpand: () => void;
  onDecide: (decision: Exclude<RequestDecision, null>) => void;
}

function BuyRequestRow({
  request,
  isExpanded,
  decision,
  isDuplicate = false,
  onToggleExpand,
  onDecide,
}: BuyRequestRowProps) {
  const prefersReducedMotion = useReducedMotion();
  const isApproved = decision === "approved";
  const isDeclined = decision === "declined";

  return (
    <div
      data-buy-request-id={isDuplicate ? undefined : request.id}
      data-expanded={isExpanded ? "true" : "false"}
      data-decision={decision ?? "pending"}
      aria-hidden={isDuplicate ? true : undefined}
      className={`border-b border-[var(--white-w400)] transition-colors duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isExpanded
          ? "bg-[var(--neutral)] lg:bg-[var(--neutral-n500)]"
          : "bg-[var(--white)] hover:bg-[#fafaf4]"
      }`}
    >
      {/* Main clickable row toggle */}
      <button
        type="button"
        tabIndex={isDuplicate ? -1 : undefined}
        aria-expanded={isExpanded}
        onClick={onToggleExpand}
        className="flex w-full cursor-pointer flex-col gap-[20px] p-[20px] text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--blue)] md:flex-row md:items-start md:gap-[40px]"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-[12px]">
          <div className="flex items-center justify-between gap-[12px]">
            <span
              className={`font-mono text-[20px] font-normal leading-none tracking-[-1px] transition-colors duration-200 ${
                isExpanded ? "text-[var(--white)]" : "text-[var(--neutral)]"
              }`}
            >
              {request.buyer}
            </span>

            {decision && (
              <span
                className={`font-mono text-[13px] leading-none tracking-[-0.5px] ${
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

          <div className="flex w-full flex-col gap-[4px] md:flex-row md:items-start md:justify-between md:gap-[20px]">
            <span className="font-mono text-[16px] font-normal leading-snug tracking-[-1px] text-[var(--neutral-n75)]">
              {isExpanded ? request.details : request.summary}
            </span>

            <span
              className={`shrink-0 font-mono text-[16px] font-normal leading-none tracking-[-1px] transition-colors duration-200 ${
                isExpanded
                  ? "text-[var(--white-w500)] md:text-[var(--foundation-primary-p500)]"
                  : "text-[var(--white-w500)] md:text-[var(--neutral-n75)]"
              }`}
            >
              {isExpanded ? "see less" : "see more"}
            </span>
          </div>
        </div>

        <div className="flex w-full items-start justify-between gap-[12px] font-mono leading-none tracking-[-1px] md:w-auto md:shrink-0 md:flex-col md:items-start">
          <span className="text-[16px] font-normal text-[var(--neutral-n75)]">
            Est.
          </span>
          <span
            className={`text-[20px] font-normal tabular-nums transition-colors duration-200 ${
              isExpanded
                ? "text-[var(--white)]"
                : "text-[var(--neutral-n500)]"
            }`}
          >
            {request.estimatedPayout}
          </span>
        </div>
      </button>

      {/* Expandable license terms & Approve / Decline controls (2174:14622 / 2174:14623) */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="flex flex-col gap-[20px] px-[20px] pt-0 pb-[20px] md:flex-row md:items-end md:justify-between"
          >
            <p className="font-mono text-[14px] font-normal leading-snug tracking-[-0.8px] text-[var(--white-w500)]">
              {request.terms}
            </p>

            <div className="grid w-full grid-cols-2 gap-[4px] md:flex md:w-auto md:shrink-0 md:items-start md:justify-end">
              <button
                type="button"
                tabIndex={isDuplicate ? -1 : undefined}
                aria-pressed={isApproved}
                onClick={() => onDecide("approved")}
                className={`cursor-pointer px-[20px] py-[12px] text-center font-mono text-[16px] font-normal leading-none tracking-[-2px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                  isApproved
                    ? "bg-[var(--neutral-n75)] text-[var(--neutral)]"
                    : "bg-[var(--white)] text-[var(--neutral)] hover:bg-[#e8e7e8] active:bg-[var(--neutral-n75)]"
                }`}
              >
                {isApproved ? "Approved" : "Approve"}
              </button>

              <button
                type="button"
                tabIndex={isDuplicate ? -1 : undefined}
                aria-pressed={isDeclined}
                onClick={() => onDecide("declined")}
                className={`cursor-pointer px-[20px] py-[12px] text-center font-mono text-[16px] font-normal leading-none tracking-[-2px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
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

export function DataOwnersHeroSection() {
  const { openModal } = useEarlyAccess();
  const prefersReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);

  const [showAll, setShowAll] = useState(false);
  const [expandedRowKey, setExpandedRowKey] = useState<string | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [decisions, setDecisions] = useState<Record<string, RequestDecision>>(
    {},
  );

  const firstSetRef = useRef<HTMLDivElement>(null);
  const [loopHeight, setLoopHeight] = useState<number>(0);
  const loopY = useMotionValue(0);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const isReducedMotion = hasMounted && Boolean(prefersReducedMotion);
  const isLoopActive = !showAll && !isReducedMotion;
  const isPaused =
    !isLoopActive || isHovered || isFocusWithin || expandedRowKey !== null;

  useLayoutEffect(() => {
    const el = firstSetRef.current;
    if (!el || showAll) return;

    const measure = () => {
      setLoopHeight(el.offsetHeight);
    };
    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [showAll, expandedRowKey]);

  useEffect(() => {
    if (!isLoopActive) {
      loopY.set(0);
    }
  }, [isLoopActive, loopY]);

  useAnimationFrame((_, delta) => {
    if (isPaused || loopHeight <= 0) return;
    const clampedDelta = Math.min(delta, 50);
    let next = loopY.get() - (clampedDelta / 1000) * LOOP_SPEED_PX_PER_SEC;
    if (next <= -loopHeight) {
      next += loopHeight;
    }
    loopY.set(next);
  });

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
      aria-label="For data owners hero and buy requests"
      data-section="data-owners-hero"
      className="flex w-full flex-col gap-[40px] pb-[60px] lg:pb-[100px]"
    >
      {/* Headline + Subheadline (2155:6812 / 2156:7510) */}
      <div className="flex w-full flex-col items-center gap-[20px] text-center text-[var(--neutral)]">
        <h1 className="w-full font-sans text-[44px] font-normal leading-none tracking-[-3.6px] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[96px] lg:tracking-[-8px]">
          Your files. Your terms.
        </h1>
        <p className="w-full max-w-[1160px] font-mono text-[16px] font-normal leading-none tracking-[-1.5px] text-balance lg:text-[24px]">
          License your articles, audio, video, and business records on your own
          terms. See every access in plain language and collect automatic monthly
          payouts.
        </p>
      </div>

      {/* Hero CTAs */}
      <div className="flex w-full flex-col items-center justify-center sm:w-auto sm:flex-row">
        <button
          type="button"
          onClick={() => openModal("data_owners_hero_cta")}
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
              source: "data_owners_hero",
            })
          }
          className="w-full bg-[var(--grey)] p-[20px] text-center font-mono text-[20px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] transition-colors duration-200 hover:bg-[var(--grey-2)] sm:w-auto lg:text-[24px]"
        >
          Find licensed data
        </Link>
      </div>

      {/* Buy Requests Board (2168:8585 + 2174:14624 + gradual infinite loop) */}
      <div
        data-buy-requests-board
        className="w-full bg-[var(--grey-2)] p-[20px]"
      >
        <div className="flex min-h-[236px] w-full flex-col">
          <div className="flex w-full items-start justify-between py-[20px]">
            <h2 className="font-sans text-[30px] font-medium leading-none tracking-[-2px] text-[var(--neutral)] lg:text-[48px]">
              Buy requests
            </h2>
            <button
              type="button"
              aria-expanded={showAll}
              onClick={() => {
                setExpandedRowKey(null);
                setShowAll((prev) => !prev);
              }}
              className="cursor-pointer bg-[var(--grey-2)] p-[12px] font-mono text-[16px] font-light leading-none tracking-[-2px] text-[var(--neutral)] transition-colors duration-200 hover:bg-[var(--neutral)] hover:text-[var(--white)]"
            >
              {showAll ? "Show less" : "See all"}
            </button>
          </div>

          {showAll || isReducedMotion ? (
            <div
              data-buy-requests-list
              data-looping="false"
              data-count={BUY_REQUESTS.length}
              className="flex w-full flex-col"
            >
              {BUY_REQUESTS.map((req) => {
                const rowKey = req.id;
                return (
                  <BuyRequestRow
                    key={rowKey}
                    request={req}
                    isExpanded={expandedRowKey === rowKey}
                    decision={decisions[req.id] ?? null}
                    onToggleExpand={() =>
                      setExpandedRowKey((prev) =>
                        prev === rowKey ? null : rowKey,
                      )
                    }
                    onDecide={(choice) => handleDecide(req.id, choice)}
                  />
                );
              })}
            </div>
          ) : (
            <div
              data-buy-requests-list
              data-looping="true"
              data-paused={isPaused ? "true" : "false"}
              data-count={BUY_REQUESTS.length}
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
              className="relative h-[560px] w-full overflow-hidden md:h-[620px]"
            >
              <motion.div
                data-buy-requests-loop-track
                style={{ y: loopY, willChange: "transform" }}
                className="flex w-full flex-col"
              >
                <div ref={firstSetRef} className="flex w-full flex-col">
                  {BUY_REQUESTS.map((req) => {
                    const rowKey = `${req.id}-a`;
                    return (
                      <BuyRequestRow
                        key={rowKey}
                        request={req}
                        isExpanded={expandedRowKey === rowKey}
                        decision={decisions[req.id] ?? null}
                        onToggleExpand={() =>
                          setExpandedRowKey((prev) =>
                            prev === rowKey ? null : rowKey,
                          )
                        }
                        onDecide={(choice) => handleDecide(req.id, choice)}
                      />
                    );
                  })}
                </div>
                <div className="flex w-full flex-col" aria-hidden="true">
                  {BUY_REQUESTS.map((req) => {
                    const rowKey = `${req.id}-b`;
                    return (
                      <BuyRequestRow
                        key={rowKey}
                        request={req}
                        isExpanded={expandedRowKey === rowKey}
                        decision={decisions[req.id] ?? null}
                        isDuplicate
                        onToggleExpand={() =>
                          setExpandedRowKey((prev) =>
                            prev === rowKey ? null : rowKey,
                          )
                        }
                        onDecide={(choice) => handleDecide(req.id, choice)}
                      />
                    );
                  })}
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
