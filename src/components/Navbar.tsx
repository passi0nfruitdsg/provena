"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEarlyAccess } from "./EarlyAccessContext";
import { trackEvent } from "@/lib/analytics";

const NAV_LINKS = [
  { href: "/data-owners", label: "Data Owners" },
  { href: "/ai-teams", label: "AI Teams" },
  { href: "/case-studies", label: "Case Studies" },
  { href: "/about", label: "About" },
] as const;

// Exact coordinates of the #EDF060 square inside public/assets/logo-navbar.svg (viewBox 0 0 189 40)
const LOGO_VIEWBOX_W = 189;
const LOGO_VIEWBOX_H = 40;
const YELLOW_SQUARE = {
  x: 20.4541,
  y: 0.13462,
  w: 19.4741,
  h: 19.44348,
};

type IntroStage = "yellow" | "logo" | "clearing" | "zoom" | "done";

interface ZoomTarget {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN_ACCEL: [number, number, number, number] = [0.4, 0, 1, 1];

export function Navbar() {
  const pathname = usePathname();
  const { openModal } = useEarlyAccess();
  const prefersReducedMotion = useReducedMotion();

  const [introStage, setIntroStage] = useState<IntroStage>("yellow");
  const [zoomTarget, setZoomTarget] = useState<ZoomTarget | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pressedHref, setPressedHref] = useState<string | null>(null);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const splashOverlayRef = useRef<HTMLDivElement>(null);
  const desktopLogoRef = useRef<HTMLImageElement>(null);
  const mobileLogoRef = useRef<HTMLImageElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const wasMobileOpen = useRef(false);

  const measureZoomTarget = useCallback((): ZoomTarget | null => {
    const overlay = splashOverlayRef.current;
    const vw = overlay ? overlay.getBoundingClientRect().width : window.innerWidth;
    const vh = overlay ? overlay.getBoundingClientRect().height : window.innerHeight;
    if (vw <= 0 || vh <= 0) return null;

    for (const logoEl of [desktopLogoRef.current, mobileLogoRef.current]) {
      if (!logoEl) continue;
      const rect = logoEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const targetX = rect.left + (YELLOW_SQUARE.x / LOGO_VIEWBOX_W) * rect.width;
        const targetY = rect.top + (YELLOW_SQUARE.y / LOGO_VIEWBOX_H) * rect.height;
        const targetW = (YELLOW_SQUARE.w / LOGO_VIEWBOX_W) * rect.width;
        const targetH = (YELLOW_SQUARE.h / LOGO_VIEWBOX_H) * rect.height;
        return {
          x: targetX,
          y: targetY,
          scaleX: targetW / vw,
          scaleY: targetH / vh,
        };
      }
    }
    return null;
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setIntroStage("done");
      return;
    }

    const logoTimer = window.setTimeout(() => {
      setIntroStage("logo");
    }, 200);

    const clearingTimer = window.setTimeout(() => {
      setIntroStage("clearing");
    }, 740);

    const zoomTimer = window.setTimeout(() => {
      const target = measureZoomTarget();
      if (target) {
        setZoomTarget(target);
        setIntroStage("zoom");
      } else {
        setIntroStage("done");
      }
    }, 880);

