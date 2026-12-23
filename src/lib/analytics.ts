"use client";

import { track } from "@vercel/analytics";
import { sendGAEvent } from "@next/third-parties/google";

export type AnalyticsProperties = Record<
  string,
  string | number | boolean | null | undefined
>;

/**
 * Dispatches non-PII custom events to Vercel Web Analytics and Google Analytics 4 (when configured).
 * Never throws if analytics scripts are blocked or not yet initialized.
 */
export function trackEvent(
  name: string,
  properties?: AnalyticsProperties,
): void {
  try {
    track(name, properties);
  } catch {
    // Ignore client tracking failures (e.g., strict content blockers).
  }

  if (typeof window === "undefined") return;

  try {
    if (Array.isArray(window.dataLayer)) {
      sendGAEvent("event", name, properties ?? {});
    }
  } catch {
    // Ignore GA dispatch errors when gtag is blocked or uninitialized.
  }
}
