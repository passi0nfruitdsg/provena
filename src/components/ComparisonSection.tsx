"use client";

import { useEffect, useRef, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface ComparisonCell {
  title: string;
  description: string;
  highlighted?: boolean;
}

interface ComparisonDimension {
  id: string;
  label: string;
  cells: readonly [ComparisonCell, ComparisonCell, ComparisonCell];
}

const COLUMNS = ["Manual deals", "Walled gardens", "Provena"] as const;

const DIMENSIONS: readonly ComparisonDimension[] = [
  {
    id: "setup",
    label: "Setup",
    cells: [
      {
        title: "Months of negotiation",
        description:
          "Negotiating custom contracts with each buyer takes months before your work goes live.",
      },
      {
        title: "Lengthy onboarding",
        description:
          "Slow approval queues and rigid intake rules delay when your archive can earn.",
      },
      {
        title: "Upload in minutes",
        description:
          "Upload your content for free, set your access rules once, and start licensing in minutes.",
        highlighted: true,
      },
    ],
  },
  {
    id: "creator-cut",
    label: "Creator cut",
    cells: [
      {
        title: "Varies, often opaque",
        description:
          "Rates shift with every deal, leaving you chasing invoices with no clear benchmark.",
      },
      {
        title: "Fees taken first",
        description:
          "Heavy platform fees are deducted up front before any payout reaches your bank.",
      },
      {
        title: "You keep 90%",
        description:
          "Free to list—Provena takes 10% only when you earn, paid monthly to your bank.",
        highlighted: true,
      },
    ],
  },
  {
    id: "visibility",
    label: "Visibility",
    cells: [
      {
        title: "None after signing",
        description:
          "Once you sign, you have no log showing which files were used or when.",
      },
      {
        title: "Internal dashboards",
        description:
          "Summary dashboards hide which buyer accessed your files and what each use earned.",
      },
      {
        title: "Receipt per file",
        description:
          "Every access logs a clear receipt showing the file, buyer, date, and amount earned.",
        highlighted: true,
      },
    ],
  },
  {
    id: "lock-in",
    label: "Lock-in",
    cells: [
      {
        title: "Long contract terms",
        description:
          "Multi-year agreements tie up your archive and make it hard to change your terms later.",
      },
      {
        title: "Platform dependent",
        description:
          "Your content stays tied to their ecosystem, leaving you bound to their rules and terms.",
      },
      {
        title: "Leave anytime",
        description:
          "Remove any file whenever you choose, and all buyer access stops within 24 hours.",
        highlighted: true,
      },
    ],
  },
];

// Scroll distances measured relative to sectionTop so downward row expansion cannot feedback-oscillate
const OPEN_THRESHOLDS = [-160, 20, 220, 420] as const;
const CLOSE_THRESHOLDS = [-205, -25, 175, 375] as const;

export function ComparisonSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackScrollRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [scrollStage, setScrollStage] = useState<number>(
    prefersReducedMotion ? DIMENSIONS.length : 0,
  );
  const [manualOverrides, setManualOverrides] = useState<Record<string, boolean>>({});
  const [activeMobileCol, setActiveMobileCol] = useState<number>(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setScrollStage(DIMENSIONS.length);
      return;
    }

    let rafId = 0;

    const evaluateStage = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const navHeight = window.innerWidth >= 1024 ? 100 : 64;
      const pastTop = navHeight - rect.top;

      // Fallback for extra-tall viewports: once the user reaches the very bottom of the page inside this section
      const remainingPageScroll =
        document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
      const reachedPageBottom = remainingPageScroll <= 32 && pastTop >= -220;

      setScrollStage((prev) => {
        if (reachedPageBottom) return DIMENSIONS.length;

        let next = prev;
        // Advance forward using OPEN_THRESHOLDS
        for (let i = prev; i < OPEN_THRESHOLDS.length; i += 1) {
          if (pastTop >= OPEN_THRESHOLDS[i]) {
            next = i + 1;
          } else {
            break;
          }
        }
        // Collapse backward smoothly with hysteresis via CLOSE_THRESHOLDS
        if (next === prev) {
          for (let i = prev - 1; i >= 0; i -= 1) {
            if (pastTop < CLOSE_THRESHOLDS[i]) {
              next = i;
            } else {
              break;
            }
          }
        }
        return next;
      });
    };

    const scheduleEvaluate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(evaluateStage);
    };

    evaluateStage();
    window.addEventListener("scroll", scheduleEvaluate, { passive: true });
    window.addEventListener("resize", scheduleEvaluate, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleEvaluate);
      window.removeEventListener("resize", scheduleEvaluate);
    };
  }, [prefersReducedMotion]);

  function isRowOpen(index: number, id: string): boolean {
    if (id in manualOverrides) {
      return manualOverrides[id];
    }
    return index < scrollStage;
  }

  function handleToggleRow(index: number, id: string) {
    const currentlyOpen = isRowOpen(index, id);
    setManualOverrides((prev) => ({
      ...prev,
      [id]: !currentlyOpen,
    }));
  }

  const anyRowOpen = DIMENSIONS.some((dim, i) => isRowOpen(i, dim.id));
  const effectiveStage = anyRowOpen ? Math.max(scrollStage, 1) : 0;

  function jumpMobileColumn(colIndex: number) {
    setActiveMobileCol(colIndex);
    const scroller = trackScrollRef.current;
    if (!scroller) return;
    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    const targetLeft = Math.round((maxScroll * colIndex) / (COLUMNS.length - 1));
    scroller.scrollTo({
      left: targetLeft,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  function handleMobileScroll() {
    const scroller = trackScrollRef.current;
    if (!scroller) return;
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    if (maxScroll <= 10) return;
    const ratio = scroller.scrollLeft / maxScroll;
    const nearest = Math.min(2, Math.max(0, Math.round(ratio * 2)));
    setActiveMobileCol((prev) => (prev === nearest ? prev : nearest));
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="comparison-section-heading"
      data-comparison-section
      data-comparison-stage={effectiveStage}
      className={`relative mt-0 ml-[calc(50%-50vw)] min-h-[1520px] w-screen transition-colors duration-500 motion-reduce:transition-none lg:min-h-[1740px] ${
        anyRowOpen
          ? "bg-[var(--neutral-n500)]"
          : "bg-[var(--neutral)]"
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[48px] px-[20px] py-[80px] lg:gap-[80px] lg:px-[40px] lg:py-[100px]">
        {/* Section Heading */}
        <div className="flex w-full flex-col items-center gap-[20px]">
          <h2
            id="comparison-section-heading"
            className="w-full max-w-[1120px] text-center font-sans text-[44px] font-normal leading-none tracking-[-3.5px] text-[var(--white)] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[64px] lg:tracking-[-5.5px] xl:text-[72px] xl:tracking-[-6px]"
          >
            Three ways to license. Only one keeps the clarity.
          </h2>
        </div>

        {/* Comparison Board Surface */}
        <LayoutGroup id="comparison-board">
          <div
            className={`w-full transition-colors duration-500 motion-reduce:transition-none ${
              anyRowOpen
                ? "bg-[var(--neutral)] p-[16px] sm:p-[20px] lg:p-[40px]"
                : "bg-transparent p-0"
            }`}
          >
            {/* Mobile Quick Column Jump Bar (visible only when board is expanded < lg) */}
            {anyRowOpen && (
              <div className="mb-[12px] flex items-center justify-between gap-[8px] lg:hidden">
                <span className="font-mono text-[11px] tracking-[-0.5px] text-[var(--neutral-n75)]">
                  Compare columns
                </span>
                <div
                  role="group"
                  aria-label="Jump to licensing option column"
                  className="flex items-center gap-[4px]"
                >
                  {COLUMNS.map((col, colIdx) => {
                    const isSelected = activeMobileCol === colIdx;
                    const isProvena = col === "Provena";
                    const shortLabel =
                      col === "Manual deals"
                        ? "Manual"
                        : col === "Walled gardens"
                          ? "Walled"
                          : "Provena";
                    return (
                      <button
                        key={col}
                        type="button"
                        aria-label={col}
                        onClick={() => jumpMobileColumn(colIdx)}
                        className={`cursor-pointer px-[8px] py-[6px] font-mono text-[12px] leading-none tracking-[-0.5px] transition-colors ${
                          isSelected
                            ? isProvena
                              ? "bg-[var(--primary)] text-[var(--neutral)]"
                              : "bg-[var(--white)] text-[var(--neutral)]"
                            : "bg-[var(--neutral-n500)] text-[var(--white)] hover:text-[var(--primary)]"
                        }`}
                      >
                        {shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Shared horizontal comparison track on mobile, full 3-column grid on desktop */}
            <div
              ref={trackScrollRef}
              onScroll={handleMobileScroll}
              className="w-full overflow-x-auto lg:overflow-visible"
            >
              <div
                className={`flex flex-col ${
                  anyRowOpen
                    ? "w-[820px] gap-[20px] sm:w-[880px] lg:w-full lg:gap-[40px]"
                    : "w-full gap-[28px] lg:gap-[40px]"
                }`}
              >
                {/* 3-Column Header Row (appears when Stage >= 1; sticks neatly on desktop as rows scroll) */}
                {anyRowOpen && (
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 12 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                    className="grid grid-cols-3 gap-[12px] lg:sticky lg:top-[100px] lg:z-20 lg:gap-[20px] lg:bg-[var(--neutral)] lg:py-[12px]"
                  >
                    {COLUMNS.map((column) => (
                      <div
                        key={column}
                        className="bg-[var(--neutral-n500)] p-[16px] lg:p-[20px]"
                      >
                        <p className="font-mono text-[22px] font-normal leading-none tracking-[-2px] text-[var(--white)] lg:text-[30px] lg:tracking-[-3px]">
                          {column}
                        </p>
                      </div>
                    ))}
                  </motion.div>
                )}

                {/* 4 Progressive Comparison Dimension Rows (Setup -> Creator cut -> Visibility -> Lock-in) */}
                <div
                  className={`flex w-full flex-col ${
                    anyRowOpen
                      ? "gap-[20px] lg:gap-[40px]"
                      : "gap-[28px] lg:gap-[40px]"
                  }`}
                >
                  {DIMENSIONS.map((dim, idx) => {
                    const open = isRowOpen(idx, dim.id);
                    const panelId = `comparison-panel-${dim.id}`;

                    return (
                      <div
                        key={dim.id}
                        data-dimension={dim.id}
                        data-expanded={open ? "true" : "false"}
                        className={`flex w-full flex-col transition-colors duration-500 motion-reduce:transition-none ${
                          open
                            ? "bg-[var(--neutral-n500)] p-[16px] lg:p-[20px]"
                            : "bg-transparent p-0"
                        }`}
                      >
                        {/* Expandable 3-Card Row (GPU + Grid Template Rows accordion) */}
                        <div
                          id={panelId}
                          aria-hidden={!open}
                          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                            open
                              ? "grid-rows-[1fr] opacity-100"
                              : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="grid grid-cols-3 gap-[12px] pb-[20px] lg:gap-[20px] lg:pb-[40px]">
                              {dim.cells.map((cell, cellIdx) => (
                                <motion.article
                                  key={cell.title}
                                  initial={false}
                                  animate={
                                    open
                                      ? { opacity: 1, y: 0 }
                                      : { opacity: 0, y: 12 }
                                  }
                                  transition={{
                                    duration: prefersReducedMotion ? 0.01 : 0.44,
                                    delay:
                                      prefersReducedMotion || !open
                                        ? 0
                                        : cellIdx * 0.055,
                                    ease: EASE_OUT_EXPO,
                                  }}
                                  className="flex flex-col gap-[16px] bg-[var(--neutral)] p-[16px] lg:gap-[20px] lg:p-[20px]"
                                >
                                  <h4
                                    className={`font-mono text-[20px] font-normal leading-none tracking-[-1.5px] lg:text-[24px] lg:tracking-[-2px] ${
                                      cell.highlighted
                                        ? "text-[var(--primary)]"
                                        : "text-[var(--neutral-n75)]"
                                    }`}
                                  >
                                    {cell.title}
                                  </h4>
                                  <p className="font-mono text-[15px] font-normal leading-[1.2] tracking-[-1.2px] text-[var(--white)] lg:text-[20px] lg:leading-[1.1] lg:tracking-[-2px]">
                                    {cell.description}
                                  </p>
                                </motion.article>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Dimension Title (glides smoothly from left-aligned collapsed trigger -> centered card label) */}
                        <div
                          className={`sticky left-0 flex w-[min(100%,calc(100vw-104px))] sm:w-[min(100%,calc(100vw-112px))] lg:static lg:w-full ${
                            open ? "justify-center" : "justify-start"
                          }`}
                        >
                          <motion.button
                            type="button"
                            layout={prefersReducedMotion ? false : "position"}
                            layoutId={
                              prefersReducedMotion
                                ? undefined
                                : `dim-label-${dim.id}`
                            }
                            transition={{
                              layout: { duration: 0.46, ease: EASE_OUT_EXPO },
                            }}
                            aria-expanded={open}
                            aria-controls={panelId}
                            onClick={() => handleToggleRow(idx, dim.id)}
                            className={`cursor-pointer py-[8px] font-sans text-[30px] font-normal leading-none tracking-[-2px] text-[var(--white)] transition-colors hover:text-[var(--primary)] lg:py-[4px] lg:text-[48px] lg:tracking-[-4px] ${
                              open ? "text-center" : "w-full text-left"
                            }`}
                          >
                            {dim.label}
                          </motion.button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </LayoutGroup>
      </div>
    </section>
  );
}
