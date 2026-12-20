"use client";

/* eslint-disable @next/next/no-img-element */

import {
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  FieldError,
  FormBanner,
  helpClass,
  inputClass,
  labelClass,
  selectClass,
  textareaClass,
} from "@/components/ui/form";
import { INITIAL_ACTION_STATE } from "@/lib/action-state";
import { createTicket, updateTicket } from "@/lib/actions/tickets";
import {
  ALLOWED_PHOTO_TYPES,
  CATEGORY_META,
  MAX_PHOTO_BYTES,
  PRIORITY_META,
  STATUS_META,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from "@/lib/constants";
import type {
  Ticket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/lib/database.types";
import { todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";

type TicketFormProps = {
  mode: "create" | "edit";
  ticket?: Ticket;
  defaultPriority?: TicketPriority;
  defaultReceivedOn?: string;
  onCancel?: () => void;
  onSuccess?: () => void;
};

export function TicketForm({
  mode,
  ticket,
  defaultPriority = "medium",
  defaultReceivedOn,
  onCancel,
  onSuccess,
}: TicketFormProps) {
  const [state, formAction, actionPending] = useActionState(
    mode === "create" ? createTicket : updateTicket,
    INITIAL_ACTION_STATE,
  );
  const [transitionPending, startTransition] = useTransition();
  const pending = actionPending || transitionPending;
  const uid = useId();

  const [itemName, setItemName] = useState(ticket?.item_name ?? "");
  const [ownerName, setOwnerName] = useState(ticket?.owner_name ?? "");
  const [ownerContact, setOwnerContact] = useState(ticket?.owner_contact ?? "");
  const [category, setCategory] = useState<TicketCategory>(
    ticket?.category ?? "other",
  );
  const [priority, setPriority] = useState<TicketPriority>(
    ticket?.priority ?? defaultPriority,
  );
  const [status, setStatus] = useState<TicketStatus>(
    ticket?.status ?? "intake",
  );
  const [receivedOn, setReceivedOn] = useState(
    () => ticket?.received_on ?? defaultReceivedOn ?? todayISO(),
  );
  const [targetDate, setTargetDate] = useState(ticket?.target_date ?? "");
  const [issue, setIssue] = useState(ticket?.issue ?? "");

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);

  useEffect(() => {
    if (state.ok && mode === "edit") onSuccess?.();
  }, [state, mode, onSuccess]);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  const errors = state.fieldErrors ?? {};
  const photoMessage = photoError ?? errors.photo;

  function clearPhoto() {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    setPhotoPreview(null);
    setPhotoError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    setPhotoPreview(null);
    setPhotoError(null);
    if (!file) return;

    if (
      !(ALLOWED_PHOTO_TYPES as readonly string[]).includes(file.type)
    ) {
      setPhotoError("Upload a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("Photos must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    previewRef.current = objectUrl;
    setPhotoPreview(objectUrl);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const formData = new FormData(event.currentTarget);
    startTransition(() => {
      formAction(formData);
    });
  }

  function fieldId(name: string) {
    return `${uid}-${name}`;
  }

  function errorId(name: string) {
    return `${uid}-${name}-error`;
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5"
    >
      {mode === "edit" ? <input type="hidden" name="ticketId" value={ticket?.id ?? ""} /> : null}

      {!state.ok && state.message ? (
        <FormBanner tone="error">{state.message}</FormBanner>
      ) : null}

      <div>
        <label htmlFor={fieldId("itemName")} className={labelClass}>
          What arrived? <span className="font-normal text-muted">(required)</span>
        </label>
        <input
          id={fieldId("itemName")}
          name="itemName"
          type="text"
          autoComplete="off"
          maxLength={80}
          placeholder="Brass desk lamp"
          value={itemName}
          onChange={(event) => setItemName(event.target.value)}
          aria-invalid={errors.itemName ? "true" : undefined}
          aria-describedby={errors.itemName ? errorId("itemName") : undefined}
          className={inputClass}
        />
        <FieldError id={errorId("itemName")} message={errors.itemName} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={fieldId("ownerName")} className={labelClass}>
            Owner&apos;s name
          </label>
          <input
            id={fieldId("ownerName")}
            name="ownerName"
            type="text"
            autoComplete="off"
            maxLength={80}
            placeholder="Elena Marsh"
            value={ownerName}
            onChange={(event) => setOwnerName(event.target.value)}
            aria-invalid={errors.ownerName ? "true" : undefined}
            aria-describedby={errors.ownerName ? errorId("ownerName") : undefined}
            className={inputClass}
          />
          <FieldError id={errorId("ownerName")} message={errors.ownerName} />
        </div>

        <div>
          <label htmlFor={fieldId("ownerContact")} className={labelClass}>
            Contact <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id={fieldId("ownerContact")}
            name="ownerContact"
            type="text"
            autoComplete="off"
            maxLength={120}
            placeholder="Phone, email or note"
            value={ownerContact}
            onChange={(event) => setOwnerContact(event.target.value)}
            aria-invalid={errors.ownerContact ? "true" : undefined}
            aria-describedby={errors.ownerContact ? errorId("ownerContact") : undefined}
            className={inputClass}
          />
          <FieldError id={errorId("ownerContact")} message={errors.ownerContact} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={fieldId("category")} className={labelClass}>
            Category
          </label>
          <select
            id={fieldId("category")}
            name="category"
            value={category}
            onChange={(event) => setCategory(event.target.value as TicketCategory)}
            aria-invalid={errors.category ? "true" : undefined}
            aria-describedby={errors.category ? errorId("category") : fieldId("category-help")}
            className={selectClass}
          >
            {TICKET_CATEGORIES.map((option) => (
              <option key={option} value={option}>
                {CATEGORY_META[option].label}
              </option>
            ))}
          </select>
          <p id={fieldId("category-help")} className={helpClass}>
            {CATEGORY_META[category]?.hint ?? "Pick the closest match."}
          </p>
          <FieldError id={errorId("category")} message={errors.category} />
        </div>

        <div>
          <label htmlFor={fieldId("priority")} className={labelClass}>
            Priority
          </label>
          <select
            id={fieldId("priority")}
            name="priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value as TicketPriority)}
            aria-invalid={errors.priority ? "true" : undefined}
            aria-describedby={errors.priority ? errorId("priority") : fieldId("priority-help")}
            className={selectClass}
          >
            {TICKET_PRIORITIES.map((option) => (
              <option key={option} value={option}>
                {PRIORITY_META[option].label}
              </option>
            ))}
          </select>
          <p id={fieldId("priority-help")} className={helpClass}>
            {PRIORITY_META[priority]?.description ?? "High is for items someone needs back soon."}
          </p>
          <FieldError id={errorId("priority")} message={errors.priority} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={fieldId("receivedOn")} className={labelClass}>
            Intake date
          </label>
          <input
            id={fieldId("receivedOn")}
            name="receivedOn"
            type="date"
            value={receivedOn}
            onChange={(event) => setReceivedOn(event.target.value)}
            aria-invalid={errors.receivedOn ? "true" : undefined}
            aria-describedby={errors.receivedOn ? errorId("receivedOn") : undefined}
            className={inputClass}
          />
          <FieldError id={errorId("receivedOn")} message={errors.receivedOn} />
        </div>

        <div>
          <label htmlFor={fieldId("targetDate")} className={labelClass}>
            Target date <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id={fieldId("targetDate")}
            name="targetDate"
            type="date"
            value={targetDate}
            onChange={(event) => setTargetDate(event.target.value)}
            aria-invalid={errors.targetDate ? "true" : undefined}
            aria-describedby={errors.targetDate ? errorId("targetDate") : fieldId("targetDate-help")}
            className={inputClass}
          />
          <p id={fieldId("targetDate-help")} className={helpClass}>
            When did you promise it back?
          </p>
          <FieldError id={errorId("targetDate")} message={errors.targetDate} />
        </div>
      </div>

      <div>
        <label htmlFor={fieldId("status")} className={labelClass}>
          Where is it now?
        </label>
        <select
          id={fieldId("status")}
          name="status"
          value={status}
          onChange={(event) => setStatus(event.target.value as TicketStatus)}
          aria-invalid={errors.status ? "true" : undefined}
          aria-describedby={errors.status ? errorId("status") : fieldId("status-help")}
          className={selectClass}
        >
          {TICKET_STATUSES.map((option) => (
            <option key={option} value={option}>
              {STATUS_META[option].label}
            </option>
          ))}
        </select>
        <p id={fieldId("status-help")} className={helpClass}>
          {STATUS_META[status]?.description ?? "You can change this at any time."}
        </p>
        <FieldError id={errorId("status")} message={errors.status} />
      </div>

      <div>
        <label htmlFor={fieldId("issue")} className={labelClass}>
          What is wrong?
        </label>
        <textarea
          id={fieldId("issue")}
          name="issue"
          rows={4}
          maxLength={1000}
          placeholder="In the owner's words: what happens, when it started, and anything already tried."
          value={issue}
          onChange={(event) => setIssue(event.target.value)}
          aria-invalid={errors.issue ? "true" : undefined}
          aria-describedby={errors.issue ? errorId("issue") : fieldId("issue-help")}
          className={textareaClass}
        />
        <p id={fieldId("issue-help")} className={helpClass}>
          A sentence or two is plenty. You can add a diagnosis later.
        </p>
        <FieldError id={errorId("issue")} message={errors.issue} />
      </div>

      {mode === "create" ? (
        <div>
          <span className={labelClass}>
            Photo at intake <span className="font-normal text-muted">(optional)</span>
          </span>
          {photoPreview ? (
            <div className="relative mb-3 overflow-hidden rounded-2xl border border-line bg-paper">
              <img
                src={photoPreview}
                alt="Preview of the photo you selected"
                className="h-44 w-full object-cover"
              />
              <button
                type="button"
                onClick={clearPhoto}
                aria-label="Remove selected photo"
                className="absolute right-2.5 top-2.5 inline-flex size-8 items-center justify-center rounded-full bg-ink/75 text-cream backdrop-blur transition hover:bg-ink"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}

          <label
            htmlFor={fieldId("photo")}
            className={cn(
              "android-press flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-line-strong bg-white/70 px-4 py-3.5 transition hover:border-forest/50 hover:bg-white",
              photoMessage && "border-rose-400",
            )}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest-dark">
              <ImagePlus className="size-4.5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-ink">
                {photoPreview ? "Choose a different photo" : "Add or snap a photo"}
              </span>
              <span className="block text-xs text-muted">
                Camera or gallery · JPG, PNG or WebP up to 5 MB.
              </span>
            </span>
            <input
              ref={fileInputRef}
              id={fieldId("photo")}
              name="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              aria-invalid={photoMessage ? "true" : undefined}
              aria-describedby={photoMessage ? errorId("photo") : undefined}
              className="sr-only"
            />
          </label>
          <FieldError id={errorId("photo")} message={photoMessage ?? undefined} />
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={pending}
          >
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={pending}>
          {pending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              {mode === "create" ? "Logging ticket…" : "Saving…"}
            </>
          ) : mode === "create" ? (
            "Log ticket"
          ) : (
            "Save changes"
          )}
        </Button>
      </div>
    </form>
  );
}
