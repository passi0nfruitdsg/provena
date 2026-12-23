"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { CaseStudiesCtaSection } from "@/components/case-studies/CaseStudiesCtaSection";
import { CaseStudiesPatternLayer } from "@/components/case-studies/CaseStudiesPatternLayer";

/**
 * About page bottom CTA section matching Figma 2214:8501 ("Wireframe - 256").
 * Shares exact design, responsive structure, yellow marquee canvas, and motion with CaseStudiesCtaSection.
 */
export function AboutCtaSection() {
  const osReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);
  const flowRef = useRef<HTMLDivElement>(null);
  const [flowHeight, setFlowHeight] = useState(900);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const prefersReducedMotion = hasMounted && Boolean(osReducedMotion);

  useLayoutEffect(() => {
    const el = flowRef.current;
    if (!el) return;

    const measure = () => {
      setFlowHeight(Math.max(540, Math.ceil(el.scrollHeight)));
    };
    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div
      ref={flowRef}
      data-about-cta-flow
      className="relative -mb-[60px] ml-[calc(50%-50vw)] w-screen overflow-hidden bg-[var(--primary)] lg:-mb-[100px]"
    >
      <CaseStudiesPatternLayer
        variant="yellow"
        alignMode="full"
        offsetTop={0}
        containerHeight={flowHeight}
        prefersReducedMotion={prefersReducedMotion}
        className="z-0"
      />
      <CaseStudiesCtaSection
        heading="If this standard sounds right, join us early."
        sectionId="about-cta"
        headingId="about-cta-heading"
        prefersReducedMotion={prefersReducedMotion}
      />
    </div>
  );
}
