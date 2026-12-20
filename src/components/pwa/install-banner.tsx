"use client";

import { useState, useSyncExternalStore } from "react";
import { Download, Smartphone, WifiOff, X } from "lucide-react";

import { usePwaInstall } from "@/components/pwa/pwa-provider";
import { Button } from "@/components/ui/button";

const DISMISS_KEY = "menday-install-dismissed";

function subscribeStorage(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

function getDismissedSnapshot(): boolean {
  try {
    return window.localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

export function StatusAndInstallBanner() {
  const { canInstall, isOnline, promptInstall } = usePwaInstall();
  const storedDismissed = useSyncExternalStore(
    subscribeStorage,
    getDismissedSnapshot,
    () => true,
  );
  const [localDismissed, setLocalDismissed] = useState(false);
  const dismissed = storedDismissed || localDismissed;

  function handleDismiss() {
    setLocalDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage failures in private browsing.
    }
  }

  return (
    <div className="space-y-3">
      {!isOnline ? (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          <WifiOff className="size-4.5 shrink-0 text-amber-800" aria-hidden="true" />
          <p className="font-medium">
            You are offline. Reconnect to save tickets, photos or bench notes to
            Supabase.
          </p>
        </div>
      ) : null}

      {canInstall && !dismissed ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/20 bg-forest-soft/80 px-4 py-3 text-sm text-ink">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-forest text-cream">
              <Smartphone className="size-4.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-ink">Install Menday app</p>
              <p className="text-xs text-muted">
                Add Menday to your Android home screen for full-screen bench
                access.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => {
                void promptInstall();
              }}
            >
              <Download className="size-4" aria-hidden="true" />
              Install
            </Button>
            <button
              type="button"
              aria-label="Dismiss install prompt"
              onClick={handleDismiss}
              className="android-press inline-flex size-9 items-center justify-center rounded-full text-muted transition hover:bg-ink/5 hover:text-ink"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function InstallAppButton({
  variant = "secondary",
  size = "md",
  className,
}: {
  variant?: "primary" | "secondary" | "ghost" | "clay";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const { canInstall, isStandalone, promptInstall } = usePwaInstall();

  if (isStandalone) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-soft px-3 py-1.5 text-xs font-semibold text-forest-dark">
        <Smartphone className="size-3.5" aria-hidden="true" />
        Running as installed app
      </span>
    );
  }

  if (!canInstall) return null;

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={() => {
        void promptInstall();
      }}
    >
      <Download className="size-4" aria-hidden="true" />
      Install Android app
    </Button>
  );
}
