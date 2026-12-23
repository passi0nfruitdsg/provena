import type { Metadata } from "next";
import { CaseStudiesShowcase } from "@/components/case-studies/CaseStudiesShowcase";

export const metadata: Metadata = {
  title: "Case Studies — Provena",
  description:
    "Proof should be specific. Explore how Provena connects data owners receiving per-use receipts with AI teams building on verified, legally licensed datasets.",
  alternates: {
    canonical: "/case-studies",
  },
  openGraph: {
    title: "Case Studies — Provena",
    description:
      "Proof should be specific. Explore how Provena connects data owners receiving per-use receipts with AI teams building on verified, legally licensed datasets.",
    url: "/case-studies",
  },
};

export default function CaseStudiesPage() {
  return <CaseStudiesShowcase />;
}
