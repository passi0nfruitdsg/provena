"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  MotionValue,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { useEarlyAccess } from "@/components/EarlyAccessContext";
import {
  BUY_REQUESTS,
  type BuyRequestItem,
} from "@/components/data-owners/data";
import {
  AI_TEAMS_METRICS,
  AI_TEAMS_SIDEBAR_ITEMS,
  type AiTeamsSidebarItem,
  USAGE_REQUESTS,
} from "@/components/ai-teams/data";
import { CaseStudiesPatternLayer } from "./CaseStudiesPatternLayer";

interface Offset2D {
  dx: number;
  dy: number;
}

interface DesktopFlipLayout {
  h1: Offset2D;
  h2: Offset2D;
  s1: Offset2D;
  s2: Offset2D;
  cta: Offset2D;
  boardDy: number;
}

const DEFAULT_FLIP_LAYOUT: DesktopFlipLayout = {
  h1: { dx: 120, dy: 0 },
  h2: { dx: 560, dy: -64 },
  s1: { dx: 140, dy: -64 },
  s2: { dx: 580, dy: -88 },
  cta: { dx: 560, dy: -88 },
  boardDy: -72,
};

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

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function smoothstep(t: number) {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function easeOutCubic(t: number) {
  const c = clamp01(t);
  return 1 - (1 - c) ** 3;
}

function SplitRequestRow({
  request,
  mobileCompact = false,
}: {
  request: BuyRequestItem;
  mobileCompact?: boolean;
}) {
  if (mobileCompact) {
    return (
      <div
        data-case-buy-row={request.id}
        className="flex w-full flex-col gap-[10px] border-b border-[var(--white-w400)] bg-[var(--white)] p-[14px] font-mono font-normal leading-none tracking-[-1px]"
      >
        <div className="flex flex-col gap-[6px]">
          <p className="text-[16px] text-[var(--neutral)]">{request.buyer}</p>
          <p className="text-[13px] leading-[1.2] text-[var(--neutral-n75)]">
            {request.summary}
          </p>
          <p className="text-[13px] text-[var(--white-w500)]">see more</p>
        </div>
        <div className="flex w-full items-center justify-between tabular-nums">
          <p className="text-[13px] text-[var(--neutral-n75)]">Est.</p>
          <p className="text-[16px] text-[var(--neutral-n500)]">
            {request.estimatedPayout}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      data-case-buy-row={request.id}
      className="flex w-full items-start gap-[40px] border-b border-[var(--white-w400)] bg-[var(--white)] p-[20px] font-mono font-normal leading-none tracking-[-1px] whitespace-nowrap"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-[12px]">
        <p className="truncate text-[20px] text-[var(--neutral)]">
          {request.buyer}
        </p>
        <div className="flex w-full items-start justify-between gap-[20px] text-[16px] text-[var(--neutral-n75)]">
          <p className="truncate">{request.summary}</p>
          <p className="shrink-0">see more</p>
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-[12px] tabular-nums">
        <p className="text-[16px] text-[var(--neutral-n75)]">Est.</p>
        <p className="text-[20px] text-[var(--neutral-n500)]">
          {request.estimatedPayout}
        </p>
      </div>
    </div>
  );
}

interface YellowRequestsBoardProps {
  compactWidthClass: string;
  clipViewportRef: React.RefObject<HTMLDivElement | null>;
  streamContentRef: React.RefObject<HTMLDivElement | null>;
  streamY: MotionValue<number>;
  prefersReducedMotion: boolean;
  seeAllFocusable?: boolean;
  mobileCompact?: boolean;
}

/**
 * Teal-framed "Buy requests" board (Figma 2264:10740 desktop / 2264:11096 mobile).
 * Content scrolls strictly via GPU transform inside the sticky frame until all rows complete.
 */
function YellowRequestsBoard({
  compactWidthClass,
  clipViewportRef,
  streamContentRef,
  streamY,
  prefersReducedMotion,
  seeAllFocusable = true,
  mobileCompact = false,
}: YellowRequestsBoardProps) {
  const [showAll, setShowAll] = useState(false);

  if (mobileCompact) {
    return (
      <div
        data-case-buy-board
        className={`flex h-full shrink-0 flex-col overflow-hidden bg-[var(--blue)] p-[14px] sm:p-[20px] ${compactWidthClass}`}
      >
        <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
          <div className="flex w-full shrink-0 items-center justify-between py-[10px]">
            <h3 className="font-sans text-[24px] font-medium leading-none tracking-[-1.5px] text-[var(--white)] whitespace-nowrap sm:text-[30px] sm:tracking-[-2px]">
              Buy requests
            </h3>
            <button
              type="button"
              tabIndex={seeAllFocusable ? undefined : -1}
              aria-expanded={showAll}
              onClick={() => setShowAll((prev) => !prev)}
              className="shrink-0 cursor-pointer bg-[var(--grey)] px-[10px] py-[8px] font-mono text-[14px] font-light leading-none tracking-[-1.5px] text-[var(--white)] transition-colors hover:bg-[var(--white)] hover:text-[var(--neutral)]"
            >
              {showAll ? "Show less" : "See all"}
            </button>
          </div>

          <div
            ref={clipViewportRef}
            data-case-buy-viewport
            className={`relative min-h-0 w-full flex-1 ${
              prefersReducedMotion ? "overflow-visible" : "overflow-hidden"
            }`}
          >
            <motion.div
              ref={streamContentRef}
              data-case-buy-stream
              style={
                prefersReducedMotion
                  ? undefined
                  : { y: streamY, willChange: "transform" }
              }
              className="flex w-full flex-col"
            >
              {BUY_REQUESTS.map((req) => (
                <SplitRequestRow key={req.id} request={req} mobileCompact />
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-case-buy-board
      className={`flex h-full shrink-0 flex-col overflow-hidden bg-[var(--blue)] p-[24px] sm:p-[40px] xl:p-[48px] ${compactWidthClass}`}
    >
      <div className="flex min-h-0 w-full flex-1 flex-col bg-[var(--primary)] p-[20px]">
        <div className="flex min-h-[212px] w-full flex-1 flex-col overflow-hidden">
          <div className="flex w-full shrink-0 items-center justify-between py-[16px] lg:py-[20px]">
            <h3 className="font-sans text-[36px] font-medium leading-none tracking-[-2px] text-[var(--neutral)] whitespace-nowrap lg:text-[48px]">
              Buy requests
            </h3>
            <button
              type="button"
              tabIndex={seeAllFocusable ? undefined : -1}
              aria-expanded={showAll}
              onClick={() => setShowAll((prev) => !prev)}
              className="shrink-0 cursor-pointer bg-[var(--grey-2)] p-[12px] font-mono text-[16px] font-light leading-none tracking-[-2px] text-[var(--neutral)] transition-colors hover:bg-[var(--neutral)] hover:text-[var(--white)]"
            >
              {showAll ? "Show less" : "See all"}
            </button>
          </div>

          <div
            ref={clipViewportRef}
            data-case-buy-viewport
            className={`relative min-h-0 w-full flex-1 ${
              prefersReducedMotion ? "overflow-visible" : "overflow-hidden"
            }`}
          >
            <motion.div
              ref={streamContentRef}
              data-case-buy-stream
              style={
                prefersReducedMotion
                  ? undefined
                  : { y: streamY, willChange: "transform" }
              }
              className="flex w-full flex-col"
            >
              {BUY_REQUESTS.map((req) => (
                <SplitRequestRow key={req.id} request={req} />
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface TealDashboardPreviewProps {
  clipViewportRef: React.RefObject<HTMLDivElement | null>;
  streamContentRef: React.RefObject<HTMLDivElement | null>;
  streamY: MotionValue<number>;
  prefersReducedMotion: boolean;
  onOpenModal: () => void;
  cardWidthClass: string;
  mobileCompact?: boolean;
}

/**
 * Yellow-framed white HeroStream workspace inside the teal pane (Figma 2264:10883 desktop / 2264:11146 mobile).
 * Clipped content viewport scrolls smoothly via GPU transform until all KPIs and usage rows finish.
 */
function TealDashboardPreview({
  clipViewportRef,
  streamContentRef,
  streamY,
  prefersReducedMotion,
  onOpenModal,
  cardWidthClass,
  mobileCompact = false,
}: TealDashboardPreviewProps) {
  const [activeNav, setActiveNav] = useState<AiTeamsSidebarItem>("Overview");

  if (mobileCompact) {
    return (
      <div
        data-case-teal-dashboard
        className={`flex h-full shrink-0 flex-col overflow-hidden bg-[var(--primary)] p-[12px] sm:p-[20px] ${cardWidthClass}`}
      >
        <div
          data-name="HeroStream"
          className="flex min-h-0 w-full flex-1 flex-col gap-[12px] overflow-hidden bg-[var(--white)] p-[12px] sm:p-[20px]"
        >
          <div className="flex w-full shrink-0 items-center justify-between">
            <img
              src="/assets/logo-mark.svg"
              alt="Provena workspace mark"
              width={28}
              height={28}
              draggable={false}
              className="block size-[28px] shrink-0"
            />
            <img
              src="/assets/icon-menu.svg"
              alt=""
              aria-hidden="true"
              width={28}
              height={28}
              className="block size-[28px] shrink-0"
            />
          </div>

          <div
            ref={clipViewportRef}
            data-case-dashboard-viewport
            className={`min-h-0 w-full flex-1 ${
              prefersReducedMotion ? "overflow-visible" : "overflow-hidden"
            }`}
          >
            <motion.div
              ref={streamContentRef}
              data-case-dashboard-stream
              style={
                prefersReducedMotion
                  ? undefined
                  : { y: streamY, willChange: "transform" }
              }
              className="flex w-full flex-col gap-[12px] pb-[8px]"
            >
              <div className="grid w-full grid-cols-1 gap-[10px] bg-[var(--grey-2)] p-[12px]">
                {AI_TEAMS_METRICS.map((metric) => (
                  <div
                    key={metric.id}
                    className="flex flex-col gap-[8px] bg-[var(--white)] p-[12px]"
                  >
                    <p className="font-mono text-[13px] font-light leading-none tracking-[-1px] text-[var(--neutral-n75)]">
                      {metric.label}
                    </p>
                    <p className="font-sans text-[28px] font-medium leading-none tracking-[-1.5px] text-[var(--neutral-n500)] tabular-nums">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex w-full flex-col bg-[var(--grey-2)] p-[12px]">
                <div className="flex items-center justify-between py-[8px]">
                  <h3 className="font-sans text-[22px] font-medium leading-none tracking-[-1.5px] text-[var(--neutral)]">
                    Buy requests
                  </h3>
                  <span className="bg-[var(--grey-2)] px-[8px] py-[6px] font-mono text-[12px] font-light leading-none tracking-[-1px] text-[var(--neutral)]">
                    See all
                  </span>
                </div>
                <div className="flex w-full flex-col">
                  {USAGE_REQUESTS.map((req) => (
                    <div
                      key={req.id}
                      className="flex w-full flex-col gap-[8px] border-b border-[var(--white-w400)] bg-[var(--white)] p-[12px] font-mono leading-none tracking-[-0.8px]"
                    >
                      <p className="truncate text-[13px] text-[var(--neutral)]">
                        {req.receiptTitle}
                      </p>
                      <p className="text-[12px] leading-[1.2] text-[var(--neutral-n75)]">
                        {req.summary}
                      </p>
                      <div className="flex items-center justify-between tabular-nums">
                        <span className="text-[12px] text-[var(--neutral-n75)]">
                          Est.
                        </span>
                        <span className="text-[13px] text-[var(--neutral-n500)]">
                          +{req.estimatedCost}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-case-teal-dashboard
      className={`flex h-full shrink-0 flex-col overflow-hidden bg-[var(--primary)] p-[20px] sm:p-[40px] xl:p-[48px] ${cardWidthClass}`}
    >
      <div
        data-name="HeroStream"
        className="flex min-h-0 w-full flex-1 flex-col gap-[24px] overflow-hidden bg-[var(--white)] p-[20px] sm:p-[32px] lg:gap-[32px] lg:p-[36px]"
      >
        {/* App Header Bar */}
        <div className="flex w-full shrink-0 items-start justify-between">
          <img
            src="/assets/logo-mark.svg"
            alt="Provena workspace mark"
            width={42}
            height={42}
            draggable={false}
            className="block size-[42px] shrink-0"
          />

          <div className="flex items-center">
            <span className="bg-[var(--neutral)] p-[12px] font-mono text-[18px] font-bold leading-none tracking-[-2px] text-[var(--white)]">
              JD
            </span>
            <button
              type="button"
              onClick={onOpenModal}
              className="cursor-pointer bg-[var(--foundation-red-r50)] p-[12px] font-mono text-[18px] font-light leading-none tracking-[-2px] text-[var(--neutral)] transition-opacity hover:opacity-80"
            >
              Log Out
            </button>
          </div>
        </div>

        {/* Fixed Sidebar + Sticky-Driven Scrollable Main Content Viewport */}
        <div className="flex min-h-0 w-full flex-1 items-start gap-[20px]">
          <nav
            aria-label="Case studies dashboard sections"
            className="flex w-[124px] shrink-0 flex-col sm:w-[163px]"
          >
            {AI_TEAMS_SIDEBAR_ITEMS.map((item) => {
              const isActive = activeNav === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveNav(item)}
                  className={`w-full cursor-pointer p-[12px] text-left font-mono text-[18px] font-light leading-none tracking-[-2px] text-[var(--neutral)] transition-colors ${
                    isActive
                      ? "bg-[var(--grey-2)]"
                      : "bg-[var(--white)] hover:bg-[var(--grey-2)]"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </nav>

          <div
            ref={clipViewportRef}
            data-case-dashboard-viewport
            className={`h-full min-h-0 min-w-0 flex-1 ${
              prefersReducedMotion ? "overflow-visible" : "overflow-hidden"
            }`}
          >
            <motion.div
              ref={streamContentRef}
              data-case-dashboard-stream
              style={
                prefersReducedMotion
                  ? undefined
                  : { y: streamY, willChange: "transform" }
              }
              className="flex w-full flex-col gap-[24px] pb-[12px] lg:gap-[40px]"
            >
              <div className="w-full bg-[var(--grey-2)] p-[20px]">
                <div className="grid w-full grid-cols-2 gap-[20px]">
                  {AI_TEAMS_METRICS.map((metric) => (
                    <div
                      key={metric.id}
                      className="flex flex-col gap-[20px] bg-[var(--white)] p-[20px]"
                    >
                      <p className="font-mono text-[18px] font-light leading-none tracking-[-2px] text-[var(--neutral-n75)] whitespace-nowrap lg:text-[20px]">
                        {metric.label}
                      </p>
                      <p className="font-sans text-[40px] font-medium leading-none tracking-[-2px] text-[var(--neutral-n500)] tabular-nums whitespace-nowrap lg:text-[48px]">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                  {/* Matches blank fourth cell geometry in Figma 2214:5988 */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none select-none bg-[var(--white)] p-[20px] opacity-0"
                  >
                    <p className="font-mono text-[20px] leading-none">Spacer</p>
                    <p className="font-sans text-[48px] leading-none">0</p>
                  </div>
                </div>
              </div>

              <div className="w-full bg-[var(--grey-2)] p-[20px]">
                <div className="flex flex-col">
                  <div className="flex w-full items-center justify-between py-[16px] lg:py-[20px]">
                    <h3 className="font-sans text-[36px] font-medium leading-none tracking-[-2px] text-[var(--neutral)] whitespace-nowrap lg:text-[48px]">
                      Buy requests
                    </h3>
                    <span className="bg-[var(--grey-2)] p-[12px] font-mono text-[16px] font-light leading-none tracking-[-2px] text-[var(--neutral)] whitespace-nowrap">
                      See all
                    </span>
                  </div>

                  <div className="flex w-full flex-col">
                    {USAGE_REQUESTS.map((req) => (
                      <div
                        key={req.id}
                        className="flex w-full items-start gap-[40px] border-b border-[var(--white-w400)] bg-[var(--white)] p-[20px] font-mono font-normal leading-none tracking-[-1px] whitespace-nowrap"
                      >
                        <div className="flex min-w-0 flex-1 flex-col gap-[12px]">
                          <p className="truncate text-[20px] text-[var(--neutral)]">
                            {req.receiptTitle}
                          </p>
                          <div className="flex w-full items-start justify-between gap-[20px] text-[16px] text-[var(--neutral-n75)]">
                            <p className="truncate">{req.summary}</p>
                            <p className="shrink-0">see more</p>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col gap-[12px] tabular-nums">
                          <p className="text-[16px] text-[var(--neutral-n75)]">
                            Est.
                          </p>
                          <p className="text-[20px] text-[var(--neutral-n500)]">
                            +{req.estimatedCost}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CaseStudiesSplitSectionProps {
  flowRef: React.RefObject<HTMLDivElement | null>;
  prefersReducedMotion: boolean;
}

/**
 * Split dual-perspective showcase matching Figma 2264:11427 (instruction 2264:11429).
 * Desktop: 2214:5209 centered yellow -> 2214:5445 teal slides in from right -> #171219 frame zoom-out (2264:10693) ->
 * both inner frames (2264:10740 Buy requests & 2264:10883 HeroStream) hit sticky and scroll through all rows before releasing.
 * Mobile: 2214:6809 yellow -> 2214:7285 teal slides in -> #171219 frame zoom-out (2264:10974) ->
 * both inner frames scroll through all rows before unsticking.
 */
export function CaseStudiesSplitSection({
  flowRef,
  prefersReducedMotion,
}: CaseStudiesSplitSectionProps) {
  const { openModal } = useEarlyAccess();

  const desktopSectionRef = useRef<HTMLDivElement>(null);
  const desktopTrackRef = useRef<HTMLDivElement>(null);
  const desktopStagePanRef = useRef<HTMLDivElement>(null);
  const desktopBuyClipRef = useRef<HTMLDivElement>(null);
  const desktopBuyStreamRef = useRef<HTMLDivElement>(null);
  const desktopClipRef = useRef<HTMLDivElement>(null);
  const desktopStreamRef = useRef<HTMLDivElement>(null);

  const ghostH1Ref = useRef<HTMLSpanElement>(null);
  const ghostH2Ref = useRef<HTMLSpanElement>(null);
  const ghostS1Ref = useRef<HTMLSpanElement>(null);
  const ghostS2Ref = useRef<HTMLSpanElement>(null);
  const ghostCtaRef = useRef<HTMLSpanElement>(null);
  const ghostBoardRef = useRef<HTMLDivElement>(null);

  const endH1Ref = useRef<HTMLSpanElement>(null);
  const endH2Ref = useRef<HTMLSpanElement>(null);
  const endS1Ref = useRef<HTMLSpanElement>(null);
  const endS2Ref = useRef<HTMLSpanElement>(null);
  const endCtaRef = useRef<HTMLDivElement>(null);
  const endBoardRef = useRef<HTMLDivElement>(null);

  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const mobileBuyClipRef = useRef<HTMLDivElement>(null);
  const mobileBuyStreamRef = useRef<HTMLDivElement>(null);
  const mobileTealClipRef = useRef<HTMLDivElement>(null);
  const mobileTealStreamRef = useRef<HTMLDivElement>(null);

  const [navOffsetPx, setNavOffsetPx] = useState(100);
  const [desktopStickyHeight, setDesktopStickyHeight] = useState(800);
  const [desktopBoardHeight, setDesktopBoardHeight] = useState(500);
  const [desktopPanTravel, setDesktopPanTravel] = useState(340);
  const [desktopBuyMaxScroll, setDesktopBuyMaxScroll] = useState(520);
  const [desktopMaxScroll, setDesktopMaxScroll] = useState(420);
  const [desktopTealOffsetTop, setDesktopTealOffsetTop] = useState(612);
  const [desktopFrameScale, setDesktopFrameScale] = useState(0.9444);
  const [flipLayout, setFlipLayout] = useState<DesktopFlipLayout>(
    DEFAULT_FLIP_LAYOUT,
  );
  const [isSplitSettled, setIsSplitSettled] = useState(false);

  const [mobileStickyHeight, setMobileStickyHeight] = useState(740);
  const [mobileBuyMaxScroll, setMobileBuyMaxScroll] = useState(760);
  const [mobileTealMaxScroll, setMobileTealMaxScroll] = useState(760);
  const [mobileTealOffsetTop, setMobileTealOffsetTop] = useState(1200);
  const [mobileFrameScale, setMobileFrameScale] = useState(0.893);

  const rawEntrance = useMotionValue(1);
  const rawProgress = useMotionValue(0);
  const smoothEntrance = useSpring(rawEntrance, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.0005,
  });
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 240,
    damping: 34,
    restDelta: 0.0005,
  });

  const rawMobileProgress = useMotionValue(0);
  const smoothMobileProgress = useSpring(rawMobileProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.0005,
  });

  const desktopInnerScrollTravel = Math.max(
    420,
    desktopBuyMaxScroll,
    desktopMaxScroll,
  );
  const desktopRunwayTravel = Math.round(
    980 + desktopPanTravel + desktopInnerScrollTravel,
  );

  const mobileInnerScrollTravel = Math.max(
    480,
    mobileBuyMaxScroll,
    mobileTealMaxScroll,
  );
  const mobileRunwayTravel = Math.round(900 + mobileInnerScrollTravel);

  useLayoutEffect(() => {
    const measure = () => {
      const headerEl = document.querySelector("header");
      const vw = window.innerWidth;
      const isDesktop = vw >= 1024;
      const navH = headerEl
        ? Math.round(headerEl.getBoundingClientRect().height)
        : isDesktop
          ? 100
          : 68;

      setNavOffsetPx(navH);

      const flowRect = flowRef.current?.getBoundingClientRect();

      if (isDesktop) {
        const stickyH = Math.max(520, window.innerHeight - navH);
        const frameScale = Math.min(
          0.9444,
          Math.max(0.88, (vw - 80) / Math.max(1, vw)),
        );
        const visibleLocalTop =
          stickyH / 2 + (40 - stickyH / 2) / frameScale;
        const visibleUnscaledH = (stickyH - 80) / frameScale;
        // Match the 40px horizontal inset evenly on top & bottom so inner boards fill all available height
        const boardInsetY = 40;
        const boardH = Math.max(
          460,
          Math.round(visibleUnscaledH - boardInsetY * 2),
        );
        const targetBoardLocalTop = visibleLocalTop + boardInsetY;

        setDesktopStickyHeight(stickyH);
        setDesktopBoardHeight(boardH);
        setDesktopFrameScale(frameScale);

        if (desktopBuyClipRef.current && desktopBuyStreamRef.current) {
          const clipH = desktopBuyClipRef.current.clientHeight;
          const contentH = desktopBuyStreamRef.current.scrollHeight;
          setDesktopBuyMaxScroll(Math.max(0, Math.ceil(contentH - clipH)));
        }

        if (desktopClipRef.current && desktopStreamRef.current) {
          const clipH = desktopClipRef.current.clientHeight;
          const contentH = desktopStreamRef.current.scrollHeight;
          setDesktopMaxScroll(Math.max(0, Math.ceil(contentH - clipH)));
        }

        if (flowRect && desktopSectionRef.current) {
          const secRect = desktopSectionRef.current.getBoundingClientRect();
          setDesktopTealOffsetTop(Math.round(secRect.top - flowRect.top));
        }

        const stageEl = desktopStagePanRef.current;
        if (
          stageEl &&
          ghostH1Ref.current &&
          ghostH2Ref.current &&
          ghostS1Ref.current &&
          ghostS2Ref.current &&
          ghostCtaRef.current &&
          ghostBoardRef.current &&
          endH1Ref.current &&
          endH2Ref.current &&
          endS1Ref.current &&
          endS2Ref.current &&
          endCtaRef.current &&
          endBoardRef.current
        ) {
          const gH1 = offsetWithinAncestor(ghostH1Ref.current, stageEl);
          const gH2 = offsetWithinAncestor(ghostH2Ref.current, stageEl);
          const gS1 = offsetWithinAncestor(ghostS1Ref.current, stageEl);
          const gS2 = offsetWithinAncestor(ghostS2Ref.current, stageEl);
          const gCta = offsetWithinAncestor(ghostCtaRef.current, stageEl);
          const gBoard = offsetWithinAncestor(ghostBoardRef.current, stageEl);

          const eH1 = offsetWithinAncestor(endH1Ref.current, stageEl);
          const eH2 = offsetWithinAncestor(endH2Ref.current, stageEl);
          const eS1 = offsetWithinAncestor(endS1Ref.current, stageEl);
          const eS2 = offsetWithinAncestor(endS2Ref.current, stageEl);
          const eCta = offsetWithinAncestor(endCtaRef.current, stageEl);
          const eBoard = offsetWithinAncestor(endBoardRef.current, stageEl);

          setFlipLayout({
            h1: { dx: gH1.left - eH1.left, dy: gH1.top - eH1.top },
            h2: { dx: gH2.left - eH2.left, dy: gH2.top - eH2.top },
            s1: { dx: gS1.left - eS1.left, dy: gS1.top - eS1.top },
            s2: { dx: gS2.left - eS2.left, dy: gS2.top - eS2.top },
            cta: { dx: gCta.left - eCta.left, dy: gCta.top - eCta.top },
            boardDy: gBoard.top - eBoard.top,
          });

          // Pan so both inner frames sit evenly 40px below the top black matte bar, filling available height
          setDesktopPanTravel(
            Math.max(0, Math.round(eBoard.top - targetBoardLocalTop)),
          );
        }
      } else {
        const mFrameH = Math.max(540, window.innerHeight - navH);
        setMobileStickyHeight(mFrameH);
        setMobileFrameScale(
          Math.min(0.92, Math.max(0.84, (vw - 40) / Math.max(1, vw))),
        );

        if (mobileBuyClipRef.current && mobileBuyStreamRef.current) {
          const clipH = mobileBuyClipRef.current.clientHeight;
          const contentH = mobileBuyStreamRef.current.scrollHeight;
          setMobileBuyMaxScroll(Math.max(0, Math.ceil(contentH - clipH)));
        }

        if (mobileTealClipRef.current && mobileTealStreamRef.current) {
          const clipH = mobileTealClipRef.current.clientHeight;
          const contentH = mobileTealStreamRef.current.scrollHeight;
          setMobileTealMaxScroll(Math.max(0, Math.ceil(contentH - clipH)));
        }

        if (flowRect && mobileTrackRef.current) {
          const mRect = mobileTrackRef.current.getBoundingClientRect();
          setMobileTealOffsetTop(Math.round(mRect.top - flowRect.top));
        }
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (flowRef.current) ro.observe(flowRef.current);
    if (desktopSectionRef.current) ro.observe(desktopSectionRef.current);
    if (desktopStagePanRef.current) ro.observe(desktopStagePanRef.current);
    if (desktopBuyClipRef.current) ro.observe(desktopBuyClipRef.current);
    if (desktopBuyStreamRef.current) ro.observe(desktopBuyStreamRef.current);
    if (desktopClipRef.current) ro.observe(desktopClipRef.current);
    if (desktopStreamRef.current) ro.observe(desktopStreamRef.current);
    if (mobileBuyClipRef.current) ro.observe(mobileBuyClipRef.current);
    if (mobileBuyStreamRef.current) ro.observe(mobileBuyStreamRef.current);
    if (mobileTealClipRef.current) ro.observe(mobileTealClipRef.current);
    if (mobileTealStreamRef.current) ro.observe(mobileTealStreamRef.current);
    window.addEventListener("resize", measure);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [flowRef]);

  useEffect(() => {
    if (prefersReducedMotion) {
      rawEntrance.set(1);
      rawProgress.set(1);
      rawMobileProgress.set(1);
      setIsSplitSettled(true);
      return;
    }

    let rafId = 0;

    const syncScroll = () => {
      const isDesktop = window.innerWidth >= 1024;
      if (isDesktop && desktopTrackRef.current) {
        const rect = desktopTrackRef.current.getBoundingClientRect();
        const vh = Math.max(1, window.innerHeight);

        const enterStart = vh * 0.92;
        const enterEnd = Math.max(navOffsetPx + 24, vh * 0.2);
        const enterSpan = Math.max(1, enterStart - enterEnd);
        rawEntrance.set(clamp01((enterStart - rect.top) / enterSpan));

        const nextProgress = clamp01(
          (navOffsetPx - rect.top) / Math.max(1, desktopRunwayTravel),
        );
        rawProgress.set(nextProgress);
        setIsSplitSettled(nextProgress >= 0.26);
      } else if (!isDesktop && mobileTrackRef.current) {
        const rect = mobileTrackRef.current.getBoundingClientRect();
        const nextMobileProgress = clamp01(
          (navOffsetPx - rect.top) / Math.max(1, mobileRunwayTravel),
        );
        rawMobileProgress.set(nextMobileProgress);
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncScroll);
    };

    syncScroll();
    const settleTimer = window.setTimeout(syncScroll, 120);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [
    desktopRunwayTravel,
    mobileRunwayTravel,
    navOffsetPx,
    prefersReducedMotion,
    rawEntrance,
    rawMobileProgress,
    rawProgress,
  ]);

  // ---------- DESKTOP SCROLL TRANSFORMS ----------
  // Entrance motion for 2214:5209 as it scrolls into view
  const entranceHeaderY = useTransform(smoothEntrance, (e) => {
    const t = easeOutCubic(e);
    return (1 - t) * 28;
  });
  const entranceHeaderOpacity = useTransform(
    smoothEntrance,
    (e) => 0.2 + 0.8 * clamp01(e / 0.72),
  );
  const entranceBoardOffset = useTransform(smoothEntrance, (e) => {
    const t = easeOutCubic(e);
    return (1 - t) * 64;
  });
  const entranceBoardScale = useTransform(smoothEntrance, (e) => {
    const t = easeOutCubic(e);
    return 0.968 + 0.032 * t;
  });
  const entranceBoardOpacity = useTransform(
    smoothEntrance,
    (e) => 0.28 + 0.72 * clamp01(e / 0.78),
  );

  // Beat 2 (0.08 -> 0.36): Yellow moves left as Teal pushes in from right (2214:5445)
  const yellowH1X = useTransform(
    smoothProgress,
    (p) => flipLayout.h1.dx * (1 - easeOutCubic((p - 0.08) / 0.24)),
  );
  const yellowH1Y = useTransform(
    [smoothProgress, entranceHeaderY],
    ([p, entY]: number[]) =>
      flipLayout.h1.dy * (1 - easeOutCubic((p - 0.08) / 0.24)) + entY,
  );
  const yellowH2X = useTransform(
    smoothProgress,
    (p) => flipLayout.h2.dx * (1 - easeOutCubic((p - 0.08) / 0.24)),
  );
  const yellowH2Y = useTransform(
    [smoothProgress, entranceHeaderY],
    ([p, entY]: number[]) =>
      flipLayout.h2.dy * (1 - easeOutCubic((p - 0.08) / 0.24)) + entY,
  );
  const yellowS1X = useTransform(
    smoothProgress,
    (p) => flipLayout.s1.dx * (1 - easeOutCubic((p - 0.08) / 0.24)),
  );
  const yellowS1Y = useTransform(
    [smoothProgress, entranceHeaderY],
    ([p, entY]: number[]) =>
      flipLayout.s1.dy * (1 - easeOutCubic((p - 0.08) / 0.24)) + entY,
  );
  const yellowS2X = useTransform(
    smoothProgress,
    (p) => flipLayout.s2.dx * (1 - easeOutCubic((p - 0.08) / 0.24)),
  );
  const yellowS2Y = useTransform(
    [smoothProgress, entranceHeaderY],
    ([p, entY]: number[]) =>
      flipLayout.s2.dy * (1 - easeOutCubic((p - 0.08) / 0.24)) + entY,
  );
  const yellowCtaX = useTransform(
    smoothProgress,
    (p) => flipLayout.cta.dx * (1 - easeOutCubic((p - 0.08) / 0.24)),
  );
  const yellowCtaY = useTransform(
    [smoothProgress, entranceHeaderY],
    ([p, entY]: number[]) =>
      flipLayout.cta.dy * (1 - easeOutCubic((p - 0.08) / 0.24)) + entY,
  );

  const yellowBoardY = useTransform(
    [smoothProgress, entranceBoardOffset],
    ([p, entY]: number[]) => {
      const subtleDwellLift = (1 - easeOutCubic(p / 0.08)) * 18;
      const splitShift = smoothstep((p - 0.08) / 0.28);
      return flipLayout.boardDy * (1 - splitShift) + subtleDwellLift + entY;
    },
  );

  const tealPanelX = useTransform(
    smoothProgress,
    (p) => `${(1 - smoothstep((p - 0.08) / 0.28)) * 100}%`,
  );

  // Beat 3 (0.36 -> 0.48): Black #171219 frame zooms out to envelop Yellow + Teal (2264:10693)
  const blackBackdropOpacity = useTransform(smoothProgress, (p) =>
    smoothstep((p - 0.34) / 0.1),
  );
  const desktopWrapperScale = useTransform(smoothProgress, (p) => {
    const zoom = smoothstep((p - 0.36) / 0.12);
    return 1 - (1 - desktopFrameScale) * zoom;
  });
  const topFrameBarY = useTransform(
    smoothProgress,
    (p) => `${(1 - smoothstep((p - 0.36) / 0.12)) * -100}%`,
  );
  const bottomFrameBarY = useTransform(
    smoothProgress,
    (p) => `${(1 - smoothstep((p - 0.36) / 0.12)) * 100}%`,
  );

  // Beat 4 (0.48 -> 0.96): Both inner frames hit sticky at top and finish scrolling all rows
  const stagePanY = useTransform(smoothProgress, (p) => {
    if (desktopPanTravel <= 0) return 0;
    return -desktopPanTravel * smoothstep((p - 0.48) / 0.14);
  });

  const desktopBuyStreamY = useTransform(smoothProgress, (p) => {
    const stream = clamp01((p - 0.62) / 0.34);
    return -desktopBuyMaxScroll * stream;
  });

  const desktopStreamY = useTransform(smoothProgress, (p) => {
    const stream = clamp01((p - 0.62) / 0.34);
    return -desktopMaxScroll * stream;
  });

  // ---------- MOBILE SCROLL TRANSFORMS (2214:6809 -> 2214:7285 -> 2264:10974) ----------
  const mobileTealSlideY = useTransform(
    smoothMobileProgress,
    (p) => `${(1 - smoothstep((p - 0.12) / 0.28)) * 100}%`,
  );
  const mobileBlackBackdropOpacity = useTransform(smoothMobileProgress, (p) =>
    smoothstep((p - 0.38) / 0.1),
  );
  const mobileFrameWrapScale = useTransform(smoothMobileProgress, (p) => {
    const zoom = smoothstep((p - 0.4) / 0.1);
    return 1 - (1 - mobileFrameScale) * zoom;
  });
  const mobileTopBarY = useTransform(
    smoothMobileProgress,
    (p) => `${(1 - smoothstep((p - 0.4) / 0.1)) * -100}%`,
  );
  const mobileBottomBarY = useTransform(
    smoothMobileProgress,
    (p) => `${(1 - smoothstep((p - 0.4) / 0.1)) * 100}%`,
  );
  // Inner mobile frames scroll cleanly from row 1 to last row while sticky before releasing
  const mobileBuyStreamY = useTransform(smoothMobileProgress, (p) => {
    const stream = clamp01((p - 0.5) / 0.46);
    return -mobileBuyMaxScroll * stream;
  });
  const mobileTealStreamY = useTransform(smoothMobileProgress, (p) => {
    const stream = clamp01((p - 0.5) / 0.46);
    return -mobileTealMaxScroll * stream;
  });
  // Shrink the yellow copy container gently via transform as teal arrives so heading + board sit cleanly in top half
  const mobileYellowInnerTopShift = useTransform(
    smoothMobileProgress,
    (p) => {
      const t = smoothstep((p - 0.12) / 0.28);
      return -24 * t;
    },
  );
  const mobileYellowBottomOpacity = useTransform(
    smoothMobileProgress,
    (p) => 1 - smoothstep((p - 0.12) / 0.16),
  );

  const handleTealFocusCapture = () => {
    if (prefersReducedMotion || !desktopTrackRef.current) return;
    const rect = desktopTrackRef.current.getBoundingClientRect();
    const currentProgress = clamp01(
      (navOffsetPx - rect.top) / Math.max(1, desktopRunwayTravel),
    );
    if (currentProgress < 0.48) {
      const targetTop =
        window.scrollY + rect.top - navOffsetPx + desktopRunwayTravel * 0.5;
      window.scrollTo({ top: targetTop, behavior: "smooth" });
    }
  };

  return (
    <section
      aria-label="Case studies showcase for data owners and AI teams"
      data-section="case-studies-split"
      className="relative z-10 w-full"
    >
      {/* ==================== DESKTOP SPLIT (Figma 2264:11427) ==================== */}
      {prefersReducedMotion ? (
        <div
          ref={desktopSectionRef}
          className="relative hidden w-full bg-[var(--neutral)] p-[40px] lg:block"
        >
          <div className="relative mx-auto grid w-full grid-cols-2 bg-[var(--primary)]">
            <div className="flex w-full flex-col bg-[var(--primary)]">
              <div className="ml-auto flex w-full max-w-[680px] flex-col items-start gap-[40px] px-[40px] pt-[100px] pb-[80px]">
                <div className="flex w-full flex-col items-start gap-[20px] text-[var(--neutral)]">
                  <h2 className="w-full font-sans text-[52px] font-normal leading-none tracking-[-4px] text-balance xl:text-[60px] xl:tracking-[-5px]">
                    Work that was sitting still starts earning.
                  </h2>
                  <p className="w-full font-mono text-[20px] font-normal leading-[1.1] tracking-[-1.6px] text-balance xl:text-[24px] xl:leading-none xl:tracking-[-2px]">
                    Follow the first creators using clear permissions and per-use
                    receipts.
                  </p>
                </div>

                <Link
                  href="/data-owners"
                  onClick={(e) => {
                    if (e.detail > 0) e.currentTarget.blur();
                  }}
                  className="nav-cta-tile inline-flex shrink-0 !text-[24px] whitespace-nowrap"
                >
                  Explore
                </Link>
              </div>
              <div className="flex w-full overflow-hidden">
                <div className="ml-auto flex w-full max-w-[680px] px-[40px] pb-[60px]">
                  <YellowRequestsBoard
                    compactWidthClass="w-[1160px] xl:w-[1360px]"
                    clipViewportRef={desktopBuyClipRef}
                    streamContentRef={desktopBuyStreamRef}
                    streamY={desktopBuyStreamY}
                    prefersReducedMotion
                    seeAllFocusable={false}
                  />
                </div>
              </div>
            </div>

            <div className="relative flex w-full flex-col overflow-hidden bg-[var(--blue)]">
              <div className="mr-auto flex w-full max-w-[680px] flex-col items-start gap-[40px] px-[40px] pt-[100px] pb-[80px]">
                <div className="flex w-full flex-col items-start gap-[20px] text-[var(--white)]">
                  <h2 className="w-full font-sans text-[52px] font-normal leading-none tracking-[-4px] text-balance xl:text-[60px] xl:tracking-[-5px]">
                    Data sourcing gets a clean paper trail.
                  </h2>
                  <p className="w-full font-mono text-[20px] font-normal leading-[1.1] tracking-[-1.6px] text-balance xl:text-[24px] xl:leading-none xl:tracking-[-2px]">
                    See how early AI teams replace uncertainty with licensed
                    datasets.
                  </p>
                </div>

                <Link
                  href="/ai-teams"
                  onClick={(e) => {
                    if (e.detail > 0) e.currentTarget.blur();
                  }}
                  className="inline-flex shrink-0 bg-[var(--white)] p-[20px] font-mono text-[24px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] transition-colors duration-200 hover:bg-[var(--primary)] active:scale-[0.98] whitespace-nowrap"
                >
                  Explore
                </Link>
              </div>
              <div className="flex w-full overflow-hidden">
                <div className="mr-auto flex w-full max-w-[680px] px-[40px] pb-[60px]">
                  <TealDashboardPreview
                    clipViewportRef={desktopClipRef}
                    streamContentRef={desktopStreamRef}
                    streamY={desktopStreamY}
                    prefersReducedMotion
                    onOpenModal={openModal}
                    cardWidthClass="w-[1160px] xl:w-[1360px]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          ref={desktopSectionRef}
          className="relative hidden w-full lg:block"
        >
          <div
            ref={desktopTrackRef}
            data-case-desktop-track
            data-max-scroll={desktopMaxScroll}
            data-buy-max-scroll={desktopBuyMaxScroll}
            className="relative w-full"
            style={{ height: `${desktopStickyHeight + desktopRunwayTravel}px` }}
          >
            <div
              data-case-desktop-sticky
              className="sticky w-full overflow-clip"
              style={{
                top: `${navOffsetPx}px`,
                height: `${desktopStickyHeight}px`,
              }}
            >
              {/* Solid #171219 backdrop revealed during zoom-out beat (2264:10693) */}
              <motion.div
                aria-hidden="true"
                data-case-desktop-black-frame
                style={{ opacity: blackBackdropOpacity }}
                className="pointer-events-none absolute inset-0 z-0 bg-[var(--neutral)]"
              />

              {/* Top & Bottom 40px #171219 framing bars closing in during zoom-out beat */}
              <motion.div
                aria-hidden="true"
                style={{ y: topFrameBarY, willChange: "transform" }}
                className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[40px] bg-[var(--neutral)]"
              />
              <motion.div
                aria-hidden="true"
                style={{ y: bottomFrameBarY, willChange: "transform" }}
                className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[40px] bg-[var(--neutral)]"
              />

              {/* Unified Yellow + Teal stage scaling cleanly inward inside #171219 outer border */}
              <motion.div
                data-case-desktop-frame
                style={{
                  scale: desktopWrapperScale,
                  transformOrigin: "center center",
                  willChange: "transform",
                }}
                className="relative z-10 size-full overflow-clip bg-[var(--primary)]"
              >
                {/* Continuous yellow isometric SVG canvas inside framed yellow pane */}
                <CaseStudiesPatternLayer
                  variant="yellow"
                  alignMode="full"
                  offsetTop={desktopTealOffsetTop}
                  containerHeight={desktopStickyHeight + 200}
                  prefersReducedMotion={false}
                  className="z-0"
                />

                {/* Layer 1: Yellow Creators Stage (2214:5209 centered -> shifts left to 50% column) */}
                <motion.div
                  ref={desktopStagePanRef}
                  style={{ y: stagePanY, willChange: "transform" }}
                  className="relative z-10 w-full"
                >
                  {/* Invisible reference ghost defining exact Figma 2214:5209 centered geometry */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 mx-auto flex w-full max-w-[1440px] flex-col items-center gap-[clamp(32px,5dvh,64px)] px-[40px] pt-[clamp(36px,6dvh,88px)] opacity-0 select-none"
                  >
                    <div className="flex w-full flex-col items-center gap-[clamp(24px,3.5dvh,40px)]">
                      <div className="flex w-full flex-col items-center gap-[20px] px-[40px] text-center xl:px-[80px]">
                        <div className="flex w-full flex-wrap items-baseline justify-center gap-x-[0.26em] font-sans text-[46px] font-normal leading-none tracking-[-3.6px] xl:text-[60px] xl:tracking-[-5px] 2xl:text-[68px] 2xl:tracking-[-6px]">
                          <span
                            ref={ghostH1Ref}
                            className="inline-block whitespace-nowrap"
                          >
                            Work that was sitting
                          </span>
                          <span
                            ref={ghostH2Ref}
                            className="inline-block whitespace-nowrap"
                          >
                            still starts earning.
                          </span>
                        </div>
                        <div className="flex w-full flex-wrap items-baseline justify-center gap-x-[0.35em] font-mono text-[20px] font-normal leading-[1.1] tracking-[-1.6px] xl:text-[24px] xl:leading-none xl:tracking-[-2px]">
                          <span
                            ref={ghostS1Ref}
                            className="inline-block whitespace-nowrap"
                          >
                            Follow the first creators using clear
                          </span>
                          <span
                            ref={ghostS2Ref}
                            className="inline-block whitespace-nowrap"
                          >
                            permissions and per-use receipts.
                          </span>
                        </div>
                      </div>

                      <div className="flex w-full justify-center">
                        <span
                          ref={ghostCtaRef}
                          className="nav-cta-tile inline-flex shrink-0 !text-[20px] xl:!text-[24px] whitespace-nowrap"
                        >
                          Explore
                        </span>
                      </div>
                    </div>

                    <div
                      ref={ghostBoardRef}
                      className="w-full"
                      style={{ height: `${desktopBoardHeight}px` }}
                    />
                  </div>

                  {/* Live Yellow Left Column */}
                  <div className="grid w-full grid-cols-2">
                    <div className="flex w-full bg-transparent">
                      <div className="ml-auto flex w-full max-w-[720px] flex-col items-start gap-[clamp(32px,5dvh,64px)] px-[40px] pt-[clamp(36px,6dvh,88px)]">
                        <motion.div
                          style={{ opacity: entranceHeaderOpacity }}
                          className="flex w-full flex-col items-start gap-[clamp(24px,3.5dvh,40px)]"
                        >
                          <div className="flex w-full flex-col items-start gap-[20px] text-[var(--neutral)]">
                            <h2 className="flex w-full flex-col items-start font-sans text-[46px] font-normal leading-none tracking-[-3.6px] xl:text-[60px] xl:tracking-[-5px] 2xl:text-[68px] 2xl:tracking-[-6px]">
                              <motion.span
                                ref={endH1Ref}
                                style={{
                                  x: yellowH1X,
                                  y: yellowH1Y,
                                  willChange: "transform",
                                }}
                                className="inline-block whitespace-nowrap"
                              >
                                Work that was sitting
                              </motion.span>
                              <motion.span
                                ref={endH2Ref}
                                style={{
                                  x: yellowH2X,
                                  y: yellowH2Y,
                                  willChange: "transform",
                                }}
                                className="inline-block whitespace-nowrap"
                              >
                                still starts earning.
                              </motion.span>
                            </h2>

                            <p className="flex w-full flex-col items-start font-mono text-[20px] font-normal leading-[1.1] tracking-[-1.6px] xl:text-[24px] xl:leading-none xl:tracking-[-2px]">
                              <motion.span
                                ref={endS1Ref}
                                style={{
                                  x: yellowS1X,
                                  y: yellowS1Y,
                                  willChange: "transform",
                                }}
                                className="inline-block whitespace-nowrap"
                              >
                                Follow the first creators using clear
                              </motion.span>
                              <motion.span
                                ref={endS2Ref}
                                style={{
                                  x: yellowS2X,
                                  y: yellowS2Y,
                                  willChange: "transform",
                                }}
                                className="inline-block whitespace-nowrap"
                              >
                                permissions and per-use receipts.
                              </motion.span>
                            </p>
                          </div>

                          <motion.div
                            ref={endCtaRef}
                            style={{
                              x: yellowCtaX,
                              y: yellowCtaY,
                              willChange: "transform",
                            }}
                            className="inline-flex"
                          >
                            <Link
                              href="/data-owners"
                              onClick={(e) => {
                                if (e.detail > 0) e.currentTarget.blur();
                              }}
                              className="nav-cta-tile inline-flex shrink-0 !text-[20px] xl:!text-[24px] whitespace-nowrap"
                            >
                              Explore
                            </Link>
                          </motion.div>
                        </motion.div>

                        <motion.div
                          ref={endBoardRef}
                          style={{
                            height: `${desktopBoardHeight}px`,
                            y: yellowBoardY,
                            scale: entranceBoardScale,
                            opacity: entranceBoardOpacity,
                            transformOrigin: "center top",
                            willChange: "transform, opacity",
                          }}
                          className="flex w-full"
                        >
                          <YellowRequestsBoard
                            compactWidthClass="w-[min(1360px,calc(100vw-80px))]"
                            clipViewportRef={desktopBuyClipRef}
                            streamContentRef={desktopBuyStreamRef}
                            streamY={desktopBuyStreamY}
                            prefersReducedMotion={false}
                            seeAllFocusable={!isSplitSettled}
                          />
                        </motion.div>
                      </div>
                    </div>
                    <div aria-hidden="true" />
                  </div>
                </motion.div>

                {/* Layer 2: Green/Teal AI Teams Stage (2214:5445 pushes in from right edge 100% -> 0%) */}
                <motion.div
                  data-case-desktop-teal-panel
                  onFocusCapture={handleTealFocusCapture}
                  style={{ x: tealPanelX, willChange: "transform" }}
                  className="absolute inset-y-0 right-0 z-20 w-1/2 overflow-clip bg-[var(--blue)]"
                >
                  <CaseStudiesPatternLayer
                    variant="teal"
                    alignMode="rightHalf"
                    offsetTop={desktopTealOffsetTop}
                    containerHeight={desktopStickyHeight + 200}
                    prefersReducedMotion={false}
                  />

                  <motion.div
                    style={{ y: stagePanY, willChange: "transform" }}
                    className="relative z-10 mr-auto flex w-full max-w-[720px] flex-col items-start gap-[clamp(32px,5dvh,64px)] px-[40px] pt-[clamp(36px,6dvh,88px)]"
                  >
                    <div className="flex w-full flex-col items-start gap-[clamp(24px,3.5dvh,40px)]">
                      <div className="flex w-full flex-col items-start gap-[20px] text-[var(--white)]">
                        <h2 className="flex w-full flex-col items-start font-sans text-[46px] font-normal leading-none tracking-[-3.6px] xl:text-[60px] xl:tracking-[-5px] 2xl:text-[68px] 2xl:tracking-[-6px]">
                          <span className="inline-block whitespace-nowrap">
                            Data sourcing gets
                          </span>
                          <span className="inline-block whitespace-nowrap">
                            a clean paper trail.
                          </span>
                        </h2>
                        <p className="flex w-full flex-col items-start font-mono text-[20px] font-normal leading-[1.1] tracking-[-1.6px] xl:text-[24px] xl:leading-none xl:tracking-[-2px]">
                          <span className="inline-block whitespace-nowrap">
                            See how early AI teams replace
                          </span>
                          <span className="inline-block whitespace-nowrap">
                            uncertainty with licensed datasets.
                          </span>
                        </p>
                      </div>

                      <Link
                        href="/ai-teams"
                        onClick={(e) => {
                          if (e.detail > 0) e.currentTarget.blur();
                        }}
                        className="inline-flex shrink-0 bg-[var(--white)] p-[20px] font-mono text-[20px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] transition-colors duration-200 hover:bg-[var(--primary)] active:scale-[0.98] xl:text-[24px] whitespace-nowrap"
                      >
                        Explore
                      </Link>
                    </div>

                    <div
                      style={{ height: `${desktopBoardHeight}px` }}
                      className="flex w-full overflow-hidden"
                    >
                      <TealDashboardPreview
                        clipViewportRef={desktopClipRef}
                        streamContentRef={desktopStreamRef}
                        streamY={desktopStreamY}
                        prefersReducedMotion={false}
                        onOpenModal={openModal}
                        cardWidthClass="w-[min(1360px,calc(100vw-80px))]"
                      />
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MOBILE STACK (Figma 2214:6809 -> 2214:7285 -> 2264:10974) ==================== */}
      {prefersReducedMotion ? (
        <div className="flex w-full flex-col bg-[var(--neutral)] p-[20px] lg:hidden">
          <div className="relative flex w-full flex-col gap-[20px] overflow-hidden bg-[var(--primary)] px-[20px] py-[40px]">
            <h2 className="w-full text-center font-sans text-[30px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] text-balance">
              Work that was sitting still starts earning.
            </h2>
            <YellowRequestsBoard
              compactWidthClass="w-full"
              clipViewportRef={mobileBuyClipRef}
              streamContentRef={mobileBuyStreamRef}
              streamY={mobileBuyStreamY}
              prefersReducedMotion
              mobileCompact
            />
            <Link
              href="/data-owners"
              className="nav-cta-tile block w-full text-center !text-[20px]"
            >
              Explore
            </Link>
          </div>

          <div className="relative flex w-full flex-col gap-[20px] overflow-hidden bg-[var(--blue)] px-[20px] py-[40px]">
            <h2 className="w-full text-center font-sans text-[30px] font-normal leading-none tracking-[-2px] text-[var(--white)] text-balance">
              Data sourcing gets a clean paper trail.
            </h2>
            <TealDashboardPreview
              clipViewportRef={mobileTealClipRef}
              streamContentRef={mobileTealStreamRef}
              streamY={mobileTealStreamY}
              prefersReducedMotion
              onOpenModal={openModal}
              cardWidthClass="w-full"
              mobileCompact
            />
            <Link
              href="/ai-teams"
              className="block w-full bg-[var(--white)] p-[20px] text-center font-mono text-[20px] font-normal leading-none tracking-[-2px] text-[var(--neutral)]"
            >
              Explore
            </Link>
          </div>
        </div>
      ) : (
        <div
          ref={mobileTrackRef}
          data-case-mobile-track
          data-buy-max-scroll={mobileBuyMaxScroll}
          data-teal-max-scroll={mobileTealMaxScroll}
          className="relative w-full lg:hidden"
          style={{ height: `${mobileStickyHeight + mobileRunwayTravel}px` }}
        >
          <div
            data-case-mobile-sticky
            className="sticky w-full overflow-clip"
            style={{
              top: `${navOffsetPx}px`,
              height: `${mobileStickyHeight}px`,
            }}
          >
            {/* Dark #171219 backdrop revealed when mobile frame zooms out (2264:10974) */}
            <motion.div
              aria-hidden="true"
              data-case-mobile-black-frame
              style={{ opacity: mobileBlackBackdropOpacity }}
              className="pointer-events-none absolute inset-0 z-0 bg-[var(--neutral)]"
            />

            {/* Top & Bottom 20px #171219 matte bars matching Figma 2264:10974 */}
            <motion.div
              aria-hidden="true"
              style={{ y: mobileTopBarY, willChange: "transform" }}
              className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[20px] bg-[var(--neutral)]"
            />
            <motion.div
              aria-hidden="true"
              style={{ y: mobileBottomBarY, willChange: "transform" }}
              className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[20px] bg-[var(--neutral)]"
            />

            {/* Framed Yellow (top half) + Teal (bottom half) stack */}
            <motion.div
              data-case-mobile-frame
              style={{
                scale: mobileFrameWrapScale,
                transformOrigin: "center center",
                willChange: "transform",
              }}
              className="relative z-10 size-full overflow-clip bg-[var(--primary)]"
            >
              {/* Yellow Creators Pane (2214:6809 -> top half of 2264:10974) */}
              <div
                data-case-mobile-yellow
                className="relative z-10 flex size-full flex-col overflow-clip bg-[var(--primary)]"
              >
                <CaseStudiesPatternLayer
                  variant="yellow"
                  alignMode="full"
                  offsetTop={mobileTealOffsetTop}
                  containerHeight={mobileStickyHeight + 120}
                  prefersReducedMotion={false}
                />

                <motion.div
                  style={{ y: mobileYellowInnerTopShift }}
                  className="relative z-10 flex h-1/2 w-full shrink-0 flex-col gap-[12px] px-[20px] pt-[42px] pb-[12px]"
                >
                  <h2 className="w-full shrink-0 text-center font-sans text-[28px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] text-balance sm:text-[36px]">
                    Work that was sitting still starts earning.
                  </h2>

                  <div className="min-h-0 w-full flex-1">
                    <YellowRequestsBoard
                      compactWidthClass="w-full"
                      clipViewportRef={mobileBuyClipRef}
                      streamContentRef={mobileBuyStreamRef}
                      streamY={mobileBuyStreamY}
                      prefersReducedMotion={false}
                      mobileCompact
                    />
                  </div>
                </motion.div>

                <motion.div
                  style={{ opacity: mobileYellowBottomOpacity }}
                  className="relative z-10 mt-auto flex w-full flex-col items-start gap-[14px] px-[20px] pb-[28px]"
                >
                  <p className="w-full font-mono text-[16px] font-normal leading-[1.15] tracking-[-1.2px] text-[var(--neutral)] text-balance sm:text-[20px]">
                    Follow the first creators using clear permissions and per-use
                    receipts.
                  </p>
                  <Link
                    href="/data-owners"
                    className="nav-cta-tile block w-full text-center !text-[18px] sm:!text-[20px]"
                  >
                    Explore
                  </Link>
                </motion.div>
              </div>

              {/* Teal AI Teams Pane (2214:7285 slides up into bottom half of 2264:10974) */}
              <motion.div
                data-case-mobile-teal
                style={{ y: mobileTealSlideY, willChange: "transform" }}
                className="absolute inset-x-0 top-1/2 z-20 flex h-1/2 flex-col overflow-clip bg-[var(--blue)]"
              >
                <CaseStudiesPatternLayer
                  variant="teal"
                  alignMode="full"
                  offsetTop={mobileTealOffsetTop}
                  containerHeight={mobileStickyHeight + 120}
                  prefersReducedMotion={false}
                />

                <div className="relative z-10 flex size-full flex-col gap-[12px] px-[20px] pt-[18px] pb-[28px]">
                  <h2 className="w-full shrink-0 text-center font-sans text-[28px] font-normal leading-none tracking-[-2px] text-[var(--white)] text-balance sm:text-[36px]">
                    Data sourcing gets a clean paper trail.
                  </h2>

                  <div className="min-h-0 w-full flex-1">
                    <TealDashboardPreview
                      clipViewportRef={mobileTealClipRef}
                      streamContentRef={mobileTealStreamRef}
                      streamY={mobileTealStreamY}
                      prefersReducedMotion={false}
                      onOpenModal={openModal}
                      cardWidthClass="w-full"
                      mobileCompact
                    />
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      )}
    </section>
  );
}
