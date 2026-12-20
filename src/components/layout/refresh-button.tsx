"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

import { cn } from "@/lib/utils";

export function RefreshButton({
  className,
  withLabel = false,
}: {
  className?: string;
  withLabel?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleRefresh() {
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={handleRefresh}
      disabled={pending}
      aria-label={withLabel ? undefined : "Refresh page"}
      title="Refresh"
      className={cn(
        "android-press inline-flex shrink-0 items-center justify-center gap-2 font-semibold text-ink transition-colors hover:bg-ink/6 disabled:pointer-events-none disabled:opacity-55",
        withLabel
          ? "h-9 rounded-xl border border-line-strong bg-cream px-3.5 text-xs hover:border-ink/25 hover:bg-white"
          : "size-11 rounded-full",
        className,
      )}
    >
      <RefreshCw
        className={cn("size-4.5", pending && "animate-spin")}
        aria-hidden="true"
      />
      {withLabel ? <span>{pending ? "Refreshing…" : "Refresh"}</span> : null}
    </button>
  );
}
