import type { ReactNode } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";

import { cn } from "@/lib/utils";

export const inputClass =
  "h-11 w-full rounded-xl border border-line-strong bg-white px-3.5 text-sm text-ink shadow-[var(--shadow-inset)] transition placeholder:text-muted/65 focus:border-forest focus:outline-none focus:ring-4 focus:ring-forest/12 disabled:cursor-not-allowed disabled:bg-paper disabled:text-muted aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/12";

export const textareaClass =
  "min-h-28 w-full resize-y rounded-xl border border-line-strong bg-white px-3.5 py-3 text-sm leading-relaxed text-ink shadow-[var(--shadow-inset)] transition placeholder:text-muted/65 focus:border-forest focus:outline-none focus:ring-4 focus:ring-forest/12 disabled:cursor-not-allowed disabled:bg-paper aria-[invalid=true]:border-rose-500 aria-[invalid=true]:focus:ring-rose-500/12";

export const selectClass =
  "h-11 w-full appearance-none rounded-xl border border-line-strong bg-white bg-[length:1rem] bg-[right_0.8rem_center] bg-no-repeat py-0 pl-3.5 pr-9 text-sm text-ink shadow-[var(--shadow-inset)] transition focus:border-forest focus:outline-none focus:ring-4 focus:ring-forest/12 disabled:cursor-not-allowed disabled:bg-paper aria-[invalid=true]:border-rose-500";

export const labelClass = "mb-1.5 block text-sm font-semibold text-ink";

export const helpClass = "mt-1.5 text-xs leading-relaxed text-muted";

export function FieldError({
  id,
  message,
}: {
  id: string;
  message?: string;
}) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold leading-relaxed text-rose-700"
    >
      <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function FormBanner({
  tone = "error",
  children,
  className,
}: {
  tone?: "error" | "success" | "info";
  children: ReactNode;
  className?: string;
}) {
  const tones = {
    error: "border-rose-200 bg-rose-50 text-rose-900",
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
    info: "border-line bg-paper text-ink",
  } as const;
  const Icon = tone === "success" ? CircleCheck : CircleAlert;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm leading-relaxed",
        tones[tone],
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function InlineNotice({
  tone = "info",
  children,
  className,
}: {
  tone?: "info" | "success" | "error";
  children: ReactNode;
  className?: string;
}) {
  const tones = {
    info: "border-line bg-cream text-ink",
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
    error: "border-rose-200 bg-rose-50 text-rose-900",
  } as const;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-2xl border px-4 py-3 text-sm leading-relaxed",
        tones[tone],
        className,
      )}
    >
      {children}
    </div>
  );
}
