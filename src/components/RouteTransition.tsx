"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FrozenRouter } from "./FrozenRouter";

const EASE_IN_SINE: [number, number, number, number] = [0.4, 0, 1, 1];
const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

// Critically damped Apple-design spring (damping ratio ~1.0, zero overshoot, crisp settle)
const ENTER_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 38,
  mass: 0.85,
};

export function RouteTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const isReducedMotion = hasMounted && Boolean(prefersReducedMotion);

  return (
    <>
      {!isReducedMotion && (
        <AnimatePresence initial={false}>
          <motion.div
            key={`route-bar-${pathname}`}
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{
              scaleX: [0, 0.78, 1],
              opacity: [1, 1, 0],
              transition: {
                duration: 0.42,
                times: [0, 0.65, 1],
                ease: EASE_OUT_EXPO,
              },
            }}
            style={{ transformOrigin: "0% 50%", willChange: "transform, opacity" }}
            className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-[var(--primary)]"
          />
        </AnimatePresence>
      )}

      <AnimatePresence
        mode="wait"
        initial={false}
        onExitComplete={() => {
          if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "instant" });
          }
        }}
      >
        <motion.div
          key={pathname}
          data-route-transition=""
          initial={
            isReducedMotion
              ? { opacity: 1 }
              : { opacity: 0, y: 16, scale: 0.992 }
          }
          animate={
            isReducedMotion
              ? { opacity: 1, transition: { duration: 0.12 } }
              : {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: {
                    y: ENTER_SPRING,
                    scale: ENTER_SPRING,
                    opacity: { duration: 0.24, ease: EASE_OUT_EXPO },
                  },
                }
          }
          exit={
            isReducedMotion
              ? { opacity: 0, transition: { duration: 0.01 } }
              : {
                  opacity: 0,
                  y: -10,
                  scale: 0.994,
                  transition: { duration: 0.16, ease: EASE_IN_SINE },
                }
          }
          onAnimationStart={() => setIsTransitioning(true)}
          onAnimationComplete={() => setIsTransitioning(false)}
          style={
            isTransitioning
              ? { transformOrigin: "center top", willChange: "transform, opacity" }
              : undefined
          }
          className="w-full"
        >
          <FrozenRouter>{children}</FrozenRouter>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
