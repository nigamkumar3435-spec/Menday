"use client";

import Link from "next/link";
import { RotateCcw, WifiOff } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { Button, buttonStyles } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <div className="paper-grain flex min-h-dvh flex-col items-center justify-center px-5 py-16 text-center">
      <Logo />
      <span className="mt-10 flex size-16 items-center justify-center rounded-2xl bg-clay-soft text-clay-dark">
        <WifiOff className="size-7" aria-hidden="true" />
      </span>
      <p className="mt-6 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-clay-dark">
        No connection
      </p>
      <h1 className="mt-2 max-w-md text-balance font-display text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-4xl">
        The bench is offline right now.
      </h1>
      <p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-muted">
        Menday syncs tickets, photos and bench notes directly with Supabase so
        your records stay private and up to date. Reconnect to Wi-Fi or mobile
        data, then try again.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button onClick={() => window.location.reload()}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </Button>
        <Link
          href="/dashboard"
          className={buttonStyles({ variant: "secondary" })}
        >
          Open dashboard
        </Link>
      </div>
    </div>
  );
}
