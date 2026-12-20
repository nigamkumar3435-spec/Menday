"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

const SIZES = {
  sm: "sm:max-w-md",
  md: "sm:max-w-xl",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-4xl",
} as const;

/**
 * Accessible modal built on the native <dialog> element.
 * Renders as an Android-style Modal Bottom Sheet on mobile viewports (< sm)
 * and a centered Material dialog on larger screens.
 */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  size = "md",
  className,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        "fixed inset-x-0 bottom-0 top-auto m-0 max-h-[92dvh] w-full max-w-none animate-sheet-up overflow-hidden rounded-t-[28px] rounded-b-none border border-b-0 border-line bg-cream p-0 text-ink shadow-lifted backdrop:bg-ink/55 sm:inset-0 sm:m-auto sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100%-2rem)] sm:animate-fade-in sm:rounded-[28px] sm:border-b",
        SIZES[size],
        className,
      )}
      onClose={() => onOpenChange(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          dialogRef.current?.close();
        }
      }}
    >
      {open ? (
        <div className="flex max-h-[92dvh] flex-col sm:max-h-[calc(100dvh-2rem)]">
          <div
            aria-hidden="true"
            className="mx-auto mt-2.5 h-1 w-9 shrink-0 rounded-full bg-line-strong sm:hidden"
          />
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6 sm:py-5">
            <div className="min-w-0">
              <h2
                id={titleId}
                className="font-display text-2xl font-semibold leading-tight tracking-[-0.015em] text-ink"
              >
                {title}
              </h2>
              {description ? (
                <p
                  id={descriptionId}
                  className="mt-1.5 text-sm leading-relaxed text-muted"
                >
                  {description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              aria-label="Close dialog"
              onClick={() => dialogRef.current?.close()}
              className="android-press -mr-1 -mt-1 inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-ink/6 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <X className="size-4.5" aria-hidden="true" />
            </button>
          </div>
          <div className="scrollbar-thin overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 sm:px-6 sm:py-6">
            {children}
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
