import type { Metadata } from "next";
import Link from "next/link";
import { LogOut, ShieldCheck, Smartphone, UserRound } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { InstallAppButton } from "@/components/pwa/install-banner";
import { ProfileForm } from "@/components/settings/profile-form";
import { SubmitButton } from "@/components/ui/submit-button";
import { signOut } from "@/lib/actions/auth";
import { requireProfile } from "@/lib/auth";
import { formatDateOnly, initials } from "@/lib/format";

export const metadata: Metadata = {
  title: "Settings",
  description: "Update your Menday profile, default ticket priority and session.",
};

export default async function SettingsPage() {
  const { profile } = await requireProfile();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings"
        title="Your bench, your way."
        description="Set how your name appears and how new tickets start. Changes apply the next time a page loads."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
        <section
          aria-labelledby="profile-settings-title"
          className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-7"
        >
          <div className="mb-6 flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-forest-soft text-forest-dark">
              <UserRound className="size-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="profile-settings-title"
                className="font-display text-2xl font-semibold tracking-[-0.015em]"
              >
                Profile &amp; preferences
              </h2>
              <p className="text-sm text-muted">
                These details are shown only to you and, for totals, to admins.
              </p>
            </div>
          </div>

          <ProfileForm profile={profile} />
        </section>

        <div className="space-y-6">
          <section
            aria-labelledby="account-title"
            className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6"
          >
            <h2
              id="account-title"
              className="font-display text-xl font-semibold tracking-[-0.01em]"
            >
              Your account
            </h2>

            <div className="mt-4 flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-full bg-forest font-display text-lg font-semibold text-cream"
              >
                {initials(profile.full_name)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink">
                  {profile.full_name}
                </p>
                <p className="truncate text-sm text-muted">
                  {profile.email || "No email on file"}
                </p>
              </div>
            </div>

            <dl className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Role</dt>
                <dd>
                  <span
                    className={
                      profile.role === "admin"
                        ? "inline-flex items-center gap-1.5 rounded-full bg-clay-soft px-2.5 py-1 text-[0.7rem] font-bold text-clay-dark ring-1 ring-inset ring-clay/25"
                        : "inline-flex items-center rounded-full bg-paper px-2.5 py-1 text-[0.7rem] font-bold text-muted ring-1 ring-inset ring-line-strong"
                    }
                  >
                    {profile.role === "admin" ? (
                      <ShieldCheck className="size-3" aria-hidden="true" />
                    ) : null}
                    {profile.role === "admin" ? "Admin" : "Volunteer"}
                  </span>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Member since</dt>
                <dd className="font-semibold text-ink">
                  {formatDateOnly(profile.created_at.slice(0, 10))}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Workshop</dt>
                <dd className="max-w-[11rem] truncate text-right font-semibold text-ink">
                  {profile.workshop_name || "Not set"}
                </dd>
              </div>
            </dl>

            {profile.role === "admin" ? (
              <Link
                href="/admin"
                className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-line bg-paper/55 px-3.5 py-3 text-sm font-semibold text-ink transition-colors hover:border-forest/30 hover:bg-white"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-clay-dark" aria-hidden="true" />
                  Open admin overview
                </span>
                <span aria-hidden="true" className="text-muted">
                  →
                </span>
              </Link>
            ) : null}

            <form action={signOut} className="mt-5 border-t border-line pt-5">
              <SubmitButton
                variant="secondary"
                className="w-full"
                pendingLabel="Signing out…"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </SubmitButton>
            </form>
          </section>

          <aside className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-forest-soft text-forest-dark">
                <Smartphone className="size-4" aria-hidden="true" />
              </span>
              <h2 className="font-display text-lg font-semibold tracking-[-0.01em] text-ink">
                Android &amp; browser app
              </h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Menday runs directly in any browser and can be installed onto an
              Android home screen for a full-screen, app-like bench experience.
            </p>
            <div className="mt-4">
              <InstallAppButton variant="primary" size="sm" className="w-full" />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              In Chrome on Android, tap the menu button (⋮) and choose{" "}
              <strong className="font-semibold text-ink">Install app</strong> or{" "}
              <strong className="font-semibold text-ink">Add to Home screen</strong>.
            </p>
          </aside>

          <aside className="rounded-3xl border border-line bg-forest p-5 text-cream shadow-card sm:p-6">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-mustard">
              Privacy note
            </p>
            <p className="mt-2 text-sm leading-relaxed text-cream/80">
              Every ticket, note and photo is tied to your account and protected
              by database row-level security. Other volunteers cannot open your
              records, even with a direct link.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
