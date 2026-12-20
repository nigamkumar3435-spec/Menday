"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

import { Button, buttonStyles } from "@/components/ui/button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-clay-soft text-clay-dark">
        <RotateCcw className="size-7" aria-hidden="true" />
      </div>
      <h1 className="mt-6 text-balance font-display text-3xl font-semibold tracking-[-0.02em]">
        Something slipped off the bench.
      </h1>
      <p className="mt-3 text-pretty text-sm leading-relaxed text-muted">
        This page could not load. Your data is safe. Try again, or go back to
        your dashboard.
      </p>
      {error.digest ? (
        <p className="mt-3 rounded-full border border-line bg-cream px-3 py-1 font-mono text-[0.7rem] text-muted">
          Reference: {error.digest}
        </p>
      ) : null}
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </Button>
        <Link href="/dashboard" className={buttonStyles({ variant: "secondary" })}>
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
