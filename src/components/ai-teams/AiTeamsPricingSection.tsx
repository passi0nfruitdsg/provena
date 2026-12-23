"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEarlyAccess } from "@/components/EarlyAccessContext";
import { trackEvent } from "@/lib/analytics";

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface PricingTierSpec {
  id: "pay-as-you-go" | "growth" | "custom";
  title: string;
  description: string;
  features: readonly string[];
  ctaLabel: string;
  layoutOrder: "features-top" | "title-top";
}

// Figma 2212:512 (Default 2203:2815 / 2212:428, Non-growth hover 2264:11626, Growth hover 2264:11847)
const PRICING_TIERS: readonly PricingTierSpec[] = [
  {
    id: "pay-as-you-go",
    title: "Pay as you go",
    description: "For evaluation and small training runs.",
    features: [
      "Any catalog dataset",
      "Itemised receipts",
      "No monthly commitment",
    ],
    ctaLabel: "Request access",
    layoutOrder: "features-top",
  },
  {
    id: "growth",
    title: "Growth",
    description: "For evaluation and small training runs.",
    features: ["Monthly credits", "API access", "Consolidated receipts"],
    ctaLabel: "Request access",
    layoutOrder: "title-top",
  },
  {
    id: "custom",
    title: "Custom",
    description: "For specific enterprise requirements.",
    features: [
      "Dedicated datasets",
      "Custom licensing",
      "Service-level agreement",
    ],
    ctaLabel: "Book a demo",
    layoutOrder: "features-top",
  },
];

interface PricingCardProps {
  tier: PricingTierSpec;
  tierIndex: number;
  sectionInView: boolean;
  isActive: boolean;
  isDimmed: boolean;
  prefersReducedMotion: boolean;
  onToggleActive: () => void;
  onHoverChange: (hovered: boolean) => void;
  onAction: () => void;
}

