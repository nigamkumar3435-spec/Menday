"use client";

import {
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  FieldError,
  helpClass,
  labelClass,
  selectClass,
} from "@/components/ui/form";
import { INITIAL_ACTION_STATE } from "@/lib/action-state";
import { updateTicketStatus } from "@/lib/actions/tickets";
import {
  ALLOWED_PHOTO_TYPES,
  MAX_PHOTO_BYTES,
  STATUS_META,
  TICKET_STATUSES,
} from "@/lib/constants";
import type { TicketStatus } from "@/lib/database.types";
import { cn } from "@/lib/utils";

export function StatusForm({
  ticketId,
  currentStatus,
}: {
  ticketId: string;
  currentStatus: TicketStatus;
}) {
  const uid = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const selectedFileRef = useRef<File | null>(null);
  const previewRef = useRef<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  // Keep the visitor's unsaved choice tied to the server value it started
  // from. When the server value changes after a save, the selection resets
  // without an effect.
  const [selection, setSelection] = useState<{
    base: TicketStatus;
    value: TicketStatus;
  }>({ base: currentStatus, value: currentStatus });
  const status = selection.base === currentStatus ? selection.value : currentStatus;

  const [state, action, pending] = useActionState(
    updateTicketStatus.bind(null, ticketId),
    INITIAL_ACTION_STATE,
  );

  function clearPreview() {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    selectedFileRef.current = null;
    setPreview(null);
    setLocalError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  // Clear the chosen photo once the server has saved it.
  useEffect(() => {
    if (state.ok && selectedFileRef.current) {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
        previewRef.current = null;
      }
      selectedFileRef.current = null;
      setPreview(null);
      setLocalError(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }, [state]);

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    setLocalError(null);
    const file = event.target.files?.[0];
    if (!file) {
      clearPreview();
      return;
    }
    if (!(ALLOWED_PHOTO_TYPES as readonly string[]).includes(file.type)) {
      setLocalError("Upload a JPG, PNG or WebP image.");
      clearPreview();
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setLocalError("Photos must be 5 MB or smaller.");
      clearPreview();
      return;
    }
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    const url = URL.createObjectURL(file);
    previewRef.current = url;
    selectedFileRef.current = file;
    setPreview(url);
  }

  const isFixed = status === "ready";
  const photoError =
    localError ?? (!state.ok ? state.fieldErrors?.photo : undefined);
  const canSave = pending === false && (status !== currentStatus || Boolean(preview));

  return (
    <form action={action} className="space-y-3">
      <div>
        <label htmlFor={`${uid}-status`} className={labelClass}>
          Move it along
        </label>
        <select
          id={`${uid}-status`}
          name="status"
          value={status}
          onChange={(event) => {
            const nextStatus = event.target.value as TicketStatus;
            setSelection({ base: currentStatus, value: nextStatus });
            if (nextStatus !== "ready") clearPreview();
          }}
          disabled={pending}
          className={selectClass}
        >
          {TICKET_STATUSES.map((option) => (
            <option key={option} value={option}>
              {STATUS_META[option].label}
            </option>
          ))}
        </select>
        <p className={helpClass}>{STATUS_META[status].description}</p>
      </div>

      {isFixed ? (
        <div className="rounded-2xl border border-dashed border-line-strong bg-paper/50 p-3.5">
          <p className={labelClass}>Photo of the fixed item (optional)</p>
          <p className={helpClass}>
            Add a picture after the repair, or after marking it ready for
            pickup. JPG, PNG or WebP up to 5 MB.
          </p>

          {preview ? (
            <div className="relative mt-2.5 overflow-hidden rounded-xl border border-line bg-paper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Preview of the photo you selected"
                className="aspect-[4/3] w-full object-cover"
              />
              <button
                type="button"
                onClick={clearPreview}
                disabled={pending}
                aria-label="Remove selected photo"
                className="android-press absolute right-2 top-2 inline-flex size-8 items-center justify-center rounded-full bg-ink/75 text-cream backdrop-blur disabled:opacity-55"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}

          <input
            ref={inputRef}
            id={`${uid}-fixed-photo`}
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
            disabled={pending}
            aria-invalid={photoError ? "true" : undefined}
            aria-describedby={photoError ? `${uid}-fixed-photo-error` : undefined}
            className="sr-only"
          />
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => inputRef.current?.click()}
              disabled={pending}
            >
              <ImagePlus className="size-4" aria-hidden="true" />
              {preview ? "Change photo" : "Choose photo"}
            </Button>
            {preview ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearPreview}
                disabled={pending}
              >
                Clear selection
              </Button>
            ) : null}
          </div>
          <FieldError id={`${uid}-fixed-photo-error`} message={photoError} />
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="sm" disabled={!canSave}>
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          {pending
            ? "Saving…"
            : status === currentStatus && preview
              ? "Save photo"
              : "Save status"}
        </Button>
        {state.message ? (
          <p
            role="status"
            className={cn(
              "text-xs font-semibold",
              state.ok ? "text-emerald-700" : "text-rose-700",
            )}
          >
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
