"use client";

import { useActionState, useId } from "react";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  FieldError,
  FormBanner,
  helpClass,
  labelClass,
  textareaClass,
} from "@/components/ui/form";
import { INITIAL_ACTION_STATE } from "@/lib/action-state";
import { updateTicketOutcome } from "@/lib/actions/tickets";
import type { Ticket } from "@/lib/database.types";

export function OutcomeForm({ ticket }: { ticket: Ticket }) {
  const uid = useId();
  const [state, action, pending] = useActionState(
    updateTicketOutcome.bind(null, ticket.id),
    INITIAL_ACTION_STATE,
  );

  const values = state.values ?? {
    diagnosis: ticket.diagnosis ?? "",
    resolutionNote: ticket.resolution_note ?? "",
  };
  const errors = state.fieldErrors ?? {};

  return (
    <form key={state.attempt ?? 0} action={action} noValidate className="space-y-4">
      {!state.ok && state.message ? (
        <FormBanner tone="error">{state.message}</FormBanner>
      ) : null}

      <div>
        <label htmlFor={`${uid}-diagnosis`} className={labelClass}>
          What did you find?
        </label>
        <textarea
          id={`${uid}-diagnosis`}
          name="diagnosis"
          rows={3}
          maxLength={1500}
          defaultValue={values.diagnosis}
          placeholder="The fault, the cause and anything the next volunteer should know."
          aria-invalid={errors.diagnosis ? "true" : undefined}
          aria-describedby={errors.diagnosis ? `${uid}-diagnosis-error` : undefined}
          className={textareaClass}
        />
        <FieldError id={`${uid}-diagnosis-error`} message={errors.diagnosis} />
      </div>

      <div>
        <label htmlFor={`${uid}-resolution`} className={labelClass}>
          How did it end?
        </label>
        <textarea
          id={`${uid}-resolution`}
          name="resolutionNote"
          rows={3}
          maxLength={1500}
          defaultValue={values.resolutionNote}
          placeholder="What you fixed, replaced or tried before calling it."
          aria-invalid={errors.resolutionNote ? "true" : undefined}
          aria-describedby={
            errors.resolutionNote
              ? `${uid}-resolution-error`
              : `${uid}-resolution-help`
          }
          className={textareaClass}
        />
        <p id={`${uid}-resolution-help`} className={helpClass}>
          This becomes the handover note when the owner collects the item.
        </p>
        <FieldError id={`${uid}-resolution-error`} message={errors.resolutionNote} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          {pending ? "Saving…" : "Save findings"}
        </Button>
        {state.ok && state.message ? (
          <p role="status" className="text-xs font-semibold text-emerald-700">
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
