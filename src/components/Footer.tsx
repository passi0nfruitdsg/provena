"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { WordmarkCollapse } from "./WordmarkCollapse";
import { trackEvent } from "@/lib/analytics";

const EXPLORE_LINKS = [
  { label: "For Data Owners", href: "/data-owners" },
  { label: "For AI Teams", href: "/ai-teams" },
  { label: "Case Studies", href: "/case-studies" },
  { label: "About", href: "/about" },
] as const;

const SOCIAL_LINKS = [
  { label: "X", href: "https://x.com/passi0nfruitdsg" },
  { label: "LinkedIn", href: "https://x.com/passi0nfruitdsg" },
  { label: "Discord", href: "https://x.com/passi0nfruitdsg" },
] as const;

type FooterZoomStage = "idle" | "yellow" | "zoom" | "done";

interface ZoomTarget {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

// Identical normalized ratios verified on logo-footer-desktop.svg (1360x288.284) and logo-footer-mobile.svg (353x74.8266)
const FOOTER_YELLOW_SQUARE = {
  x: 147.183 / 1360,
  y: 0.970223 / 288.284,
  w: 140.131 / 1360,
  h: 140.130777 / 288.284,
};

const WORDMARK_ASPECT_RATIO = 288.284 / 1360;

export function Footer() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);

  const [zoomStage, setZoomStage] = useState<FooterZoomStage>("idle");
  const [hasStartedZoom, setHasStartedZoom] = useState(false);
  const [zoomTarget, setZoomTarget] = useState<ZoomTarget | null>(null);

  const logoImgRef = useRef<HTMLImageElement>(null);
  const splashOverlayRef = useRef<HTMLDivElement>(null);
  const hasTriggeredZoomRef = useRef(false);

  const measureFooterZoomTarget = useCallback((): ZoomTarget | null => {
    const overlay = splashOverlayRef.current;
    const vw = overlay ? overlay.getBoundingClientRect().width : window.innerWidth;
    const vh = overlay ? overlay.getBoundingClientRect().height : window.innerHeight;
    if (vw <= 0 || vh <= 0) return null;

    const logoEl = logoImgRef.current;
    if (!logoEl) return null;

    const rect = logoEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const targetX = rect.left + FOOTER_YELLOW_SQUARE.x * rect.width;
    const targetY = rect.top + FOOTER_YELLOW_SQUARE.y * rect.height;
    const targetW = FOOTER_YELLOW_SQUARE.w * rect.width;
    const targetH = FOOTER_YELLOW_SQUARE.h * rect.height;

    return {
      x: targetX,
      y: targetY,
      scaleX: targetW / vw,
      scaleY: targetH / vh,
    };
  }, []);

  const footerRef = useRef<HTMLElement>(null);

  // Trigger solid yellow frame -> smooth speed-zoom into footer yellow square when approaching footer
  useEffect(() => {
    if (prefersReducedMotion) {
      hasTriggeredZoomRef.current = true;
      setZoomStage("done");
      return;
    }

    const targetEl = footerRef.current;
    if (!targetEl || hasTriggeredZoomRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasTriggeredZoomRef.current) {
            hasTriggeredZoomRef.current = true;
            observer.disconnect();
            setHasStartedZoom(true);
            setZoomStage("yellow");
            break;
          }
        }
      },
      { threshold: 0.22 },
    );

    observer.observe(targetEl);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!hasStartedZoom || prefersReducedMotion) return;

    // Behind the opaque yellow curtain, align footer wordmark into viewport before zooming into its square
    const alignTimer = window.setTimeout(() => {
      const logoRect = logoImgRef.current?.getBoundingClientRect();
      if (
        logoRect &&
        (logoRect.bottom > window.innerHeight - 12 || logoRect.top < 12)
      ) {
        footerRef.current?.scrollIntoView({ behavior: "instant", block: "end" });
      }
    }, 200);

    const zoomTimer = window.setTimeout(() => {
      const target = measureFooterZoomTarget();
      if (target) {
        setZoomTarget(target);
        setZoomStage("zoom");
      } else {
        setZoomStage("done");
      }
    }, 300);

    return () => {
      window.clearTimeout(alignTimer);
      window.clearTimeout(zoomTimer);
    };
  }, [hasStartedZoom, prefersReducedMotion, measureFooterZoomTarget]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      trackEvent("newsletter_validation_error", { location: "footer" });
      setHasError(true);
      setStatusMessage("Please enter a valid email address.");
      return;
    }
    trackEvent("newsletter_subscribed", { location: "footer" });
    setHasError(false);
    setEmail("");
    setStatusMessage("You’re subscribed to monthly insights.");
  }

  const showOverlay =
    !prefersReducedMotion && zoomStage !== "idle" && zoomStage !== "done";

  return (
    <>
      <AnimatePresence>
        {showOverlay && (
          <motion.div
            key="footer-yellow-zoom-overlay"
            ref={splashOverlayRef}
            aria-hidden="true"
            data-footer-zoom-stage={zoomStage}
            initial={{ opacity: 0 }}
            animate={
              zoomStage === "zoom" && zoomTarget
                ? {
                  opacity: 1,
                  x: zoomTarget.x,
                  y: zoomTarget.y,
                  scaleX: zoomTarget.scaleX,
                  scaleY: zoomTarget.scaleY,
                }
                : { opacity: 1, x: 0, y: 0, scaleX: 1, scaleY: 1 }
            }
            exit={{ opacity: 0, transition: { duration: 0.14 } }}
            transition={
              zoomStage === "zoom"
                ? { duration: 0.52, ease: EASE_OUT_EXPO }
                : { duration: 0.16, ease: EASE_OUT_EXPO }
            }
            onAnimationComplete={() => {
              if (zoomStage === "zoom") {
                setZoomStage("done");
              }
            }}
            style={{
              transformOrigin: "0 0",
              willChange: "transform, opacity",
            }}
            className="pointer-events-none fixed inset-0 z-[70] bg-[var(--primary)]"
          />
        )}
      </AnimatePresence>

      <footer
        ref={footerRef}
        data-site-footer
        data-footer-zoom-stage={zoomStage}
        className="w-full bg-[var(--neutral)] text-[var(--white)]"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[60px] px-[20px] pt-[100px] pb-[20px] lg:px-[40px]">
          {/* Top CTA & Links Grid (Frame 183) */}
          <div className="flex w-full flex-col gap-[80px]">
            {/* Headline + Newsletter Signup */}
            <div className="flex w-full flex-col items-center gap-[40px]">
              <div className="flex w-full flex-col items-center gap-[20px] text-center">
                <h2 className="w-full max-w-[1360px] font-sans text-[44px] font-normal leading-none tracking-[-3.5px] text-[var(--white)] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[64px] xl:text-[72px]">
                  Your work. Your terms. Your pay.
                </h2>
                <p className="max-w-[900px] font-mono text-[16px] font-normal leading-none tracking-[-1.2px] text-[var(--white)] text-balance lg:text-[24px] lg:tracking-[-2px]">
                  Monthly insights on AI data rights, infrastructure, and
                  regulation.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex w-full max-w-[468px] flex-col gap-[12px]"
              >
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address for monthly insights
                </label>

                <div className="flex w-full flex-col gap-[12px] lg:flex-row lg:items-stretch">
                  <input
                    id="footer-newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (hasError) setHasError(false);
                    }}
                    placeholder="Enter email"
                    aria-invalid={hasError ? "true" : undefined}
                    aria-describedby={
                      statusMessage ? "footer-newsletter-status" : undefined
                    }
                    className="w-full flex-1 bg-[var(--grey)] p-[20px] font-mono text-[16px] leading-normal tracking-[-1.5px] text-[var(--white)] placeholder:text-[var(--neutral-n100)] lg:min-w-[390px] lg:text-[20px]"
                  />

                  <button
                    type="submit"
                    aria-label="Submit email for monthly insights"
                    className="flex shrink-0 cursor-pointer items-center justify-center bg-[var(--neutral-n500)] p-[20px] font-mono text-[16px] leading-normal tracking-[-1.5px] text-[var(--neutral-n100)] transition-colors hover:text-[var(--primary)] active:scale-[0.98] lg:w-[66px]"
                  >
                    <span className="lg:hidden">Submit</span>
                    <img
                      src="/assets/icon-arrow-yellow.svg"
                      alt=""
                      aria-hidden="true"
                      width={26}
                      height={26}
                      className="hidden size-[26px] lg:block"
                    />
                  </button>
                </div>

                {statusMessage && (
                  <p
                    id="footer-newsletter-status"
                    aria-live="polite"
                    className={`text-center font-mono text-[14px] tracking-[-0.5px] ${hasError
                        ? "text-[var(--foundation-red-r100)]"
                        : "text-[var(--primary)]"
                      }`}
                  >
                    {statusMessage}
                  </p>
                )}
              </form>
            </div>

            {/* 3-Column Navigation Directory (Explore, Socials, Contact Us) */}
            <div className="grid w-full grid-cols-1 gap-[40px] lg:grid-cols-3 lg:px-[120px]">
              {/* Explore */}
              <div className="flex flex-col gap-[20px]">
                <h3 className="font-mono text-[24px] font-bold leading-none tracking-[-2px] text-[var(--white)]">
                  Explore
                </h3>
                <ul className="flex flex-col">
                  {EXPLORE_LINKS.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={(e) => {
                          trackEvent("footer_nav_click", {
                            label: item.label,
                            href: item.href,
                          });
                          if (e.detail > 0) e.currentTarget.blur();
                        }}
                        className="footer-link-tile text-[16px] lg:text-[24px]"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Socials */}
              <div className="flex flex-col gap-[20px]">
                <h3 className="font-mono text-[24px] font-bold leading-none tracking-[-2px] text-[var(--white)]">
                  Socials
                </h3>
                <ul className="flex flex-col">
                  {SOCIAL_LINKS.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          trackEvent("outbound_click", {
                            label: item.label,
                            location: "footer_socials",
                          });
                          if (e.detail > 0) e.currentTarget.blur();
                        }}
                        className="footer-link-tile text-[16px] lg:text-[24px]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact Us */}
              <div className="flex flex-col gap-[20px]">
                <h3 className="font-mono text-[24px] font-bold leading-none tracking-[-2px] text-[var(--white)]">
                  Contact Us
                </h3>
                <ul className="flex flex-col">
                  <li>
                    <a
                      href="https://x.com/passi0nfruitdsg"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        trackEvent("outbound_click", {
                          label: "hello@provena.io",
                          location: "footer_contact",
                        });
                        if (e.detail > 0) e.currentTarget.blur();
                      }}
                      className="footer-link-tile text-[16px] lg:text-[24px]"
                    >
                      hello@provena.io
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Full Wordmark with Yellow-Square Zoom Target + Responsive Height Collapse */}
          <WordmarkCollapse
            shouldAnimateLoop={zoomStage === "done"}
            fallbackAspectRatio={WORDMARK_ASPECT_RATIO}
            className="w-full py-[4px]"
            marker="footer"
          >
            <picture className="block w-full">
              <source
                media="(min-width: 1024px)"
                srcSet="/assets/logo-footer-desktop.svg"
              />
              <img
                ref={logoImgRef}
                src="/assets/logo-footer-mobile.svg"
                alt="Provena"
                className="block h-auto w-full"
              />
            </picture>
          </WordmarkCollapse>

          {/* Legal Bottom Strip */}
          <div className="flex w-full items-center justify-between gap-[16px] font-mono text-[16px] font-normal leading-none tracking-[-2px] text-[var(--neutral-n75)]">
            <p className="shrink-0 whitespace-nowrap">© 2026 Provena</p>
            <div className="flex shrink-0 items-center gap-[12px] whitespace-nowrap">
              <Link
                href="/about#privacy"
                className="transition-colors hover:text-[var(--white)]"
              >
                Privacy
              </Link>
              <Link
                href="/about#terms"
                className="transition-colors hover:text-[var(--white)]"
              >
                Terms &amp; License
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
