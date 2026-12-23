import type { Metadata } from "next";
import { ComparisonSection } from "@/components/ComparisonSection";
import { ControlWorkSection } from "@/components/ControlWorkSection";
import { FairExchangeSection } from "@/components/FairExchangeSection";
import { FaqSection } from "@/components/FaqSection";
import { FinalCtaSection } from "@/components/FinalCtaSection";
import { HeroSection } from "@/components/HeroSection";
import { JsonLd } from "@/components/JsonLd";
import { ValueStorySection } from "@/components/ValueStorySection";
import { FAQ_ITEMS } from "@/data/faq";

export const metadata: Metadata = {
  title: "Provena — Fair AI Data Licensing & Usage Receipts",
  description:
    "Provena lets creators and businesses license their content to AI teams — with a clear record of every access and automatic monthly payouts to your bank account.",
  alternates: {
    canonical: "/",
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function HomePage() {
  return (
    <div className="flex w-full flex-col">
      <JsonLd data={faqJsonLd} />
      <HeroSection />
      <ValueStorySection />
      <ComparisonSection />
      <FairExchangeSection />
      <ControlWorkSection />
      <FaqSection />
      <FinalCtaSection />
    </div>
  );
}
