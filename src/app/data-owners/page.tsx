import type { Metadata } from "next";
import { FinalCtaSection } from "@/components/FinalCtaSection";
import { DataOwnersContentTypesSection } from "@/components/data-owners/DataOwnersContentTypesSection";
import { DataOwnersFeeZoomSection } from "@/components/data-owners/DataOwnersFeeZoomSection";
import { DataOwnersHeroSection } from "@/components/data-owners/DataOwnersHeroSection";
import { DataOwnersRequestsZoomSection } from "@/components/data-owners/DataOwnersRequestsZoomSection";

export const metadata: Metadata = {
  title: "For Data Owners — Provena",
  description:
    "License your articles, audio, video, images, and research on your own terms. Track every access in plain language and keep 90% via automatic monthly payouts.",
  alternates: {
    canonical: "/data-owners",
  },
  openGraph: {
    title: "For Data Owners — Provena",
    description:
      "License your articles, audio, video, images, and research on your own terms. Track every access in plain language and keep 90% via automatic monthly payouts.",
    url: "/data-owners",
  },
};

export default function DataOwnersPage() {
  return (
    <div className="flex w-full flex-col">
      <DataOwnersHeroSection />
      <DataOwnersContentTypesSection />
      <DataOwnersRequestsZoomSection />
      <DataOwnersFeeZoomSection />
      <FinalCtaSection />
    </div>
  );
}
