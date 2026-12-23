"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import {
  CONTENT_TYPE_STEPS,
  type ContentTypeStep,
  EASE_OUT_EXPO,
} from "./data";
import { useHeaderOffset } from "./useHeaderOffset";

interface ContentTypeTileProps {
  item: ContentTypeStep;
  isActive: boolean;
  isDimmed: boolean;
  interactive: boolean;
  showLabel: boolean;
  onActivate?: () => void;
  onDeactivate?: () => void;
  onToggle?: () => void;
  sizeClass?: string;
}

function ContentTypeTile({
  item,
  isActive,
  isDimmed,
  interactive,
  showLabel,
  onActivate,
  onDeactivate,
  onToggle,
  sizeClass = "w-full",
}: ContentTypeTileProps) {
  const prefersReducedMotion = useReducedMotion();

  const media = (
    <motion.div
      key={`svg-${item.id}-${isActive ? "active" : "muted"}`}
      initial={prefersReducedMotion ? false : { opacity: 0.72 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
      className="flex w-full flex-col items-start justify-center gap-[4px] lg:gap-[12px]"
    >
      <div className={`relative aspect-square ${sizeClass}`}>
        <img
          src={item.mutedSrc}
          alt={interactive ? item.alt : ""}
          aria-hidden={!interactive}
          draggable={false}
          className={`pointer-events-none size-full object-contain transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isActive
            ? "opacity-0"
            : isDimmed
              ? "opacity-55"
              : "opacity-100"
            }`}
        />
        <img
          src={item.activeSrc}
          alt={interactive ? "" : item.alt}
          aria-hidden={interactive}
          draggable={false}
          className={`pointer-events-none absolute inset-0 size-full object-contain transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isActive ? "scale-[1.015] opacity-100" : "scale-100 opacity-0"
            }`}
        />
      </div>

      <div className="min-h-[26px] w-full pb-[2px] overflow-hidden">
        <motion.p
          initial={false}
          animate={{
            opacity: showLabel ? 1 : 0,
            y: showLabel ? 0 : prefersReducedMotion ? 0 : -8,
          }}
          transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
          className="w-full text-right font-mono text-[20px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] lg:text-[24px]"
        >
          {item.label}
        </motion.p>
      </div>
    </motion.div>
  );

  if (!interactive) {
    return (
      <div
        data-content-tile={item.id}
        className="flex flex-col items-start justify-center gap-[4px] p-[4px] lg:gap-[12px] lg:p-[20px]"
      >
        {media}
      </div>
    );
  }

  return (
    <button
      type="button"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") onActivate?.();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") onDeactivate?.();
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) onActivate?.();
      }}
      onBlur={onDeactivate}
      onClick={onToggle}
      aria-pressed={isActive}
      data-content-tile={item.id}
      className="group flex w-full cursor-pointer flex-col items-start justify-center gap-[4px] p-[4px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neutral)] lg:gap-[12px] lg:p-[20px]"
    >
      {media}
    </button>
  );
}

const DESKTOP_GRID_COLS: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
};

