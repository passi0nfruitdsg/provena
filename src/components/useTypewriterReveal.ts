"use client";

import { useEffect, useState } from "react";

interface UseTypewriterRevealOptions {
  totalChars: number;
  prefersReducedMotion: boolean;
  startDelayMs?: number;
  charDelayMs?: number;
  pauseAtIndex?: number;
  pauseMs?: number;
  pauseResumeDelayMs?: number;
  caretLingerMs?: number;
}

/**
 * Drives a zero-CLS character-by-character typewriter reveal with optional
 * line-break pause and reduced-motion bypass.
 */
export function useTypewriterReveal({
  totalChars,
  prefersReducedMotion,
  startDelayMs = 120,
  charDelayMs = 34,
  pauseAtIndex,
  pauseMs = 160,
  pauseResumeDelayMs = 36,
  caretLingerMs = 520,
}: UseTypewriterRevealOptions) {
  const [typedChars, setTypedChars] = useState(0);
  const [caretVisible, setCaretVisible] = useState(true);

  useEffect(() => {
    if (prefersReducedMotion) {
      setTypedChars(totalChars);
      setCaretVisible(false);
      return;
    }

    let index = 0;
    let timerId = 0;
    let pauseId = 0;

    setTypedChars(0);
    setCaretVisible(true);

    const tick = () => {
      index += 1;
      setTypedChars(index);

      if (pauseAtIndex !== undefined && index === pauseAtIndex) {
        pauseId = window.setTimeout(() => {
          timerId = window.setTimeout(tick, pauseResumeDelayMs);
        }, pauseMs);
        return;
      }

      if (index < totalChars) {
        timerId = window.setTimeout(tick, charDelayMs);
      } else {
        pauseId = window.setTimeout(() => {
          setCaretVisible(false);
        }, caretLingerMs);
      }
    };

    const startTimer = window.setTimeout(tick, startDelayMs);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(timerId);
      window.clearTimeout(pauseId);
    };
  }, [
    caretLingerMs,
    charDelayMs,
    pauseAtIndex,
    pauseMs,
    pauseResumeDelayMs,
    prefersReducedMotion,
    startDelayMs,
    totalChars,
  ]);

  const displayedCount = prefersReducedMotion ? totalChars : typedChars;
  const isDoneTyping = displayedCount >= totalChars;

  return {
    displayedCount,
    caretVisible: prefersReducedMotion ? false : caretVisible,
    isDoneTyping,
  };
}
