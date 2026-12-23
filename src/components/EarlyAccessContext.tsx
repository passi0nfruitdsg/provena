"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { trackEvent } from "@/lib/analytics";

interface EarlyAccessContextValue {
  isOpen: boolean;
  openModal: (source?: unknown) => void;
  closeModal: () => void;
  setOpen: (open: boolean) => void;
}

const EarlyAccessContext = createContext<EarlyAccessContextValue | null>(null);

export function EarlyAccessProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openModal = useCallback((source?: unknown) => {
    const resolvedSource = typeof source === "string" ? source : "cta";
    const path =
      typeof window !== "undefined" ? window.location.pathname : "/";
    trackEvent("early_access_modal_opened", {
      source: resolvedSource,
      path,
    });
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => setIsOpen(false), []);

  return (
    <EarlyAccessContext.Provider
      value={{ isOpen, openModal, closeModal, setOpen: setIsOpen }}
    >
      {children}
    </EarlyAccessContext.Provider>
  );
}

export function useEarlyAccess() {
  const ctx = useContext(EarlyAccessContext);
  if (!ctx) {
    throw new Error("useEarlyAccess must be used within EarlyAccessProvider");
  }
  return ctx;
}
