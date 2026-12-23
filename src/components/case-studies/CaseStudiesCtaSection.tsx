"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useEarlyAccess } from "@/components/EarlyAccessContext";
import { trackEvent } from "@/lib/analytics";

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface CohortCtaSectionProps {
  heading?: string;
  sectionId?: string;
  headingId?: string;
  prefersReducedMotion: boolean;
}

/**
 * Reusable Cohort CTA section matching Figma 2214:6677 (Case Studies) and 2214:8501 (About).
 * Sits transparently over the continuous yellow SVG canvas so isometric icons flow seamlessly behind it.
 */
export function CaseStudiesCtaSection({
  heading = "Your story could help set a fairer standard.",
  sectionId = "case-studies-cta",
  headingId = "case-studies-cta-heading",
  prefersReducedMotion,
}: CohortCtaSectionProps) {
  const { openModal } = useEarlyAccess();

  return (
    <section
      aria-labelledby={headingId}
      data-section={sectionId}
      className="relative z-10 w-full bg-transparent text-[var(--neutral)]"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.52,
          ease: EASE_OUT_EXPO,
        }}
        className="mx-auto flex min-h-[540px] w-full max-w-[1440px] flex-col items-center justify-center gap-[60px] px-[20px] py-[100px] lg:min-h-[calc(100dvh-100px)] lg:gap-[80px] lg:px-[40px]"
      >
        <div className="flex w-full flex-col items-center gap-[20px] text-center lg:px-[80px]">
          <h2
            id={headingId}
            className="w-full max-w-[1200px] font-sans text-[44px] font-normal leading-none tracking-[-3.5px] text-[var(--neutral)] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[72px] lg:tracking-[-6px]"
          >
            {heading}
          </h2>
          <p className="hidden w-full font-mono text-[20px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] text-balance lg:block lg:text-[24px]">
            Join the first cohort
          </p>
        </div>

        <div className="flex w-full flex-col items-center gap-[40px]">
          <p className="w-full text-center font-mono text-[20px] font-normal leading-none tracking-[-1.6px] text-[var(--neutral)] text-balance sm:text-[24px] sm:tracking-[-2px] lg:hidden">
            Join the first cohort
          </p>

          <div className="flex w-full flex-col items-stretch justify-center gap-0 sm:w-auto sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={(e) => {
                if (e.detail > 0) e.currentTarget.blur();
                openModal(`${sectionId}_cta`);
              }}
              className="nav-cta-tile w-full text-center !text-[20px] sm:w-auto lg:!text-[24px] lg:whitespace-nowrap"
            >
              Request Access
            </button>

            <Link
              href="/ai-teams"
              onClick={(e) => {
                trackEvent("cta_secondary_click", {
                  label: "Find licensed data",
                  href: "/ai-teams",
                  source: sectionId,
                });
                if (e.detail > 0) e.currentTarget.blur();
              }}
              className="nav-link-tile w-full text-center !text-[20px] sm:w-auto lg:!text-[24px] lg:whitespace-nowrap"
            >
              Find licensed data
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
