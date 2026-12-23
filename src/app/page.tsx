import { ComparisonSection } from "@/components/ComparisonSection";
import { ControlWorkSection } from "@/components/ControlWorkSection";
import { FairExchangeSection } from "@/components/FairExchangeSection";
import { FaqSection } from "@/components/FaqSection";
import { FinalCtaSection } from "@/components/FinalCtaSection";
import { HeroSection } from "@/components/HeroSection";
import { ValueStorySection } from "@/components/ValueStorySection";

export default function HomePage() {
  return (
    <div className="flex w-full flex-col">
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
