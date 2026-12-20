import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="paper-grain flex min-h-dvh flex-col px-5 py-6 sm:px-10">
      <Logo />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center py-16 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-forest-soft text-forest-dark">
          <Compass className="size-7" aria-hidden="true" />
        </span>
        <p className="mt-6 font-display text-6xl font-semibold tracking-[-0.04em] text-forest">
          404
        </p>
        <h1 className="mt-2 text-balance font-display text-4xl font-semibold tracking-[-0.025em]">
          This page has left the bench.
        </h1>
        <p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-muted">
          The address may be mistyped, or the page may have been moved. Head
          back home, or open your dashboard if you are signed in.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonStyles()}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to home
          </Link>
          <Link href="/dashboard" className={buttonStyles({ variant: "secondary" })}>
            Open dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
