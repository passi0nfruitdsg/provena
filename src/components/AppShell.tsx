"use client";

import { MotionConfig } from "motion/react";
import { EarlyAccessProvider } from "./EarlyAccessContext";
import { EarlyAccessModal } from "./EarlyAccessModal";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { RouteTransition } from "./RouteTransition";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <EarlyAccessProvider>
        <Navbar />
        <main className="mx-auto w-full max-w-[1440px] px-[20px] py-[60px] lg:px-[40px] lg:py-[100px]">
          <RouteTransition>{children}</RouteTransition>
        </main>
        <Footer />
        <EarlyAccessModal />
      </EarlyAccessProvider>
    </MotionConfig>
  );
}