function PricingCard({
  tier,
  tierIndex,
  sectionInView,
  isActive,
  isDimmed,
  prefersReducedMotion,
  onToggleActive,
  onHoverChange,
  onAction,
}: PricingCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const cardInView = useInView(cardRef, { once: true, amount: 0.18 });
  const visible = prefersReducedMotion || sectionInView || cardInView;

  const isGrowth = tier.id === "growth";
  const cardBaseDelay = prefersReducedMotion ? 0 : tierIndex * 0.22;

  const featuresBlock = (
    <div
      data-pricing-features={tier.id}
      className="flex w-full flex-col gap-[12px]"
    >
      {tier.features.map((feat, featIdx) => (
        <motion.div
          key={feat}
          data-pricing-feature-row={featIdx}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={
            visible
              ? { opacity: 1, y: 0 }
              : prefersReducedMotion
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 18 }
          }
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.44,
            delay: prefersReducedMotion
              ? 0
              : cardBaseDelay + 0.1 + featIdx * 0.12,
            ease: EASE_OUT_EXPO,
          }}
          className="flex w-full items-stretch gap-[12px]"
        >
          <div className="flex size-[40px] shrink-0 items-center justify-center bg-[var(--grey-2)] p-[8px]">
            <img
              src={
                !isGrowth && isActive
                  ? "/assets/ai-teams-pricing/icon-check-growth.svg"
                  : "/assets/ai-teams-pricing/icon-check.svg"
              }
              alt=""
              aria-hidden="true"
              width={24}
              height={24}
              className="block size-[24px]"
            />
          </div>
          <div className="flex min-w-0 flex-1 items-center bg-[var(--grey-2)] p-[12px]">
            <p className="font-mono text-[16px] font-normal leading-none tracking-[-2px] text-[var(--neutral)]">
              {feat}
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );

  const headingBlock = (
    <div className="flex w-full flex-col gap-[20px] leading-none text-[var(--neutral)] text-balance">
      <button
        type="button"
        aria-pressed={isActive}
        onClick={(e) => {
          e.stopPropagation();
          if (e.detail > 0) e.currentTarget.blur();
          onToggleActive();
        }}
        className="w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--neutral)]"
      >
        <h3 className="font-sans text-[40px] font-medium leading-none tracking-[-3.2px] sm:text-[48px] sm:tracking-[-4px]">
          {tier.title}
        </h3>
      </button>
      <p className="font-mono text-[20px] font-normal leading-none tracking-[-1.6px] sm:text-[24px] sm:tracking-[-2px]">
        {tier.description}
      </p>
    </div>
  );

  const ctaButtonBlock = isGrowth ? (
    <button
      type="button"
      data-pricing-cta={tier.id}
      onClick={(e) => {
        e.stopPropagation();
        if (e.detail > 0) e.currentTarget.blur();
        onAction();
      }}
      className="relative w-full cursor-pointer overflow-hidden bg-[var(--neutral)] p-[20px] text-center font-mono text-[20px] font-normal leading-none tracking-[-2px] transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--primary)]"
    >
      {/* Cup-fill rising yellow fill inside Growth button (2264:11514) */}
      <motion.span
        aria-hidden="true"
        data-pricing-button-fill={tier.id}
        initial={false}
        animate={{ scaleY: isActive ? 1 : 0 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.42,
          ease: EASE_OUT_EXPO,
        }}
        style={{ transformOrigin: "bottom center", willChange: "transform" }}
        className="pointer-events-none absolute inset-0 bg-[var(--primary)]"
      />
      <span
        className={`relative z-10 transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
          isActive ? "text-[var(--neutral)]" : "text-[var(--white)]"
        }`}
      >
        {tier.ctaLabel}
      </span>
    </button>
  ) : (
    <button
      type="button"
      data-pricing-cta={tier.id}
      onClick={(e) => {
        e.stopPropagation();
        if (e.detail > 0) e.currentTarget.blur();
        onAction();
      }}
      className={`nav-cta-tile w-auto !text-[20px] leading-none transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
        isActive ? "!text-[var(--primary)]" : "!text-[var(--white)]"
      }`}
    >
      {tier.ctaLabel}
    </button>
  );

  return (
    <motion.div
      ref={cardRef}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
      animate={
        visible
          ? {
              opacity: isDimmed ? 0.42 : 1,
              y: 0,
            }
          : prefersReducedMotion
            ? { opacity: isDimmed ? 0.42 : 1, y: 0 }
            : { opacity: 0, y: 28 }
      }
      transition={{
        y: {
          duration: prefersReducedMotion ? 0.01 : 0.56,
          delay: cardBaseDelay,
          ease: EASE_OUT_EXPO,
        },
        opacity: {
          duration: prefersReducedMotion ? 0.01 : 0.34,
          delay: isDimmed || isActive ? 0 : cardBaseDelay,
          ease: EASE_OUT_EXPO,
        },
      }}
      className={`relative w-full ${isActive ? "z-20" : "z-10"}`}
    >
      {isGrowth && (
        <>
          {/* Flush top-to-bottom 3-sided #171219 U-frame matching Figma 2203:2815 / 2212:428 */}
          <div
            aria-hidden="true"
            data-growth-outline-default=""
            className="pointer-events-none absolute -inset-x-[12px] top-0 -bottom-[12px] -z-20 bg-[var(--neutral)]"
          />
          {/* Rising cup-fill yellow U-outline over the black frame on hover/click (2264:11514 / 2264:11847) */}
          <motion.div
            aria-hidden="true"
            data-growth-outline-fill=""
            initial={false}
            animate={{ scaleY: isActive ? 1 : 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.48,
              ease: EASE_OUT_EXPO,
            }}
            style={{ transformOrigin: "bottom center", willChange: "transform" }}
            className="pointer-events-none absolute -inset-x-[12px] top-0 -bottom-[12px] -z-10 bg-[var(--primary)]"
          />
        </>
      )}

      <article
        data-pricing-card={tier.id}
        data-active={isActive ? "true" : "false"}
        data-dimmed={isDimmed ? "true" : "false"}
        onClick={onToggleActive}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") onHoverChange(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") onHoverChange(false);
        }}
        className="relative flex w-full cursor-pointer flex-col items-start justify-center gap-[40px] overflow-hidden bg-[var(--white)] p-[20px]"
      >
        {/* Cup-fill rising yellow card fill for non-growth tiers (2212:162 / 2264:11626) */}
        {!isGrowth && (
          <motion.div
            aria-hidden="true"
            data-pricing-card-fill={tier.id}
            initial={false}
            animate={{ scaleY: isActive ? 1 : 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.48,
              ease: EASE_OUT_EXPO,
            }}
            style={{ transformOrigin: "bottom center", willChange: "transform" }}
            className="pointer-events-none absolute inset-0 z-0 bg-[var(--primary)]"
          />
        )}

        <div className="relative z-10 flex w-full flex-col items-start justify-center gap-[40px]">
          {tier.layoutOrder === "title-top" ? (
            <>
              {headingBlock}
              {featuresBlock}
              {ctaButtonBlock}
            </>
          ) : (
            <>
              {featuresBlock}
              {headingBlock}
              {ctaButtonBlock}
            </>
          )}
        </div>
      </article>
    </motion.div>
  );
}

