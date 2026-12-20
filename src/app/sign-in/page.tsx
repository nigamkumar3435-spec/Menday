import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  Clock3,
  HeartHandshake,
  LockKeyhole,
} from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { SignInForm, type EnabledAuthProviders } from "@/components/auth/sign-in-form";
import { safeNextPath } from "@/lib/auth-utils";
import {
  SUPABASE_ANON_KEY,
  SUPABASE_URL,
  isSupabaseConfigured,
} from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to Menday with email and password, a magic link, or enabled OAuth providers to open your repair bench.",
};

const HIGHLIGHTS = [
  {
    icon: Camera,
    title: "A photo at intake",
    text: "Remember the item exactly as it arrived, scratches and all.",
  },
  {
    icon: Clock3,
    title: "Notes with minutes",
    text: "See where the bench time went, long after the visitor has gone home.",
  },
  {
    icon: LockKeyhole,
    title: "Private by default",
    text: "Your tickets stay yours. Only you can open or change them.",
  },
];

async function getEnabledProviders(): Promise<EnabledAuthProviders> {
  const fallback: EnabledAuthProviders = {
    email: true,
    google: false,
    github: false,
    disableSignup: false,
  };
  if (!isSupabaseConfigured) return fallback;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: SUPABASE_ANON_KEY },
      cache: "no-store",
      signal: controller.signal,
    });
    if (!response.ok) return fallback;
    const data = (await response.json()) as {
      external?: Record<string, boolean>;
      disable_signup?: boolean;
    };
    return {
      email: data.external?.email ?? true,
      google: Boolean(data.external?.google),
      github: Boolean(data.external?.github),
      disableSignup: Boolean(data.disable_signup),
    };
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; message?: string }>;
}) {
  const [params, enabledProviders] = await Promise.all([
    searchParams,
    getEnabledProviders(),
  ]);
  const nextPath = safeNextPath(params.next);
  const errorCode = typeof params.error === "string" ? params.error : undefined;
  const errorMessage =
    typeof params.message === "string" ? params.message : undefined;

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.02fr_1fr]">
      <a
        href="#sign-in"
        className="sr-only z-50 rounded-xl bg-forest px-4 py-3 text-sm font-semibold text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to sign in
      </a>

      <section className="relative hidden overflow-hidden bg-forest px-10 py-10 text-cream lg:flex lg:flex-col xl:px-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 top-24 size-96 rounded-full border border-cream/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-44 size-64 rounded-full border border-cream/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[-6rem] left-[-4rem] size-80 rounded-full bg-mustard/10 blur-3xl"
        />

        <Logo inverted href="/" className="relative" />

        <div className="relative my-auto max-w-xl py-12">
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-mustard">
            For the people who fix things
          </p>
          <h2 className="mt-4 text-balance font-display text-5xl font-semibold leading-[1.02] tracking-[-0.03em] text-cream xl:text-6xl">
            A broken thing is not the end of its story.
          </h2>
          <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-cream/75">
            Menday keeps the intake desk calm and the bench notes close. Sign
            in, log what arrived, and give the next volunteer a running start.
          </p>

          <ul className="mt-9 space-y-4">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-cream/10 text-mustard ring-1 ring-cream/15">
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-cream">{item.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-cream/65">
                      {item.text}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative flex items-center gap-3 text-xs text-cream/55">
          <HeartHandshake className="size-4" aria-hidden="true" />
          Made for Saturday repair cafés, church halls and community workshops.
        </div>
      </section>

      <section
        id="sign-in"
        className="paper-grain flex min-w-0 flex-col px-5 py-6 sm:px-8 lg:px-12 lg:py-10"
      >
        <div className="flex items-center justify-between gap-4">
          <Logo className="lg:hidden" markClassName="size-9" />
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8 sm:py-10">
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-clay-dark">
            Welcome to the bench
          </p>
          <h1 className="mt-2.5 text-balance font-display text-4xl font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[2.75rem]">
            Sign in to Menday
          </h1>
          <p className="mt-3 text-pretty text-[0.95rem] leading-relaxed text-muted">
            Sign in with your email and password, create an account, or use a
            one-time email link.
          </p>

          <div className="mt-6">
            <SignInForm
              configured={isSupabaseConfigured}
              nextPath={nextPath}
              initialErrorCode={errorCode}
              initialErrorMessage={errorMessage}
              enabledProviders={enabledProviders}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
