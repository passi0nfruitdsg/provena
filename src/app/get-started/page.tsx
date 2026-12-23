import type { Metadata } from "next";
import { EarlyAccessForm } from "@/components/EarlyAccessForm";

export const metadata: Metadata = {
  title: "Get Started — Provena",
  description:
    "Join Provena early access to protect and monetize your content or license verified datasets for your AI team.",
  alternates: {
    canonical: "/get-started",
  },
  openGraph: {
    title: "Get Started — Provena",
    description:
      "Join Provena early access to protect and monetize your content or license verified datasets for your AI team.",
    url: "/get-started",
  },
};

export default function GetStartedPage() {
  return (
    <section className="mx-auto max-w-xl space-y-6">
      <div className="space-y-2">
        <h1 className="font-mono text-4xl leading-[1.1] tracking-[-2px] text-[var(--neutral)]">
          Join early access.
        </h1>
        <p className="text-base leading-relaxed text-[var(--neutral-n200)]">
          Protect your content and earn from it — or access clean, licensed data
          for your AI.
        </p>
      </div>
      <div className="border-2 border-[var(--neutral)] bg-[var(--white)] p-6 shadow-[-12px_12px_0px_0px_var(--neutral)] sm:p-8">
        <EarlyAccessForm />
      </div>
    </section>
  );
}
