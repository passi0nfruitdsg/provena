"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { WordmarkCollapse } from "./WordmarkCollapse";
import { trackEvent } from "@/lib/analytics";

type AudienceRole = "data-owner" | "ai-team" | "partner";
type ConfirmZoomStage = "idle" | "yellow" | "logo" | "clearing" | "zoom" | "done";

interface ZoomTarget {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN_ACCEL: [number, number, number, number] = [0.4, 0, 1, 1];

// Exact normalized bounds verified against wordmark-crop-desktop.svg (880x81) and wordmark-crop-mobile.svg (333x30)
const MODAL_YELLOW_SQUARE = {
  x: 95.2361 / 880,
  y: 0.627791 / 81,
  w: (185.909 - 95.2361) / 880,
  h: (91.3007 - 0.627791) / 81,
};

interface RoleOption {
  id: AudienceRole;
  label: string;
  hint: string;
  icon: string;
}

const ROLE_OPTIONS: readonly RoleOption[] = [
  {
    id: "data-owner",
    label: "Data Owner/Creator",
    hint: "I have work I want to license.",
    icon: "/assets/modal/icon-provider.svg",
  },
  {
    id: "ai-team",
    label: "AI Team/Data Buyer",
    hint: "I need clean, licensed datasets for your models.",
    icon: "/assets/modal/icon-lab.svg",
  },
  {
    id: "partner",
    label: "Partner/Press",
    hint: "Collaborations, ecosystem inquiries, or media requests.",
    icon: "/assets/modal/icon-partner.svg",
  },
];

interface EarlyAccessFormProps {
  onSuccess?: () => void;
}

export function EarlyAccessForm({ onSuccess }: EarlyAccessFormProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState<AudienceRole>("data-owner");
  const [hoveredRole, setHoveredRole] = useState<AudienceRole>("data-owner");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [bookDemo, setBookDemo] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [submitted, setSubmitted] = useState(false);

  const [confirmZoomStage, setConfirmZoomStage] =
    useState<ConfirmZoomStage>("idle");
  const [hasStartedZoom, setHasStartedZoom] = useState(false);
  const [zoomTarget, setZoomTarget] = useState<ZoomTarget | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  const wordmarkImgRef = useRef<HTMLImageElement>(null);
  const splashOverlayRef = useRef<HTMLDivElement>(null);

  const nameId = useId();
  const emailId = useId();
  const noteId = useId();
  const demoId = useId();
  const nameErrId = useId();
  const emailErrId = useId();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const measureConfirmationZoomTarget = useCallback((): ZoomTarget | null => {
    const overlay = splashOverlayRef.current;
    const vw = overlay
      ? overlay.getBoundingClientRect().width
      : window.innerWidth;
    const vh = overlay
      ? overlay.getBoundingClientRect().height
      : window.innerHeight;
    if (vw <= 0 || vh <= 0) return null;

    const logoEl = wordmarkImgRef.current;
    if (!logoEl) return null;

    const rect = logoEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const targetX = rect.left + MODAL_YELLOW_SQUARE.x * rect.width;
    const targetY = rect.top + MODAL_YELLOW_SQUARE.y * rect.height;
    const targetW = MODAL_YELLOW_SQUARE.w * rect.width;
    const targetH = MODAL_YELLOW_SQUARE.h * rect.height;

    return {
      x: targetX,
      y: targetY,
      scaleX: targetW / vw,
      scaleY: targetH / vh,
    };
  }, []);

  useEffect(() => {
    if (!submitted || hasStartedZoom) return;
    if (prefersReducedMotion) {
      setConfirmZoomStage("done");
      setHasStartedZoom(true);
      return;
    }

    setHasStartedZoom(true);
    setConfirmZoomStage("yellow");
  }, [submitted, hasStartedZoom, prefersReducedMotion]);

  useEffect(() => {
    if (!hasStartedZoom || prefersReducedMotion) return;

    const logoTimer = window.setTimeout(() => {
      setConfirmZoomStage("logo");
    }, 120);

    const clearingTimer = window.setTimeout(() => {
      setConfirmZoomStage("clearing");
    }, 520);

    const zoomTimer = window.setTimeout(() => {
      const target = measureConfirmationZoomTarget();
      if (target) {
        setZoomTarget(target);
        setConfirmZoomStage("zoom");
      } else {
        setConfirmZoomStage("done");
      }
    }, 640);

    return () => {
      window.clearTimeout(logoTimer);
      window.clearTimeout(clearingTimer);
      window.clearTimeout(zoomTimer);
    };
  }, [hasStartedZoom, prefersReducedMotion, measureConfirmationZoomTarget]);

  function validateStep2() {
    const nextErrors: { name?: string; email?: string } = {};
    if (!name.trim()) {
      nextErrors.name = "Please enter your name.";
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    setErrors(nextErrors);
    return nextErrors;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationErrors = validateStep2();
    if (Object.keys(validationErrors).length > 0) {
      trackEvent("early_access_validation_error", {
        role,
        missing_name: Boolean(validationErrors.name),
        invalid_email: Boolean(validationErrors.email),
      });
      return;
    }
    trackEvent("early_access_submitted", {
      role,
      book_demo: bookDemo,
      has_note: Boolean(note.trim()),
    });
    setSubmitted(true);
    onSuccess?.();
  }

  const showOverlay =
    isMounted &&
    submitted &&
    !prefersReducedMotion &&
    confirmZoomStage !== "idle" &&
    confirmZoomStage !== "done";

  return (
    <>
      {showOverlay &&
        createPortal(
          <AnimatePresence>
            <motion.div
              key="modal-confirm-zoom-overlay"
              ref={splashOverlayRef}
              aria-hidden="true"
              data-form-zoom-stage={confirmZoomStage}
              initial={{ opacity: 0 }}
              animate={
                confirmZoomStage === "zoom" && zoomTarget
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
                confirmZoomStage === "zoom"
                  ? { duration: 0.52, ease: EASE_OUT_EXPO }
                  : { duration: 0.18, ease: EASE_OUT_EXPO }
              }
              onAnimationComplete={() => {
                if (confirmZoomStage === "zoom") {
                  setConfirmZoomStage("done");
                }
              }}
              style={{
                transformOrigin: "0 0",
                willChange: "transform, opacity",
              }}
              className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-[var(--primary)]"
            >
              <AnimatePresence>
                {confirmZoomStage === "logo" && (
                  <motion.img
                    src="/assets/logo-intro.svg"
                    alt=""
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{
                      opacity: 0,
                      scale: 0.96,
                      transition: { duration: 0.14, ease: EASE_IN_ACCEL },
                    }}
                    transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                    className="h-auto w-[180px] sm:w-[240px]"
                  />
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>,
          document.body,
        )}

      <AnimatePresence mode="wait">
        {submitted ? (
          /* Step 3: Confirmation Screen (2137:4711) */
          <motion.div
            key="form-confirmation"
            role="status"
            aria-live="polite"
            data-form-step="confirmed"
            data-form-zoom-stage={confirmZoomStage}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
            className="relative flex min-h-[560px] w-full flex-col items-center justify-center overflow-hidden bg-[var(--primary)] px-[20px] pt-[60px] pb-[88px] text-[var(--neutral)] sm:min-h-[687px] sm:px-[40px] sm:pb-[120px]"
          >
            <div className="flex w-full max-w-[800px] flex-col items-center gap-[20px] text-center leading-none">
              <h2 className="w-full font-sans text-[48px] font-normal tracking-[-4px] text-[var(--neutral)] text-balance sm:text-[72px] sm:tracking-[-6px]">
                You&apos;re in!
              </h2>
              <p className="w-full font-mono text-[16px] font-normal leading-[1.2] tracking-[-1.6px] text-[var(--neutral)] text-balance sm:text-[24px] sm:tracking-[-2px]">
                Thanks for helping build a fairer data market. Our team will
                reply within one business day.
              </p>
            </div>

            <WordmarkCollapse
              shouldAnimateLoop={confirmZoomStage === "done"}
              fallbackAspectRatio={81 / 880}
              className="pointer-events-none absolute right-0 bottom-0 left-0 w-full"
              marker="modal"
            >
              <picture className="block w-full">
                <source
                  media="(min-width: 640px)"
                  srcSet="/assets/modal/wordmark-crop-desktop.svg"
                />
                <img
                  ref={wordmarkImgRef}
                  src="/assets/modal/wordmark-crop-mobile.svg"
                  alt="Provena"
                  className="block h-auto w-full"
                />
              </picture>
            </WordmarkCollapse>
          </motion.div>
        ) : step === 1 ? (
          /* Step 1: Role Picker (2137:4710) */
          <motion.div
            key="form-step-1"
            data-form-step="1"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.26, ease: EASE_OUT_EXPO }}
            className="flex w-full flex-col gap-[48px] bg-[var(--white)] px-[20px] py-[48px] text-[var(--neutral)] sm:gap-[64px] sm:px-[40px] sm:py-[60px]"
          >
            <div className="flex w-full flex-col items-center gap-[16px] text-center leading-none sm:gap-[20px]">
              <h2 className="w-full font-sans text-[44px] font-normal tracking-[-3.6px] text-[var(--neutral)] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[72px] lg:tracking-[-6px]">
                What brings you to Provena?
              </h2>
              <p className="w-full font-mono text-[16px] font-normal tracking-[-1.6px] text-[var(--neutral)] text-balance sm:text-[24px] sm:tracking-[-2px]">
                We&apos;ll tailor the conversation to what you need.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Select your role"
              className="flex w-full flex-col gap-0"
            >
              {ROLE_OPTIONS.map((option) => {
                const isHighlighted = hoveredRole === option.id;
                const isSelected = role === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    data-role-option={option.id}
                    onMouseEnter={() => setHoveredRole(option.id)}
                    onFocus={() => setHoveredRole(option.id)}
                    onClick={() => {
                      trackEvent("early_access_role_selected", {
                        role: option.id,
                      });
                      setRole(option.id);
                      setHoveredRole(option.id);
                      setStep(2);
                    }}
                    className={`flex w-full cursor-pointer items-center p-[20px] text-left transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--neutral)] active:bg-[var(--primary)] ${
                      isHighlighted
                        ? "gap-[24px] bg-[var(--grey-2)] sm:gap-[40px]"
                        : "gap-[12px] bg-transparent hover:bg-[var(--grey-2)]"
                    }`}
                  >
                    <span className="flex size-[24px] shrink-0 items-center justify-center">
                      <img
                        src={option.icon}
                        alt=""
                        aria-hidden="true"
                        width={24}
                        height={24}
                        className="block size-[24px]"
                      />
                    </span>

                    <span className="flex min-w-0 flex-1 flex-col gap-[8px] font-mono leading-none sm:gap-[12px]">
                      <span
                        className={`transition-all duration-200 tracking-[-2px] text-[var(--neutral)] ${
                          isHighlighted
                            ? "text-[20px] sm:text-[24px]"
                            : "text-[16px] sm:text-[18px]"
                        }`}
                      >
                        {option.label}
                      </span>

                      {isHighlighted && (
                        <span className="text-[12px] tracking-[-1px] text-[var(--neutral-n75)] sm:text-[18px] sm:tracking-[-2px]">
                          {option.hint}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          /* Step 2: Reach-You Form (2137:4712) */
          <motion.form
            key="form-step-2"
            data-form-step="2"
            onSubmit={handleSubmit}
            noValidate
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.26, ease: EASE_OUT_EXPO }}
            className="flex w-full flex-col gap-[40px] bg-[var(--white)] px-[20px] py-[48px] text-[var(--neutral)] sm:gap-[60px] sm:px-[40px] sm:py-[60px]"
          >
            <div className="flex w-full flex-col items-center gap-[16px] text-center leading-none sm:gap-[20px]">
              <h2 className="w-full font-sans text-[44px] font-normal tracking-[-3.6px] text-[var(--neutral)] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[72px] lg:tracking-[-6px]">
                Tell us where to reach you.
              </h2>
              <p className="w-full font-mono text-[16px] font-normal tracking-[-1.6px] text-[var(--neutral)] text-balance sm:text-[24px] sm:tracking-[-2px]">
                A short note is optional. A real person reads every request.
              </p>
            </div>

            <div className="flex w-full flex-col gap-[20px]">
              {/* Name + Email Row */}
              <div className="grid w-full grid-cols-1 gap-[20px] sm:grid-cols-2">
                <div className="flex flex-col gap-[4px]">
                  <label
                    htmlFor={nameId}
                    className="font-mono text-[18px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] sm:text-[20px]"
                  >
                    Name
                  </label>
                  <input
                    id={nameId}
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name)
                        setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? nameErrId : undefined}
                    placeholder="John Doe"
                    className="form-input-tile w-full p-[20px] font-mono text-[16px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] placeholder:text-[var(--neutral-n75)]"
                  />
                  {errors.name && (
                    <p
                      id={nameErrId}
                      className="font-mono text-[13px] tracking-[-0.5px] text-[var(--foundation-red-r400)]"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-[4px]">
                  <label
                    htmlFor={emailId}
                    className="font-mono text-[18px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] sm:text-[20px]"
                  >
                    Email
                  </label>
                  <input
                    id={emailId}
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email)
                        setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? emailErrId : undefined}
                    placeholder="JohnDoe@gmail.com"
                    className="form-input-tile w-full p-[20px] font-mono text-[16px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] placeholder:text-[var(--neutral-n75)]"
                  />
                  {errors.email && (
                    <p
                      id={emailErrId}
                      className="font-mono text-[13px] tracking-[-0.5px] text-[var(--foundation-red-r400)]"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              {/* Short Note Field */}
              <div className="flex flex-col gap-[4px]">
                <label
                  htmlFor={noteId}
                  className="font-mono text-[18px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] sm:text-[20px]"
                >
                  Note{" "}
                  <span className="text-[var(--neutral-n75)]">(optional)</span>
                </label>
                <textarea
                  id={noteId}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Share context on your content or dataset needs..."
                  className="form-input-tile h-[149px] w-full resize-none p-[20px] font-mono text-[16px] font-normal leading-[1.35] tracking-[-1.5px] text-[var(--neutral)] placeholder:text-[var(--neutral-n75)]"
                />
              </div>

              {/* 15-Minute Demo Opt-in */}
              <label
                htmlFor={demoId}
                className="flex w-full cursor-pointer items-stretch gap-[12px]"
              >
                <input
                  id={demoId}
                  type="checkbox"
                  checked={bookDemo}
                  onChange={(e) => setBookDemo(e.target.checked)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex size-[24px] shrink-0 items-center justify-center transition-colors duration-200 sm:size-[40px] ${
                    bookDemo
                      ? "bg-[var(--neutral)] text-[var(--primary)]"
                      : "bg-[var(--grey-2)] text-transparent"
                  }`}
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    className="size-[16px] sm:size-[20px]"
                  >
                    <path
                      d="M4.5 10.5L8.2 14.2L15.5 6.5"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="square"
                    />
                  </svg>
                </span>
                <span className="flex flex-1 items-center bg-[var(--grey-2)] p-[12px] font-mono text-[14px] font-normal leading-none tracking-[-1.5px] text-[var(--neutral)] sm:text-[16px] sm:tracking-[-2px]">
                  I&apos;d also like to book a 15-minute demo.
                </span>
              </label>
            </div>

            {/* Action Row */}
            <div className="flex w-full flex-col gap-0 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => {
                  trackEvent("early_access_step_back", { role });
                  setStep(1);
                }}
                className="btn-ghost-tile w-full text-center text-[20px] sm:w-auto sm:text-[24px]"
              >
                Back
              </button>

              <button
                type="submit"
                className="nav-cta-tile w-full text-center text-[20px] sm:w-auto sm:text-[24px]"
              >
                Request Access
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </>
  );
}
