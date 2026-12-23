import type { Metadata } from "next";
import { AboutHeroSection } from "@/components/about/AboutHeroSection";
import { AboutStandardsSection } from "@/components/about/AboutStandardsSection";
import { AboutPromisesSection } from "@/components/about/AboutPromisesSection";
import { AboutPayoutsSection } from "@/components/about/AboutPayoutsSection";
import { AboutCtaSection } from "@/components/about/AboutCtaSection";

export const metadata: Metadata = {
  title: "About — Provena",
  description:
    "AI should reward the people who make it possible. Provena starts by asking permission, showing plain proof, and delivering fair monthly bank payouts.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About — Provena",
    description:
      "AI should reward the people who make it possible. Provena starts by asking permission, showing plain proof, and delivering fair monthly bank payouts.",
    url: "/about",
  },
};

export default function AboutPage() {
  return (
    <div className="flex w-full flex-col">
      <AboutHeroSection />
      <AboutStandardsSection />
      <AboutPromisesSection />
      <AboutPayoutsSection />
      <AboutCtaSection />
    </div>
  );
}
