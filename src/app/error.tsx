"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { Button, buttonStyles } from "@/components/ui/button";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="paper-grain flex min-h-dvh flex-col items-center justify-center px-5 py-16 text-center">
      <Logo />
      <p className="mt-10 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-clay-dark">
        Something went wrong
      </p>
      <h1 className="mt-2 max-w-xl text-balance font-display text-4xl font-semibold tracking-[-0.025em]">
        Something slipped off the bench.
      </h1>
      <p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-muted">
        Menday could not load this page. Your data is safe. Try again, or head
        back to the home page.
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
        <Link href="/" className={buttonStyles({ variant: "secondary" })}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