    return () => {
      window.clearTimeout(logoTimer);
      window.clearTimeout(clearingTimer);
      window.clearTimeout(zoomTimer);
    };
  }, [prefersReducedMotion, measureZoomTarget]);

  // Clear optimistic pressed/pending states once route settles or pointer releases outside
  useEffect(() => {
    setMobileOpen(false);
    setPendingHref(null);
    setPressedHref(null);
  }, [pathname]);

  useEffect(() => {
    if (!pressedHref) return;
    const clearPressed = () => setPressedHref(null);
    window.addEventListener("pointerup", clearPressed);
    window.addEventListener("pointercancel", clearPressed);
    return () => {
      window.removeEventListener("pointerup", clearPressed);
      window.removeEventListener("pointercancel", clearPressed);
    };
  }, [pressedHref]);

  useEffect(() => {
    if (mobileOpen) {
      wasMobileOpen.current = true;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      closeButtonRef.current?.focus();

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setMobileOpen(false);
          return;
        }
        if (e.key === "Tab" && drawerRef.current) {
          const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          );
          if (focusable.length === 0) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener("keydown", handleKeyDown);
      };
    }

    if (wasMobileOpen.current) {
      wasMobileOpen.current = false;
      menuTriggerRef.current?.focus();
    }
  }, [mobileOpen]);

  function isLinkActive(href: string) {
    if (href === "/case-studies") {
      return pathname === "/case-studies" || pathname.startsWith("/case-studies/");
    }
    return pathname === href;
  }

  return (
    <>
      {/* Stages 1 -> 2 -> Speed-Zoom into the Provena logo's #EDF060 yellow square */}
      {introStage !== "done" && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
        >
          <motion.div
            ref={splashOverlayRef}
            initial={{ x: 0, y: 0, scaleX: 1, scaleY: 1 }}
            animate={
              introStage === "zoom" && zoomTarget
                ? {
                    x: zoomTarget.x,
                    y: zoomTarget.y,
                    scaleX: zoomTarget.scaleX,
                    scaleY: zoomTarget.scaleY,
                  }
                : { x: 0, y: 0, scaleX: 1, scaleY: 1 }
            }
            transition={{
              duration: introStage === "zoom" ? 0.52 : 0,
              ease: EASE_OUT_EXPO,
            }}
            onAnimationComplete={() => {
              if (introStage === "zoom") {
                setIntroStage("done");
              }
            }}
            style={{ transformOrigin: "0 0", willChange: "transform" }}
            className="h-dvh w-screen bg-[var(--primary)]"
          />

          <AnimatePresence>
            {introStage === "logo" && (
              <motion.div
                key="provena-intro-logo"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  transition: { duration: 0.28, ease: EASE_OUT_EXPO },
                }}
                exit={{
                  opacity: 0,
                  scale: 0.9,
                  transition: { duration: 0.14, ease: EASE_IN_ACCEL },
                }}
                className="fixed inset-0 flex items-center justify-center"
              >
                <img
                  src="/assets/logo-intro.svg"
                  alt=""
                  width={189}
                  height={40}
                  className="block h-[40px] w-[189px]"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Stage 3: Settled Navbar (Desktop 2102:5641 + Mobile Collapsed 2103:5665) */}
      <header className="sticky top-0 z-40 w-full bg-[var(--white)]">
        {/* Desktop Navbar (2102:5641) */}
        <div className="mx-auto hidden h-[100px] w-full max-w-[1440px] items-center justify-between px-[40px] py-[20px] lg:flex">
          <Link
            href="/"
            aria-label="Provena home"
            className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <img
              ref={desktopLogoRef}
              src="/assets/logo-navbar.svg"
              alt="Provena"
              width={189}
              height={40}
              className="block h-[40px] w-[189px] shrink-0"
            />
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-0">
            <ul className="flex items-center gap-0">
              {NAV_LINKS.map((item) => {
                const pressed = pressedHref === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onPointerDown={() => setPressedHref(item.href)}
                      onPointerUp={() => setPressedHref(null)}
                      onPointerLeave={() => {
                        if (pressed) setPressedHref(null);
                      }}
                      onClick={(e) => {
                        setPressedHref(null);
                        setPendingHref(item.href);
                        trackEvent("nav_link_click", {
                          label: item.label,
                          href: item.href,
                          viewport: "desktop",
                        });
                        if (e.detail > 0) e.currentTarget.blur();
                      }}
                      data-active={
                        pathname !== "/" && isLinkActive(item.href)
                          ? "true"
                          : undefined
                      }
                      data-pressed={pressed ? "true" : undefined}
                      aria-current={isLinkActive(item.href) ? "page" : undefined}
                      className="nav-link-tile block whitespace-nowrap"
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={(e) => {
                if (e.detail > 0) e.currentTarget.blur();
                openModal("navbar_desktop");
              }}
              className="nav-cta-tile whitespace-nowrap"
            >
              Request Access
            </button>
          </nav>
        </div>

        {/* Mobile Collapsed Navbar (2103:5665) */}
        <div className="flex w-full items-center justify-between p-[20px] lg:hidden">
          <Link
            href="/"
            aria-label="Provena home"
            className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <img
              ref={mobileLogoRef}
              src="/assets/logo-navbar.svg"
              alt="Provena"
              width={189}
              height={40}
              className="block h-[32.11px] w-[151.47px] shrink-0"
            />
          </Link>

          <button
            ref={menuTriggerRef}
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="-mr-[2px] flex size-[44px] cursor-pointer items-center justify-center"
          >
            <img
              src="/assets/icon-menu.svg"
              alt=""
              aria-hidden="true"
              width={40}
              height={40}
              className="block size-[40px]"
            />
          </button>
        </div>
      </header>

      {/* Mobile Extended Full-Viewport Drawer (2103:5695) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="fixed inset-0 z-50 flex h-dvh w-full flex-col justify-between overflow-y-auto bg-[var(--white)] p-[20px] lg:hidden"
          >
            <div className="flex w-full items-center justify-between">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                aria-label="Provena home"
                className="shrink-0"
              >
                <img
                  src="/assets/logo-navbar.svg"
                  alt="Provena"
                  width={189}
                  height={40}
                  className="block h-[32.11px] w-[151.47px] shrink-0"
                />
              </Link>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="-mr-[2px] flex size-[44px] cursor-pointer items-center justify-center"
              >
                <img
                  src="/assets/icon-close.svg"
                  alt=""
                  aria-hidden="true"
                  width={40}
                  height={40}
                  className="block size-[40px]"
                />
              </button>
            </div>

            <motion.nav
              aria-label="Mobile navigation links"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              className="mt-auto w-full pt-8"
            >
              <ul className="flex w-full flex-col gap-0">
                {NAV_LINKS.map((item) => {
                  const pressed = pressedHref === item.href;
                  return (
                    <li key={item.href} className="w-full">
                      <Link
                        href={item.href}
                        onPointerDown={() => setPressedHref(item.href)}
                        onPointerUp={() => setPressedHref(null)}
                        onClick={(e) => {
                          setPressedHref(null);
                          setPendingHref(item.href);
                          setMobileOpen(false);
                          trackEvent("nav_link_click", {
                            label: item.label,
                            href: item.href,
                            viewport: "mobile",
                          });
                          if (e.detail > 0) e.currentTarget.blur();
                        }}
                        data-active={
                          pathname !== "/" && isLinkActive(item.href)
                            ? "true"
                            : undefined
                        }
                        data-pressed={pressed ? "true" : undefined}
                        aria-current={isLinkActive(item.href) ? "page" : undefined}
                        className="nav-link-tile block w-full text-left"
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openModal("navbar_mobile");
                }}
                className="nav-cta-tile block w-full text-left"
              >
                Request Access
              </button>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