export function DataOwnersContentTypesSection() {
  const prefersReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const navOffsetPx = useHeaderOffset();

  const [stepIndex, setStepIndex] = useState<number>(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const isReducedMotion = hasMounted && Boolean(prefersReducedMotion);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (isReducedMotion) return;
    const totalSteps = CONTENT_TYPE_STEPS.length;
    const nextIndex = Math.min(
      totalSteps - 1,
      Math.max(0, Math.floor(latest * totalSteps + 0.04)),
    );
    setStepIndex((prev) => {
      if (prev === nextIndex) return prev;
      setHoveredId(null);
      setPinnedId(null);
      return nextIndex;
    });
  });

  const effectiveStep = isReducedMotion
    ? CONTENT_TYPE_STEPS.length - 1
    : stepIndex;
  const visibleItems = CONTENT_TYPE_STEPS.slice(0, effectiveStep + 1);
  const currentStepItem = CONTENT_TYPE_STEPS[effectiveStep];
  const isFinalStep = effectiveStep === CONTENT_TYPE_STEPS.length - 1;

  // In final step, hovering/clicking any tile highlights that tile and dims the rest (ControlWork pattern)
  const activeTileId = isFinalStep
    ? hoveredId ?? pinnedId ?? "research"
    : currentStepItem.id;

  const priorMobileItems = visibleItems.slice(0, -1);

  return (
    <section
      aria-label="Supported content types"
      data-section="content-types"
      data-step={effectiveStep}
      data-active-type={activeTileId}
      className="w-full bg-[var(--white)]"
    >
      <div
        ref={trackRef}
        className={`relative w-full ${isReducedMotion ? "min-h-fit py-[60px] lg:py-[100px]" : "h-[360dvh] lg:h-[380dvh]"
          }`}
      >
        <div
          className={`${isReducedMotion
            ? "relative flex flex-col gap-[40px]"
            : "sticky flex flex-col justify-between py-[16px] lg:py-[48px]"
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
          {/* Section Title + Mobile Subtitle */}
          <div className="flex w-full shrink-0 flex-col items-center gap-[16px]">
            <h2 className="w-full text-center font-sans text-[40px] font-normal leading-none tracking-[-3.2px] text-[var(--neutral)] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[64px] lg:tracking-[-5.5px] xl:text-[72px] xl:tracking-[-6px]">
              Own the rights? It belongs here.
            </h2>

            <p className="w-full max-w-[353px] text-center font-mono text-[16px] font-normal leading-none tracking-[-1.5px] text-[var(--neutral)] text-balance lg:hidden">
              These are the content types AI teams are actively seeking.
            </p>
          </div>

          {/* Center Visual Stage: only SVGs transition on scroll; subtitle stays fixed */}
          <div className="my-auto flex w-full min-h-0 flex-1 flex-col justify-between gap-[16px] py-[6px] lg:py-[20px]">
            {/* DESKTOP SVG STAGE (static bottom-left subtitle anchored separately below) */}
            <div className="hidden min-h-0 w-full flex-1 items-center lg:flex">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`desktop-step-${effectiveStep}`}
                  initial={isReducedMotion ? false : { opacity: 0, y: -18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={isReducedMotion ? undefined : { opacity: 0, y: 10 }}
                  transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
                  className="w-full"
                >
                  {effectiveStep === 0 ? (
                    <div className="grid w-full grid-cols-2 items-center gap-[20px]">
                      <div aria-hidden="true" />
                      <div className="flex justify-center">
                        <div className="w-full max-w-[min(360px,42dvh)]">
                          <ContentTypeTile
                            item={currentStepItem}
                            isActive={true}
                            isDimmed={false}
                            interactive={false}
                            showLabel={true}
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`grid w-full items-center gap-[20px] xl:gap-[32px] ${DESKTOP_GRID_COLS[visibleItems.length] ?? "grid-cols-5"
                        }`}
                      onPointerLeave={(e) => {
                        if (e.pointerType === "mouse") setHoveredId(null);
                      }}
                    >
                      {visibleItems.map((item) => {
                        const isTileActive = activeTileId === item.id;
                        const isTileDimmed =
                          activeTileId !== null && activeTileId !== item.id;
                        const sizeCap =
                          visibleItems.length === 2
                            ? "max-w-[min(300px,36dvh)]"
                            : visibleItems.length === 3
                              ? "max-w-[min(270px,34dvh)]"
                              : visibleItems.length === 4
                                ? "max-w-[min(240px,32dvh)]"
                                : "max-w-[min(220px,30dvh)]";
                        return (
                          <div
                            key={item.id}
                            className={`mx-auto w-full ${sizeCap}`}
                          >
                            <ContentTypeTile
                              item={item}
                              isActive={isTileActive}
                              isDimmed={isTileDimmed}
                              interactive={isFinalStep}
                              showLabel={isTileActive}
                              onActivate={() => setHoveredId(item.id)}
                              onDeactivate={() => setHoveredId(null)}
                              onToggle={() =>
                                setPinnedId((prev) =>
                                  prev === item.id ? null : item.id,
                                )
                              }
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Persistent static bottom-left body text on Desktop */}
            <div className="hidden w-full shrink-0 pt-[4px] lg:block">
              <p className="max-w-[680px] font-mono text-[24px] font-normal leading-none tracking-[-1.5px] text-[var(--neutral)] text-balance">
                These are the content types AI teams are actively seeking.
              </p>
            </div>

            {/* MOBILE SVG STAGE (2174:13215 .. 2174:13373; top body text above stays static) */}
            <div className="mx-auto flex w-full max-w-[353px] flex-1 flex-col justify-center lg:hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`mobile-step-${effectiveStep}`}
                  initial={isReducedMotion ? false : { opacity: 0, y: -18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={isReducedMotion ? undefined : { opacity: 0, y: 10 }}
                  transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
                  className="flex w-full flex-col gap-[12px]"
                >
                  {priorMobileItems.length > 0 && (
                    <div className="grid w-full grid-cols-2 gap-[8px]">
                      {priorMobileItems.map((item) => {
                        const isTileActive = activeTileId === item.id;
                        const isTileDimmed =
                          activeTileId !== null && activeTileId !== item.id;
                        return (
                          <div
                            key={item.id}
                            className="mx-auto w-full max-w-[min(104px,13.5dvh)]"
                          >
                            <ContentTypeTile
                              item={item}
                              isActive={isTileActive}
                              isDimmed={isTileDimmed}
                              interactive={isFinalStep}
                              showLabel={isFinalStep && isTileActive}
                              onToggle={() =>
                                setPinnedId((prev) =>
                                  prev === item.id ? null : item.id,
                                )
                              }
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="mx-auto w-full max-w-[min(210px,24dvh)]">
                    <ContentTypeTile
                      item={currentStepItem}
                      isActive={activeTileId === currentStepItem.id}
                      isDimmed={
                        activeTileId !== null &&
                        activeTileId !== currentStepItem.id
                      }
                      interactive={isFinalStep}
                      showLabel={
                        !isFinalStep || activeTileId === currentStepItem.id
                      }
                      onToggle={() =>
                        setPinnedId((prev) =>
                          prev === currentStepItem.id
                            ? null
                            : currentStepItem.id,
                        )
                      }
                    />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Step Indicators */}
          {!isReducedMotion && (
            <div
              aria-hidden="true"
              className="mt-[8px] flex w-full shrink-0 items-center justify-end gap-[6px] pt-[8px] pb-[8px] lg:mt-0 lg:pb-0"
            >
              {CONTENT_TYPE_STEPS.map((item, idx) => (
                <span
                  key={item.id}
                  className={`h-[4px] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${idx === effectiveStep
                    ? "w-[24px] bg-[var(--neutral)]"
                    : "w-[8px] bg-[var(--neutral-n50)]"
                    }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
