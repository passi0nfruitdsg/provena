"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useTypewriterReveal } from "@/components/useTypewriterReveal";

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const ABOUT_HEADING = "AI should reward the people who make it possible.";
const SUBTITLE_REVEAL_CHAR = 21;

/**
 * About page hero section matching Figma 2214:8087 ("Wireframe - 248").
 * Uses the same zero-CLS typing reveal and progressive subheadline fade as Case Studies hero.
 */
export function AboutHeroSection() {
  const osReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const prefersReducedMotion = hasMounted && Boolean(osReducedMotion);
  const { displayedCount, caretVisible, isDoneTyping } = useTypewriterReveal({
    totalChars: ABOUT_HEADING.length,
    prefersReducedMotion,
  });

  const typedHeading = ABOUT_HEADING.slice(0, displayedCount);

  return (
    <section
      aria-labelledby="about-hero-heading"
      data-section="about-hero"
      className="relative -mt-[60px] ml-[calc(50%-50vw)] w-screen bg-[var(--white)] lg:-mt-[100px]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start px-[20px] py-[120px] sm:py-[160px] lg:px-[40px] lg:py-[200px]">
        <div className="flex w-full flex-col items-center gap-[20px] text-center leading-none text-[var(--neutral)] lg:px-[80px]">
          <h1
            id="about-hero-heading"
            data-typing-complete={isDoneTyping ? "true" : "false"}
            className="relative grid w-full font-sans text-[44px] font-normal leading-none tracking-[-3.5px] text-balance sm:text-[56px] sm:tracking-[-4.5px] lg:text-[84px] lg:tracking-[-7px] xl:text-[96px] xl:tracking-[-8px]"
          >
            <span className="sr-only">{ABOUT_HEADING}</span>

            {/* Invisible static ghost reserves exact multi-line height (0px CLS while typing) */}
            <span
              aria-hidden="true"
              className="pointer-events-none col-start-1 row-start-1 select-none opacity-0"
            >
              {ABOUT_HEADING}
            </span>

            {/* Visible live typing layer */}
            <span aria-hidden="true" className="col-start-1 row-start-1">
              {typedHeading}
              {caretVisible && (
                <span className="ml-[2px] inline-block h-[0.82em] w-[3px] animate-pulse bg-[var(--neutral)] align-[-0.04em]" />
              )}
            </span>
          </h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={
              prefersReducedMotion || displayedCount >= SUBTITLE_REVEAL_CHAR
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 12 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.48,
              ease: EASE_OUT_EXPO,
            }}
            className="w-full max-w-[1200px] font-mono text-[16px] font-normal leading-[1.2] tracking-[-1.2px] text-balance sm:text-[18px] lg:text-[20px] lg:leading-none lg:tracking-[-2px]"
          >
            The models shaping today&apos;s world learned from work made by real
            people. A fair future starts by asking permission, showing the
            record, and sharing the value.
          </motion.p>
        </div>
      </div>
    </section>
  );
}
