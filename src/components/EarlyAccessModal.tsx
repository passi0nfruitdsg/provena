"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useEarlyAccess } from "./EarlyAccessContext";
import { EarlyAccessForm } from "./EarlyAccessForm";

export function EarlyAccessModal() {
  const { isOpen, setOpen } = useEarlyAccess();
  const [formSessionKey, setFormSessionKey] = useState(0);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      // Reset multi-step wizard cleanly after dialog closes
      window.setTimeout(() => {
        setFormSessionKey((k) => k + 1);
      }, 220);
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[rgba(23,18,25,0.68)] backdrop-blur-[2px]" />
        <Dialog.Content
          data-early-access-modal
          className="fixed top-1/2 left-1/2 z-50 max-h-[92dvh] w-[min(92vw,333px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto bg-[var(--white)] focus:outline-none sm:w-[min(92vw,880px)]"
        >
          <Dialog.Title className="sr-only">
            Request early access to Provena
          </Dialog.Title>
          <Dialog.Description className="sr-only">
            Tell us what brings you to Provena and where we can reach you.
          </Dialog.Description>

          <Dialog.Close
            aria-label="Close early access dialog"
            className="btn-ghost-tile absolute top-[12px] right-[12px] z-20 flex size-[44px] items-center justify-center !p-0"
          >
            <img
              src="/assets/icon-close.svg"
              alt=""
              aria-hidden="true"
              width={24}
              height={24}
              className="block size-[24px]"
            />
          </Dialog.Close>

          <EarlyAccessForm key={formSessionKey} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
