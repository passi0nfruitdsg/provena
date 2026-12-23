import type { Metadata } from "next";
import { FinalCtaSection } from "@/components/FinalCtaSection";
import { AiTeamsCollectionsSection } from "@/components/ai-teams/AiTeamsCollectionsSection";
import { AiTeamsHeroSection } from "@/components/ai-teams/AiTeamsHeroSection";
import { AiTeamsPricingSection } from "@/components/ai-teams/AiTeamsPricingSection";
import { AiTeamsValueStorySection } from "@/components/ai-teams/AiTeamsValueStorySection";

export const metadata: Metadata = {
  title: "For AI Teams — Provena",
  description:
    "Build AI on clean, legally licensed data. Verified, domain-specific datasets with explicit owner permission, one standard license, and exportable audit receipts.",
  alternates: {
    canonical: "/ai-teams",
  },
  openGraph: {
    title: "For AI Teams — Provena",
    description:
      "Build AI on clean, legally licensed data. Verified, domain-specific datasets with explicit owner permission, one standard license, and exportable audit receipts.",
    url: "/ai-teams",
  },
};

export default function AiTeamsPage() {
  return (
    <div className="flex w-full flex-col">
      <AiTeamsHeroSection />
      <AiTeamsValueStorySection />
      <AiTeamsCollectionsSection />
      <AiTeamsPricingSection />
      <FinalCtaSection />
    </div>
  );
}
