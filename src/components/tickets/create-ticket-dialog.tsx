"use client";

import { useCallback, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

import { TicketForm } from "@/components/tickets/ticket-form";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import type { TicketPriority } from "@/lib/database.types";
import { cn } from "@/lib/utils";

export function CreateTicketDialog({
  defaultOpen = false,
  defaultPriority = "medium",
  defaultReceivedOn,
  triggerLabel = "New ticket",
  triggerVariant = "primary",
  triggerSize = "md",
  triggerClassName,
  triggerAriaLabel,
  triggerChildren,
  showIcon = true,
  closeHref = "/tickets",
}: {
  defaultOpen?: boolean;
  defaultPriority?: TicketPriority;
  defaultReceivedOn?: string;
  triggerLabel?: string;
  triggerVariant?: ButtonVariant;
  triggerSize?: ButtonSize;
  triggerClassName?: string;
  triggerAriaLabel?: string;
  triggerChildren?: ReactNode;
  showIcon?: boolean;
  closeHref?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const router = useRouter();

  const handleOpenChange = useCallback(
    (next: boolean) => {
      setOpen(next);
      if (!next) {
        // If the dialog was opened from a ?new=1 link, drop that flag so a
        // refresh does not reopen it. Other filters stay in the URL.
        if (typeof window !== "undefined" && window.location.search.includes("new=1")) {
          router.replace(closeHref, { scroll: false });
        }
      }
    },
    [closeHref, router],
  );

  return (
    <>
      <Button
        variant={triggerVariant}
        size={triggerSize}
        aria-label={triggerAriaLabel}
        className={cn(triggerClassName)}
        onClick={() => setOpen(true)}
      >
        {triggerChildren ?? (
          <>
            {showIcon ? <Plus className="size-4" aria-hidden="true" /> : null}
            {triggerLabel}
          </>
        )}
      </Button>

      <Modal
        open={open}
        onOpenChange={handleOpenChange}
        title="Log a new ticket"
        description="A few details now save a lot of guessing later. Only you can see this ticket."
        size="lg"
      >
        {open ? (
          <TicketForm
            mode="create"
            defaultPriority={defaultPriority}
            defaultReceivedOn={defaultReceivedOn}
            onCancel={() => handleOpenChange(false)}
          />
        ) : null}
      </Modal>
    </>
  );
}
