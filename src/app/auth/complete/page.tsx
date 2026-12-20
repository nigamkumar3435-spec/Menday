"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { buttonStyles } from "@/components/ui/button";
import { FormBanner } from "@/components/ui/form";
import { safeNextPath } from "@/lib/auth-utils";
import { createClient } from "@/lib/supabase/client";

export default function AuthCompletePage() {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function finishAuth() {
      const searchParams = new URLSearchParams(window.location.search);
      const next = safeNextPath(searchParams.get("next"));
      const hash = window.location.hash.startsWith("#")
        ? window.location.hash.slice(1)
        : "";
      const hashParams = new URLSearchParams(hash);

      const hashError =
        hashParams.get("error_description") ?? hashParams.get("error");
      if (hashError) {
        if (!cancelled) setErrorMessage(hashError);
        return;
      }

      try {
        const supabase = createClient();
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) {
            if (!cancelled) setErrorMessage(error.message);
            return;
          }
          window.location.assign(next);
          return;
        }

        const { data } = await supabase.auth.getSession();
        if (data.session) {
          window.location.assign(next);
          return;
        }

        if (!cancelled) {
          setErrorMessage(
            "That sign-in link is invalid or has expired. Request a new one or sign in with your password.",
          );
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not complete sign-in. Please try again.",
          );
        }
      }
    }

    void finishAuth();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="paper-grain flex min-h-dvh flex-col items-center justify-center px-5 py-16 text-center">
      <Logo />
      <div className="mt-8 w-full max-w-md rounded-3xl border border-line bg-cream p-6 shadow-card">
        {errorMessage ? (
          <div className="space-y-4">
            <FormBanner tone="error">{errorMessage}</FormBanner>
            <Link href="/sign-in" className={buttonStyles({ className: "w-full" })}>
              Back to sign in
            </Link>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-4">
            <LoaderCircle className="size-7 animate-spin text-forest" aria-hidden="true" />
            <p className="font-display text-2xl font-semibold text-ink">
              Signing you in…
            </p>
            <p className="text-sm text-muted">
              Opening your repair bench.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
