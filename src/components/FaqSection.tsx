"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "copyright",
    question: "Do I keep copyright if I list my content?",
    answer:
      "Yes. Listing does not transfer your copyright. You grant specific access under conditions you set, and can remove files at any time.",
  },
  {
    id: "security",
    question: "How secure is my content?",
    answer:
      "Files are encrypted at rest and in transit. Access is logged per request with buyer identity and timestamp, so you can see every team that accessed your work and when.",
  },
  {
    id: "payouts",
    question: "How do payouts work?",
    answer:
      "Provena calculates your earnings from verified usage receipts each month and sends payment directly to the bank account you register. USD, EUR, and NGN are supported at launch.",
  },
  {
    id: "cost",
    question: "What does it cost to list?",
    answer:
      "Free to upload and list. Provena takes a 10% platform fee only when you earn — deducted before payout, so you never pay if no one accesses your work.",
  },
  {
    id: "buyer-control",
    question: "Can I control which AI companies access my work?",
    answer:
      "Yes. You can block specific buyers, require manual approval for each access request, or limit licensing to specific training or evaluation use types.",
  },
  {
    id: "removal",
    question: "What happens to my files if I leave?",
    answer:
      "You can remove any file at any time. Within 24 hours it is pulled from all buyer access with no long-term lock-in or residual commitments.",
  },
  {
    id: "billing",
    question: "How does AI team billing work?",
    answer:
      "Pay-As-You-Go teams are billed per verified access event, while Growth tier teams are billed monthly. Consolidated invoices with itemised usage receipts are included across tiers.",
  },
];

export function FaqSection() {
  const prefersReducedMotion = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-label="Frequently asked questions"
      data-section="faq"
      className="w-full bg-[var(--white)]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start gap-[40px] px-[24px] py-[80px] sm:px-[40px] lg:flex-row lg:gap-[40px] lg:py-[100px]">
        {/* Left Title & Assurance Column */}
        <div className="flex w-full flex-col items-center gap-[20px] text-center text-[var(--neutral)] lg:sticky lg:top-[120px] lg:flex-1 lg:items-start lg:text-left">
          <h2 className="w-full font-sans text-[44px] font-normal leading-none tracking-[-3.6px] text-[var(--neutral)] text-balance sm:text-[48px] sm:tracking-[-4px] lg:text-[72px] lg:tracking-[-6px]">
            Clear answers, before you commit.
          </h2>
          <p className="w-full font-mono text-[18px] font-normal leading-none tracking-[-2px] text-[var(--neutral)] text-balance lg:text-[20px]">
            No platform lock-in. No ownership transfer. No fee until you earn.
          </p>
        </div>

        {/* Right Interactive Q&A Stack */}
        <div className="flex w-full flex-col items-start gap-[24px] lg:flex-1 lg:gap-[40px]">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-trigger-${item.id}`;

            return (
              <motion.div
                key={item.id}
                initial={false}
                animate={{
                  backgroundColor: isOpen
                    ? "var(--white)"
                    : "rgba(253, 253, 248, 0)",
                  paddingLeft: isOpen ? 20 : 0,
                  paddingRight: isOpen ? 20 : 0,
                  boxShadow: isOpen
                    ? "-12px 12px 0px 0px #171219, 12px 12px 0px 0px #171219"
                    : "0px 0px 0px 0px rgba(23, 18, 25, 0), 0px 0px 0px 0px rgba(23, 18, 25, 0)",
                }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.34,
                  ease: EASE_OUT_EXPO,
                }}
                className="flex w-full flex-col justify-center py-[20px]"
                data-faq-item={item.id}
                data-faq-open={isOpen ? "true" : "false"}
              >
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                  className="group flex w-full cursor-pointer items-center justify-between gap-[10px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--neutral)]"
                >
                  <span
                    className={`flex-1 font-sans text-[22px] font-medium leading-none tracking-[-1.5px] text-balance transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:text-[24px] ${
                      isOpen
                        ? "text-[var(--neutral-n75)]"
                        : "text-[var(--neutral)] group-hover:text-[var(--neutral-n300)]"
                    }`}
                  >
                    {item.question}
                  </span>

                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.32,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="relative flex size-[24px] shrink-0 items-center justify-center"
                    aria-hidden="true"
                  >
                    <img
                      src="/assets/faq/chevron-default.svg"
                      alt=""
                      className="size-[24px] select-none"
                      draggable={false}
                    />
                  </motion.span>
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen
                      ? "mt-[20px] grid-rows-[1fr] opacity-100"
                      : "mt-0 grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="font-mono text-[16px] font-normal leading-[1.35] tracking-[-1.5px] text-[var(--neutral)] text-balance">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
