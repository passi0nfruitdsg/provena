"use client";

import { motion } from "motion/react";
import { useTypewriterReveal } from "@/components/useTypewriterReveal";

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const LINE_ONE = "Proof should be specific.";
const LINE_TWO = "We're gathering it now.";
const TOTAL_CHARS = LINE_ONE.length + LINE_TWO.length;

interface CaseStudiesHeroSectionProps {
  prefersReducedMotion: boolean;
}

/**
 * Case Studies hero section matching Figma 2243:9645 (2214:4543 desktop / 2214:4667 mobile).
 * Renders over the shared scrolling SVG canvas and animates the hero heading with a zero-CLS typing reveal.
 */
export function CaseStudiesHeroSection({
  prefersReducedMotion,
}: CaseStudiesHeroSectionProps) {
  const { displayedCount, caretVisible, isDoneTyping } = useTypewriterReveal({
    totalChars: TOTAL_CHARS,
    prefersReducedMotion,
    pauseAtIndex: LINE_ONE.length,
  });

  const typedLineOne = LINE_ONE.slice(
    0,
    Math.min(displayedCount, LINE_ONE.length),
  );
  const typedLineTwo =
    displayedCount > LINE_ONE.length
      ? LINE_TWO.slice(0, displayedCount - LINE_ONE.length)
      : "";
  const onSecondLine = displayedCount > LINE_ONE.length;

  return (
    <section
      aria-labelledby="case-studies-hero-heading"
      data-section="case-studies-hero"
      className="relative z-10 w-full bg-transparent"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center px-[20px] py-[140px] sm:py-[180px] lg:px-[40px] lg:py-[200px]">
        <div className="flex w-full flex-col items-center gap-[20px] text-center text-[var(--neutral)] lg:px-[80px]">
          <h1
            id="case-studies-hero-heading"
            data-typing-complete={isDoneTyping ? "true" : "false"}
            className="relative grid w-full font-sans text-[44px] leading-none tracking-[-3.5px] sm:text-[48px] sm:tracking-[-4px] lg:text-[72px] lg:tracking-[-6px]"
          >
            <span className="sr-only">{`${LINE_ONE} ${LINE_TWO}`}</span>

            {/* Invisible static ghost reserves exact multi-line height (0px CLS while typing) */}
            <span
              aria-hidden="true"
              className="pointer-events-none col-start-1 row-start-1 select-none opacity-0"
            >
              <span className="block font-normal leading-none text-balance lg:font-light">
                {LINE_ONE}
              </span>
              <span className="block font-bold leading-none text-balance">
                {LINE_TWO}
              </span>
            </span>

            {/* Visible live typing layer */}
            <span
              aria-hidden="true"
              className="col-start-1 row-start-1"
            >
              <span className="block font-normal leading-none text-balance lg:font-light">
                {typedLineOne}
                {!onSecondLine && caretVisible && (
                  <span className="ml-[2px] inline-block h-[0.82em] w-[3px] animate-pulse bg-[var(--neutral)] align-[-0.04em]" />
                )}
              </span>
              <span className="block font-bold leading-none text-balance">
                {typedLineTwo}
                {onSecondLine && caretVisible && (
                  <span className="ml-[2px] inline-block h-[0.82em] w-[3px] animate-pulse bg-[var(--neutral)] align-[-0.04em]" />
                )}
              </span>
            </span>
          </h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={
              prefersReducedMotion || displayedCount >= LINE_ONE.length
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 12 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.48,
              ease: EASE_OUT_EXPO,
            }}
            className="w-full max-w-[1200px] font-mono text-[18px] font-normal leading-[1.2] tracking-[-1.2px] text-balance sm:text-[20px] lg:text-[24px] lg:leading-none lg:tracking-[-2px]"
          >
            We won&apos;t invent customer quotes or inflate placeholder metrics.
            Provena&apos;s first verified stories will appear here as early access
            partnerships conclude.
          </motion.p>
        </div>
      </div>
    </section>
  );
}
