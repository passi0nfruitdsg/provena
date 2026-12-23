"use client";

import { useEffect, useState } from "react";

/**
 * Measures the active sticky navbar height via ResizeObserver so sticky scroll stages
 * pin flush beneath the header across desktop and mobile viewports.
 */
export function useHeaderOffset(): number {
  const [navOffsetPx, setNavOffsetPx] = useState<number>(84);

  useEffect(() => {
    const headerEl = document.querySelector("header");
    const measure = () => {
      if (headerEl) {
        setNavOffsetPx(Math.round(headerEl.getBoundingClientRect().height));
      } else {
        setNavOffsetPx(window.innerWidth >= 1024 ? 100 : 84);
      }
    };

    measure();
    const ro = headerEl ? new ResizeObserver(measure) : null;
    if (headerEl && ro) ro.observe(headerEl);
    window.addEventListener("resize", measure);

    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return navOffsetPx;
}
