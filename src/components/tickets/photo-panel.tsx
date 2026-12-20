"use client";

/* eslint-disable @next/next/no-img-element */

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Camera, ImagePlus, LoaderCircle, Trash, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import {
  FieldError,
  FormBanner,
  InlineNotice,
  helpClass,
} from "@/components/ui/form";
import { INITIAL_ACTION_STATE, type ActionState } from "@/lib/action-state";
import {
  removeTicketPhoto,
  uploadTicketPhoto,
} from "@/lib/actions/tickets";
import { ALLOWED_PHOTO_TYPES, MAX_PHOTO_BYTES } from "@/lib/constants";

export function PhotoPanel({
  ticketId,
  itemName,
  photoUrl,
}: {
  ticketId: string;
  itemName: string;
  photoUrl: string | null;
}) {
  const uid = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const selectedFileRef = useRef<File | null>(null);
  const previewRef = useRef<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [uploadState, setUploadState] = useState<ActionState>(INITIAL_ACTION_STATE);
  const [uploadPending, setUploadPending] = useState(false);
  const [removeState, setRemoveState] = useState<ActionState>(INITIAL_ACTION_STATE);
  const [removePending, setRemovePending] = useState(false);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  function clearPreview() {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    selectedFileRef.current = null;
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  }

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

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploadPending || !selectedFileRef.current) return;

    setUploadPending(true);
    setLocalError(null);
    setRemoveState(INITIAL_ACTION_STATE);
    try {
      const formData = new FormData();
      formData.set("ticketId", ticketId);
      formData.set("photo", selectedFileRef.current);
      const result = await uploadTicketPhoto(uploadState, formData);
      setUploadState(result);
      if (result.ok) {
        clearPreview();
      }
    } catch (error) {
      console.error("Photo upload failed:", error);
      setUploadState({
        ok: false,
        message: "The photo upload failed. Check your connection and try again.",
        attempt: (uploadState.attempt ?? 0) + 1,
      });
    } finally {
      setUploadPending(false);
    }
  }

  async function handleRemove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (removePending) return;

    setRemovePending(true);
    try {
      const result = await removeTicketPhoto(
        ticketId,
        removeState,
        new FormData(),
      );
      setRemoveState(result);
      if (result.ok) setConfirmOpen(false);
    } catch (error) {
      console.error("Photo removal failed:", error);
      setRemoveState({
        ok: false,
        message: "We could not remove the photo. Please try again.",
        attempt: (removeState.attempt ?? 0) + 1,
      });
    } finally {
      setRemovePending(false);
    }
  }

  const shownImage = preview ?? photoUrl;
  const photoError =
    localError ??
    (!uploadState.ok ? uploadState.fieldErrors?.photo : undefined);

  return (
    <section
      aria-labelledby={`${uid}-photo-title`}
      className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6"
    >
      <div className="mb-4">
        <h2
          id={`${uid}-photo-title`}
          className="font-display text-xl font-semibold tracking-[-0.01em] text-ink"
        >
          Photo at intake
        </h2>
        <p className="mt-0.5 text-sm text-muted">
          A quick picture helps the next volunteer see what you saw.
        </p>
      </div>

      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-paper">
        {shownImage ? (
          <img
            src={shownImage}
            alt={
              preview
                ? "Preview of the photo you selected"
                : `Intake photo of ${itemName}`
            }
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-forest-soft text-forest-dark">
              <ImagePlus className="size-5.5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-semibold text-ink">
              {photoUrl ? "Photo preview unavailable" : "No photo yet"}
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
              {photoUrl
                ? "The preview link may have expired. Refresh the page to load it again."
                : "Add a JPG, PNG or WebP up to 5 MB. Photos are stored privately and shown only to you."}
            </p>
          </div>
        )}
        {preview ? (
          <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 text-[0.68rem] font-bold text-cream backdrop-blur">
            New photo · not saved yet
          </span>
        ) : null}
      </div>

      {removeState.ok && removeState.message ? (
        <FormBanner tone="success" className="mt-4">
          {removeState.message}
        </FormBanner>
      ) : null}

      {uploadState.message ? (
        <FormBanner
          tone={uploadState.ok ? "success" : "error"}
          className="mt-4"
        >
          {uploadState.message}
        </FormBanner>
      ) : null}

      <form onSubmit={handleUpload} className="mt-4">
        <input type="hidden" name="ticketId" value={ticketId} />
        <span className={`${helpClass} mb-2 block`}>
          {photoUrl ? "Replace with a new photo" : "Add a photo from camera or gallery"}
        </span>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => cameraInputRef.current?.click()}
            disabled={uploadPending}
          >
            <Camera className="size-4" aria-hidden="true" />
            Take photo
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => inputRef.current?.click()}
            disabled={uploadPending}
          >
            <ImagePlus className="size-4" aria-hidden="true" />
            Choose file
          </Button>
        </div>
        <input
          ref={cameraInputRef}
          id={`${uid}-camera`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          onChange={handleFile}
          className="sr-only"
        />
        <input
          ref={inputRef}
          id={`${uid}-photo`}
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFile}
          aria-invalid={photoError ? "true" : undefined}
          aria-describedby={photoError ? `${uid}-photo-error` : undefined}
          className="sr-only"
        />
        <FieldError id={`${uid}-photo-error`} message={photoError} />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button
            type="submit"
            size="sm"
            disabled={uploadPending || !preview}
          >
            {uploadPending ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="size-4" aria-hidden="true" />
            )}
            {uploadPending
              ? "Uploading…"
              : photoUrl
                ? "Replace photo"
                : "Upload photo"}
          </Button>
          {preview ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={clearPreview}
              disabled={uploadPending}
            >
              Clear selection
            </Button>
          ) : null}
          {photoUrl ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="text-rose-700 hover:bg-rose-50"
              onClick={() => {
                setRemoveState(INITIAL_ACTION_STATE);
                setConfirmOpen(true);
              }}
              disabled={uploadPending || removePending}
            >
              <Trash className="size-4" aria-hidden="true" />
              Remove photo
            </Button>
          ) : null}
        </div>
      </form>

      <Modal
        open={confirmOpen}
        onOpenChange={(next) => {
          if (!removePending) setConfirmOpen(next);
        }}
        title="Remove this photo?"
        description="The photo will be deleted from private storage. The ticket stays."
        size="sm"
      >
        {confirmOpen ? (
          <div className="space-y-5">
            {removeState.message && !removeState.ok ? (
              <FormBanner tone="error">{removeState.message}</FormBanner>
            ) : null}
            <InlineNotice>
              You can upload a new photo at any time.
            </InlineNotice>
            <form
              onSubmit={handleRemove}
              className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end"
            >
              <Button
                type="button"
                variant="secondary"
                onClick={() => setConfirmOpen(false)}
                disabled={removePending}
              >
                Keep photo
              </Button>
              <Button type="submit" variant="danger" disabled={removePending}>
                {removePending ? (
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : null}
                {removePending ? "Removing…" : "Remove photo"}
              </Button>
            </form>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
