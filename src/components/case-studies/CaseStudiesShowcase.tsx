"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { CaseStudiesCtaSection } from "./CaseStudiesCtaSection";
import { CaseStudiesHeroSection } from "./CaseStudiesHeroSection";
import { CaseStudiesPatternLayer } from "./CaseStudiesPatternLayer";
import { CaseStudiesSplitSection } from "./CaseStudiesSplitSection";

/**
 * Unified three-section Case Studies experience wrapped in one shared full-bleed SVG blueprint canvas.
 * Ensures the drifting isometric pattern flows continuously from the hero down into the yellow/teal split
 * and back into the bottom Cohort CTA section.
 */
export function CaseStudiesShowcase() {
  const osReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);
  const flowRef = useRef<HTMLDivElement>(null);
  const [flowHeight, setFlowHeight] = useState(2800);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const prefersReducedMotion = hasMounted && Boolean(osReducedMotion);

  useLayoutEffect(() => {
    const el = flowRef.current;
    if (!el) return;

    const measure = () => {
      setFlowHeight(Math.max(1200, Math.ceil(el.scrollHeight)));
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
      data-case-studies-flow
      className="relative -mt-[60px] -mb-[60px] ml-[calc(50%-50vw)] w-screen overflow-x-clip bg-[var(--primary)] lg:-mt-[100px] lg:-mb-[100px]"
    >
      {/* Unified full-height yellow isometric SVG layer flowing continuously through all yellow panes */}
      <CaseStudiesPatternLayer
        variant="yellow"
        alignMode="full"
        offsetTop={0}
        containerHeight={flowHeight}
        prefersReducedMotion={prefersReducedMotion}
        className="z-0"
      />

      <CaseStudiesHeroSection prefersReducedMotion={prefersReducedMotion} />
      <CaseStudiesSplitSection
        flowRef={flowRef}
        prefersReducedMotion={prefersReducedMotion}
      />
      <CaseStudiesCtaSection prefersReducedMotion={prefersReducedMotion} />
    </div>
  );
}
