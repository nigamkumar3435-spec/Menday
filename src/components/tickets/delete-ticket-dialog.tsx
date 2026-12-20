"use client";

import { useActionState, useState } from "react";
import { Trash } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { FormBanner, InlineNotice } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { INITIAL_ACTION_STATE } from "@/lib/action-state";
import { deleteTicket } from "@/lib/actions/tickets";

export function DeleteTicketDialog({
  ticketId,
  itemName,
  noteCount,
  hasPhoto,
}: {
  ticketId: string;
  itemName: string;
  noteCount: number;
  hasPhoto: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(
    deleteTicket.bind(null, ticketId),
    INITIAL_ACTION_STATE,
  );

  return (
    <>
      <Button
        variant="ghost"
        onClick={() => setOpen(true)}
        className="text-rose-700 hover:bg-rose-50"
      >
        <Trash className="size-4" aria-hidden="true" />
        Delete
      </Button>

      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Delete this ticket?"
        description="This cannot be undone."
        size="sm"
      >
        {open ? (
          <div className="space-y-5">
            {state.message && !state.ok ? (
              <FormBanner tone="error">{state.message}</FormBanner>
            ) : null}

            <p className="text-sm leading-relaxed text-ink">
              You are about to permanently delete the ticket for{" "}
              <strong className="font-semibold">{itemName}</strong>.
            </p>

            <InlineNotice>
              <ul className="list-disc space-y-1 pl-4">
                <li>The ticket details and diagnosis.</li>
                <li>
                  {noteCount} bench {noteCount === 1 ? "note" : "notes"}.
                </li>
                <li>
                  {hasPhoto
                    ? "The intake photo in private storage."
                    : "No photo is attached."}
                </li>
              </ul>
            </InlineNotice>

            <form action={action} className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setOpen(false)}
              >
                Keep ticket
              </Button>
              <SubmitButton variant="danger" pendingLabel="Deleting ticket…">
                Delete permanently
              </SubmitButton>
            </form>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
