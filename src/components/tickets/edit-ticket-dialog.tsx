"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";

import { TicketForm } from "@/components/tickets/ticket-form";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import type { Ticket } from "@/lib/database.types";

export function EditTicketDialog({ ticket }: { ticket: Ticket }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const handleSaved = useCallback(() => {
    setOpen(false);
    router.refresh();
  }, [router]);

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        <Pencil className="size-4" aria-hidden="true" />
        Edit ticket
      </Button>

      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Edit ticket"
        description={`Update the intake details for “${ticket.item_name}”.`}
        size="lg"
      >
        {open ? (
          <TicketForm
            mode="edit"
            ticket={ticket}
            onCancel={() => setOpen(false)}
            onSuccess={handleSaved}
          />
        ) : null}
      </Modal>
    </>
  );
}
