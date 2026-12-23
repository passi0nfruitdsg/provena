"use client";

import { ReactNode, RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

interface WordmarkCollapseProps {
  /** Starts the recursive halving + spring rebound loop once true. */
  shouldAnimateLoop: boolean;
  /** Optional external ref attached to the outer wrapper. */
  wrapRef?: RefObject<HTMLDivElement | null>;
  /** Fallback height/width ratio used before image intrinsic layout settles. */
  fallbackAspectRatio?: number;
  /** Wrapper spacing classes around the clipping viewport. */
  className?: string;
  /** Test/DOM marker attribute placed on the height-animated clip container. */
  marker?: "footer" | "modal";
  children: ReactNode;
}

/**
 * Shared recursive halving collapse + spring rebound loop for Provena wordmarks.
 * Drives live wrapper height (`1 -> 0.5 -> 0.25 -> 0.125 -> 0.0625 -> 0 -> 1`)
 * while honoring `prefers-reduced-motion`.
 */
export function WordmarkCollapse({
  shouldAnimateLoop,
  wrapRef,
  fallbackAspectRatio,
  className = "w-full",
  marker,
  children,
}: WordmarkCollapseProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const visibleRatio = useMotionValue(1);
  const localWrapRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const resolvedWrapRef = wrapRef ?? localWrapRef;
  const [baseHeight, setBaseHeight] = useState<number>(0);

  useLayoutEffect(() => {
    const wrapEl = resolvedWrapRef.current;
    const contentEl = contentRef.current;
    if (!wrapEl || !contentEl) return;

    const updateSize = () => {
      const contentHeight = contentEl.offsetHeight;
      if (contentHeight > 0) {
        setBaseHeight(contentHeight);
        return;
      }
      if (fallbackAspectRatio) {
        const w = wrapEl.getBoundingClientRect().width;
        if (w > 0) {
          setBaseHeight(w * fallbackAspectRatio);
        }
      }
    };

    updateSize();
    const ro = new ResizeObserver(() => updateSize());
    ro.observe(wrapEl);
    ro.observe(contentEl);
    window.addEventListener("resize", updateSize);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, [resolvedWrapRef, fallbackAspectRatio]);

  const responsiveHeight = useTransform(visibleRatio, (r) =>
    baseHeight > 0 ? Math.max(0, r * baseHeight) : 0,
  );
  const logoSpringScaleY = useTransform(
    visibleRatio,
    [0, 0.96, 1, 1.08],
    [1, 1, 1, 1.045],
    { clamp: true },
  );

  useEffect(() => {
    if (prefersReducedMotion || !shouldAnimateLoop) {
      visibleRatio.set(1);
      return;
    }

    let cancelled = false;
    let activeControls: ReturnType<typeof animate> | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const pause = (ms: number) =>
      new Promise<void>((resolve) => {
        timerId = setTimeout(resolve, ms);
      });

    async function runLoop() {
      while (!cancelled) {
        visibleRatio.set(1);
        await pause(750);
        if (cancelled) break;

        // Progressive halving reduction mirroring Figma frames: 1 -> 0.5 -> 0.25 -> 0.125 -> 0.0625 -> 0
        activeControls = animate(
          visibleRatio,
          [1, 0.5, 0.25, 0.125, 0.0625, 0],
          {
            duration: 1.5,
            times: [0, 0.24, 0.48, 0.68, 0.84, 1],
            ease: "easeInOut",
          },
        );
        await activeControls;
        if (cancelled) break;

        await pause(220);
        if (cancelled) break;

        // Spring rebound back to full wordmark height
        activeControls = animate(visibleRatio, 1, {
          type: "spring",
          stiffness: 230,
          damping: 14,
          mass: 0.95,
        });
        await activeControls;
        if (cancelled) break;

        await pause(650);
      }
    }

    runLoop();

    return () => {
      cancelled = true;
      if (timerId !== null) clearTimeout(timerId);
      activeControls?.stop();
    };
  }, [prefersReducedMotion, shouldAnimateLoop, visibleRatio]);

  return (
    <div ref={resolvedWrapRef} className={className}>
      <motion.div
        data-footer-wordmark={marker === "footer" ? "" : undefined}
        data-modal-wordmark={marker === "modal" ? "" : undefined}
        style={
          baseHeight > 0 && !prefersReducedMotion && shouldAnimateLoop
            ? { height: responsiveHeight }
            : undefined
        }
        className="relative w-full overflow-hidden"
      >
        <motion.div
          ref={contentRef}
          style={{
            scaleY:
              prefersReducedMotion || !shouldAnimateLoop ? 1 : logoSpringScaleY,
            transformOrigin: "top center",
            willChange: "transform",
          }}
          className="w-full"
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}
