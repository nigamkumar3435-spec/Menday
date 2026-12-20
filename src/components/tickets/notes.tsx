"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
} from "react";
import { Clock3, LoaderCircle, Pencil, Plus, Trash } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  FieldError,
  FormBanner,
  helpClass,
  inputClass,
  labelClass,
  textareaClass,
} from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { INITIAL_ACTION_STATE } from "@/lib/action-state";
import {
  addRepairNote,
  deleteRepairNote,
  updateRepairNote,
} from "@/lib/actions/notes";
import { formatHours } from "@/lib/format";

export function NoteComposer({ ticketId }: { ticketId: string }) {
  const uid = useId();
  const [state, action, pending] = useActionState(
    addRepairNote.bind(null, ticketId),
    INITIAL_ACTION_STATE,
  );
  const values = state.values ?? { body: "", minutesSpent: "" };
  const errors = state.fieldErrors ?? {};

  return (
    <div key={state.attempt ?? 0} className="rounded-2xl border border-line bg-paper/55 p-4">
      {state.message ? (
        <FormBanner
          tone={state.ok ? "success" : "error"}
          className="mb-4"
        >
          {state.message}
        </FormBanner>
      ) : null}

      <form action={action} noValidate className="space-y-3">
        <div>
          <label htmlFor={`${uid}-body`} className={labelClass}>
            Add a bench note
          </label>
          <textarea
            id={`${uid}-body`}
            name="body"
            rows={3}
            maxLength={1000}
            defaultValue={values.body}
            placeholder="What did you try? What did you learn? e.g. Re-soldered the loose joint on the power board; lamp now holds steady."
            aria-invalid={errors.body ? "true" : undefined}
            aria-describedby={errors.body ? `${uid}-body-error` : undefined}
            className={textareaClass}
          />
          <FieldError id={`${uid}-body-error`} message={errors.body} />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:max-w-[11rem]">
            <label htmlFor={`${uid}-minutes`} className={labelClass}>
              Minutes spent{" "}
              <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id={`${uid}-minutes`}
              name="minutesSpent"
              type="number"
              inputMode="numeric"
              min={0}
              max={600}
              step={1}
              defaultValue={values.minutesSpent}
              placeholder="20"
              aria-invalid={errors.minutesSpent ? "true" : undefined}
              aria-describedby={
                errors.minutesSpent ? `${uid}-minutes-error` : undefined
              }
              className={inputClass}
            />
            <FieldError id={`${uid}-minutes-error`} message={errors.minutesSpent} />
          </div>

          <Button type="submit" variant="clay" disabled={pending}>
            {pending ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="size-4" aria-hidden="true" />
            )}
            {pending ? "Adding note…" : "Add note"}
          </Button>
        </div>
        <p className={helpClass}>
          Notes are time-stamped and appear newest first. You can edit or
          delete them later.
        </p>
      </form>
    </div>
  );
}

function formatLocalTimestamp(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

const emptySubscribe = () => () => {};

export function NoteCard({
  ticketId,
  noteId,
  body,
  minutesSpent,
  createdAtIso,
  createdAtLabel,
}: {
  ticketId: string;
  noteId: string;
  body: string;
  minutesSpent: number | null;
  createdAtIso: string;
  createdAtLabel: string;
}) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const localTimeLabel = useSyncExternalStore(
    emptySubscribe,
    () => formatLocalTimestamp(createdAtIso),
    () => createdAtLabel,
  );

  return (
    <li className="group relative pl-6 sm:pl-7">
      <span
        aria-hidden="true"
        className="absolute left-0 top-1.5 size-2.5 rounded-full border-2 border-cream bg-forest ring-2 ring-forest/15"
      />
      <span
        aria-hidden="true"
        className="absolute left-[4px] top-5 bottom-[-1.25rem] w-px bg-line group-last:hidden"
      />

      <div className="rounded-2xl border border-line bg-white/65 p-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <time
            dateTime={createdAtIso}
            suppressHydrationWarning
            className="text-xs font-bold text-ink"
          >
            {localTimeLabel}
          </time>
          {typeof minutesSpent === "number" ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-forest-soft px-2 py-0.5 text-[0.68rem] font-bold text-forest-dark">
              <Clock3 className="size-3" aria-hidden="true" />
              {formatHours(minutesSpent)}
            </span>
          ) : null}

          {!editing ? (
            <span className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setEditing(true);
                  setConfirming(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-muted transition-colors hover:bg-ink/5 hover:text-ink"
              >
                <Pencil className="size-3.5" aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => setConfirming((value) => !value)}
                aria-expanded={confirming}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-muted transition-colors hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash className="size-3.5" aria-hidden="true" />
                Delete
              </button>
            </span>
          ) : null}
        </div>

        {editing ? (
          <NoteEditor
            ticketId={ticketId}
            noteId={noteId}
            initialBody={body}
            initialMinutes={minutesSpent}
            onDone={() => setEditing(false)}
          />
        ) : (
          <p className="mt-2.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink/90">
            {body}
          </p>
        )}

        {confirming && !editing ? (
          <NoteDeleteConfirm
            ticketId={ticketId}
            noteId={noteId}
            onCancel={() => setConfirming(false)}
          />
        ) : null}
      </div>
    </li>
  );
}

