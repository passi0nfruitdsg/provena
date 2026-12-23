"use client";

import { useEarlyAccess } from "./EarlyAccessContext";

interface EarlyAccessButtonProps {
  label?: string;
  className?: string;
}

export function EarlyAccessButton({
  label = "Request Access",
  className = "nav-cta-tile inline-block",
}: EarlyAccessButtonProps) {
  const { openModal } = useEarlyAccess();

  return (
    <button
      type="button"
      onClick={(e) => {
        if (e.detail > 0) e.currentTarget.blur();
        openModal();
      }}
      className={className}
    >
      {label}
    </button>
  );
}
