"use client";

import { useActionState, useId } from "react";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  FieldError,
  FormBanner,
  helpClass,
  inputClass,
  labelClass,
  selectClass,
} from "@/components/ui/form";
import { INITIAL_ACTION_STATE } from "@/lib/action-state";
import { updateProfile } from "@/lib/actions/profile";
import { PRIORITY_META, TICKET_PRIORITIES } from "@/lib/constants";
import type { Profile, TicketPriority } from "@/lib/database.types";

export function ProfileForm({ profile }: { profile: Profile }) {
  const uid = useId();
  const [state, action, pending] = useActionState(
    updateProfile,
    INITIAL_ACTION_STATE,
  );

  const values = state.values ?? {
    fullName: profile.full_name,
    workshopName: profile.workshop_name,
    defaultPriority: profile.default_priority,
  };
  const errors = state.fieldErrors ?? {};

  return (
    <div>
      {state.message ? (
        <FormBanner
          tone={state.ok ? "success" : "error"}
          className="mb-5"
        >
          {state.message}
        </FormBanner>
      ) : null}

      <form key={state.attempt ?? 0} action={action} noValidate className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${uid}-fullName`} className={labelClass}>
              Your name
            </label>
            <input
              id={`${uid}-fullName`}
              name="fullName"
              type="text"
              autoComplete="name"
              maxLength={80}
              defaultValue={values.fullName}
              aria-invalid={errors.fullName ? "true" : undefined}
              aria-describedby={
                errors.fullName ? `${uid}-fullName-error` : undefined
              }
              className={inputClass}
            />
            <FieldError
              id={`${uid}-fullName-error`}
              message={errors.fullName}
            />
          </div>

          <div>
            <label htmlFor={`${uid}-workshopName`} className={labelClass}>
              Repair café or workshop{" "}
              <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id={`${uid}-workshopName`}
              name="workshopName"
              type="text"
              autoComplete="organization"
              maxLength={80}
              placeholder="Hackney Fixers"
              defaultValue={values.workshopName}
              aria-invalid={errors.workshopName ? "true" : undefined}
              aria-describedby={
                errors.workshopName
                  ? `${uid}-workshopName-error`
                  : `${uid}-workshopName-help`
              }
              className={inputClass}
            />
            <p id={`${uid}-workshopName-help`} className={helpClass}>
              Shown at the top of your dashboard.
            </p>
            <FieldError
              id={`${uid}-workshopName-error`}
              message={errors.workshopName}
            />
          </div>
        </div>

        <div>
          <label htmlFor={`${uid}-priority`} className={labelClass}>
            Default priority for new tickets
          </label>
          <select
            id={`${uid}-priority`}
            name="defaultPriority"
            defaultValue={values.defaultPriority as TicketPriority}
            aria-invalid={errors.defaultPriority ? "true" : undefined}
            aria-describedby={
              errors.defaultPriority
                ? `${uid}-priority-error`
                : `${uid}-priority-help`
            }
            className={selectClass}
          >
            {TICKET_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {PRIORITY_META[priority].label}
              </option>
            ))}
          </select>
          <p id={`${uid}-priority-help`} className={helpClass}>
            New tickets start here. You can still change each one on the form.
          </p>
          <FieldError
            id={`${uid}-priority-error`}
            message={errors.defaultPriority}
          />
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-muted">
            Your email address is managed by your sign-in provider and cannot
            be changed here.
          </p>
          <Button type="submit" disabled={pending}>
            {pending ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            {pending ? "Saving…" : "Save settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}
