"use client";

import { useEarlyAccess } from "./EarlyAccessContext";

interface EarlyAccessButtonProps {
  label?: string;
  className?: string;
  analyticsSource?: string;
}

export function EarlyAccessButton({
  label = "Request Access",
  className = "nav-cta-tile inline-block",
  analyticsSource = "early_access_button",
}: EarlyAccessButtonProps) {
  const { openModal } = useEarlyAccess();

  return (
    <button
      type="button"
      onClick={(e) => {
        if (e.detail > 0) e.currentTarget.blur();
        openModal(analyticsSource);
      }}
      className={className}
    >
      {label}
    </button>
  );
}
