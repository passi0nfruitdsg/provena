import type { Metadata } from "next";
import { CaseStudiesShowcase } from "@/components/case-studies/CaseStudiesShowcase";

export const metadata: Metadata = {
  title: "Case Studies — Provena",
  description:
    "Proof should be specific. Explore how Provena connects data owners receiving per-use receipts with AI teams building on verified, legally licensed datasets.",
};

export default function CaseStudiesPage() {
  return <CaseStudiesShowcase />;
}