function NoteEditor({
  ticketId,
  noteId,
  initialBody,
  initialMinutes,
  onDone,
}: {
  ticketId: string;
  noteId: string;
  initialBody: string;
  initialMinutes: number | null;
  onDone: () => void;
}) {
  const uid = useId();
  const [state, action, pending] = useActionState(
    updateRepairNote.bind(null, ticketId, noteId),
    INITIAL_ACTION_STATE,
  );
  const values = state.values ?? {
    body: initialBody,
    minutesSpent: initialMinutes === null ? "" : String(initialMinutes),
  };
  const errors = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.ok) onDone();
  }, [state, onDone]);

  return (
    <form key={state.attempt ?? 0} action={action} noValidate className="mt-3 space-y-3">
      {!state.ok && state.message ? (
        <FormBanner tone="error">{state.message}</FormBanner>
      ) : null}
      <div>
        <label htmlFor={`${uid}-edit-body`} className={labelClass}>
          Edit note
        </label>
        <textarea
          id={`${uid}-edit-body`}
          name="body"
          rows={3}
          maxLength={1000}
          defaultValue={values.body}
          aria-invalid={errors.body ? "true" : undefined}
          aria-describedby={errors.body ? `${uid}-edit-body-error` : undefined}
          className={textareaClass}
        />
        <FieldError id={`${uid}-edit-body-error`} message={errors.body} />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-[10rem]">
          <label htmlFor={`${uid}-edit-minutes`} className={labelClass}>
            Minutes spent
          </label>
          <input
            id={`${uid}-edit-minutes`}
            name="minutesSpent"
            type="number"
            inputMode="numeric"
            min={0}
            max={600}
            step={1}
            defaultValue={values.minutesSpent}
            aria-invalid={errors.minutesSpent ? "true" : undefined}
            aria-describedby={
              errors.minutesSpent ? `${uid}-edit-minutes-error` : undefined
            }
            className={inputClass}
          />
          <FieldError
            id={`${uid}-edit-minutes-error`}
            message={errors.minutesSpent}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onDone}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            {pending ? "Saving…" : "Save note"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function NoteDeleteConfirm({
  ticketId,
  noteId,
  onCancel,
}: {
  ticketId: string;
  noteId: string;
  onCancel: () => void;
}) {
  const [state, action] = useActionState(
    deleteRepairNote.bind(null, ticketId, noteId),
    INITIAL_ACTION_STATE,
  );
  const handleCancel = useCallback(() => onCancel(), [onCancel]);

  return (
    <form
      action={action}
      className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="mr-auto text-xs font-semibold text-rose-900">
          Delete this bench note?
        </span>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleCancel}
          className="h-8 px-2.5 text-xs"
        >
          Keep it
        </Button>
        <SubmitButton
          variant="danger"
          size="sm"
          pendingLabel="Deleting…"
          className="h-8 px-2.5 text-xs"
        >
          Delete note
        </SubmitButton>
      </div>
      {state.message && !state.ok ? (
        <p role="alert" className="mt-2 text-xs font-semibold text-rose-800">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