export function AiTeamsPricingSection() {
  const { openModal } = useEarlyAccess();
  const osReducedMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);

  // Default state shows all 3 cards cleanly without yellow fill or dimming (2203:2815 / 2212:428)
  const [clickedId, setClickedId] = useState<PricingTierSpec["id"] | null>(
    null,
  );
  const [hoveredId, setHoveredId] = useState<PricingTierSpec["id"] | null>(
    null,
  );

  const sectionRef = useRef<HTMLElement>(null);
  const sectionInView = useInView(sectionRef, { once: true, amount: 0.16 });

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const prefersReducedMotion = hasMounted && Boolean(osReducedMotion);
  const activeTierId = hoveredId ?? clickedId;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="ai-pricing-heading"
      data-ai-pricing-section
      onClick={() => setClickedId(null)}
      className="relative mt-[60px] w-full bg-[var(--white)] lg:mt-[100px]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[48px] px-[20px] py-[40px] lg:gap-[80px] lg:px-[40px] lg:py-[100px]">
        {/* Section Heading (2203:2816 / 2212:429) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={
            prefersReducedMotion || sectionInView
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 20 }
          }
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.5,
            ease: EASE_OUT_EXPO,
          }}
          className="flex w-full flex-col items-center gap-[20px] text-center text-[var(--neutral)] lg:px-[80px]"
        >
          <h2
            id="ai-pricing-heading"
            className="w-full font-sans text-[44px] font-normal leading-none tracking-[-3.5px] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[72px] lg:tracking-[-6px]"
          >
            Pay per use. Scale on demand.
          </h2>
          <p className="w-full max-w-[1200px] font-mono text-[16px] font-normal leading-[1.2] tracking-[-1px] text-balance sm:text-[20px] lg:leading-none lg:tracking-[-2px]">
            Web-scraped data creates problems that compound over time — recycled
            outputs, missing regional expertise, and growing legal exposure.
          </p>
        </motion.div>

        {/* 3 Progressive Tier Cards (Pay as you go / Growth / Custom) */}
        <div
          className="grid w-full grid-cols-1 items-center gap-[40px] px-[12px] lg:grid-cols-3 lg:gap-[40px] lg:px-0"
          onClick={(e) => e.stopPropagation()}
        >
          {PRICING_TIERS.map((tier, idx) => (
            <PricingCard
              key={tier.id}
              tier={tier}
              tierIndex={idx}
              sectionInView={sectionInView}
              isActive={activeTierId === tier.id}
              isDimmed={activeTierId !== null && activeTierId !== tier.id}
              prefersReducedMotion={prefersReducedMotion}
              onToggleActive={() =>
                setClickedId((prev) => (prev === tier.id ? null : tier.id))
              }
              onHoverChange={(hovered) =>
                setHoveredId(hovered ? tier.id : null)
              }
              onAction={() => {
                trackEvent("pricing_tier_cta_click", {
                  tier: tier.id,
                  label: tier.ctaLabel,
                });
                openModal(`pricing_${tier.id}`);
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
