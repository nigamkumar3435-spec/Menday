import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CircleCheck,
  ClipboardList,
  Hammer,
  Timer,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import {
  CategoryIcon,
  StatusBadge,
} from "@/components/tickets/badges";
import { CreateTicketDialog } from "@/components/tickets/create-ticket-dialog";
import { buttonStyles } from "@/components/ui/button";
import { requireProfile } from "@/lib/auth";
import { CATEGORY_META, TICKET_CATEGORIES } from "@/lib/constants";
import type { Ticket } from "@/lib/database.types";
import {
  firstName,
  formatDateOnly,
  formatDateShort,
  formatHours,
  hoursDecimal,
  isOverdue,
  overdueDays,
  todayISO,
} from "@/lib/format";
import { fixRatePercent, parseStats } from "@/lib/stats";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "See what is on your repair bench today.",
};

export default async function DashboardPage() {
  const { supabase, user, profile } = await requireProfile();

  const [statsResult, recentResult, readyResult] = await Promise.all([
    supabase.rpc("my_dashboard_stats", {}),
    supabase
      .from("tickets")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(5),
    supabase
      .from("tickets")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "ready")
      .order("target_date", { ascending: true, nullsFirst: false })
      .order("updated_at", { ascending: false })
      .limit(4),
  ]);

  if (statsResult.error) {
    console.error("DashboardPage stats failed:", statsResult.error.message);
    throw new Error("Could not load your dashboard totals. Please try again.");
  }
  if (recentResult.error) {
    console.error("DashboardPage recent failed:", recentResult.error.message);
    throw new Error("Could not load recent tickets. Please try again.");
  }
  if (readyResult.error) {
    console.error("DashboardPage ready failed:", readyResult.error.message);
    throw new Error("Could not load the pickup shelf. Please try again.");
  }

  const stats = parseStats(statsResult.data);
  const recent: Ticket[] = recentResult.data ?? [];
  const ready: Ticket[] = readyResult.data ?? [];
  const rate = fixRatePercent(stats);
  const resolved = stats.fixed_count + stats.unrepairable_count;

  const categoryRows = TICKET_CATEGORIES.map((category) => ({
    category,
    count: stats.by_category[category] ?? 0,
  }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);
  const maxCategoryCount = Math.max(...categoryRows.map((row) => row.count), 1);

  const isNewVolunteer = stats.total_tickets === 0;
  const today = todayISO();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={profile.workshop_name || "Dashboard"}
        title={`Welcome back, ${firstName(profile.full_name)}.`}
        description="Here is what is sitting on your bench today, and where to go next."
        actions={
          <>
            <Link
              href="/tickets"
              className={buttonStyles({ variant: "secondary" })}
            >
              All tickets
            </Link>
            <CreateTicketDialog
              defaultPriority={profile.default_priority}
              defaultReceivedOn={today}
              triggerLabel="New ticket"
            />
          </>
        }
      />

      {/* Summary cards */}
      <section aria-label="Bench summary" className="grid gap-4 md:grid-cols-3">
        <article className="relative overflow-hidden rounded-3xl bg-forest p-5 text-cream shadow-card sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full border border-cream/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 -top-4 size-24 rounded-full border border-cream/10"
          />
          <div className="relative flex items-start justify-between gap-3">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-mustard">
              Open on the bench
            </p>
            <span className="flex size-9 items-center justify-center rounded-xl bg-cream/10 text-cream ring-1 ring-cream/15">
              <Hammer className="size-4.5" aria-hidden="true" />
            </span>
          </div>
          <p className="relative mt-5 font-display text-6xl font-semibold leading-none tracking-[-0.04em]">
            {stats.open_tickets}
          </p>
          <p className="relative mt-3 text-sm leading-relaxed text-cream/70">
            Intake, on the bench, or waiting for a part.{" "}
            {stats.open_tickets === 1 ? "One item needs" : "These items need"} a
            little more time.
          </p>
        </article>

        <article className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-clay-dark">
              Ready for pickup
            </p>
            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <CircleCheck className="size-4.5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-5 font-display text-6xl font-semibold leading-none tracking-[-0.04em] text-ink">
            {stats.ready_count}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Fixed and waiting for their owners. A quick call or message gets
            them home.
          </p>
        </article>

        <article className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-clay-dark">
              Bench time this month
            </p>
            <span className="flex size-9 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
              <Timer className="size-4.5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-5 flex items-baseline gap-1.5 font-display text-6xl font-semibold leading-none tracking-[-0.04em] text-ink">
            {hoursDecimal(stats.minutes_this_month)}
            <span className="font-sans text-lg font-bold text-muted">h</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {formatHours(stats.minutes_this_month)} logged this month ·{" "}
            {formatHours(stats.total_minutes)} all time.
          </p>
        </article>
      </section>

      {isNewVolunteer ? (
        <section className="relative overflow-hidden rounded-3xl border border-line bg-cream p-6 shadow-card sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-mustard/10"
          />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-clay-dark">
                Your first Saturday
              </p>
              <h2 className="mt-2 text-balance font-display text-3xl font-semibold tracking-[-0.02em]">
                Start with one ticket on the bench.
              </h2>
              <p className="mt-2.5 text-pretty text-sm leading-relaxed text-muted">
                Log what arrived, snap a photo, and write down what the owner
                told you. Then add bench notes as you work. Your dashboard will
                fill in as you go.
              </p>
            </div>
            <ol className="grid shrink-0 gap-2.5 text-sm lg:w-72">
              {[
                "Log the item and the owner's words",
                "Add a bench note with minutes",
                "Move it to Ready for pickup",
              ].map((step, index) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-forest text-[0.68rem] font-bold text-cream">
                    {index + 1}
                  </span>
                  <span className="pt-0.5 font-semibold text-ink">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
        {/* Recent activity */}
        <section
          aria-labelledby="recent-title"
          className="overflow-hidden rounded-3xl border border-line bg-cream shadow-card"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4.5 sm:px-6">
            <div>
              <h2
                id="recent-title"
                className="font-display text-xl font-semibold tracking-[-0.01em]"
              >
                Recent activity
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                The tickets you touched most recently.
              </p>
            </div>
            <Link
              href="/tickets"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg text-sm font-semibold text-forest transition-colors hover:text-forest-dark"
            >
              View all
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-forest-soft text-forest-dark">
                <ClipboardList className="size-5.5" aria-hidden="true" />
              </span>
              <p className="mt-3.5 font-semibold text-ink">Nothing logged yet</p>
              <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">
                Your latest tickets will show up here, newest first.
              </p>
              <CreateTicketDialog
                defaultPriority={profile.default_priority}
                defaultReceivedOn={today}
                triggerLabel="Log your first repair"
                triggerVariant="clay"
                triggerClassName="mt-5"
              />
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((ticket) => (
                <li key={ticket.id}>
                  <Link
                    href={`/tickets/${ticket.id}`}
                    className="flex items-center gap-3.5 px-5 py-4 transition-colors hover:bg-paper/50 sm:px-6"
                  >
                    <CategoryIcon category={ticket.category} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">
                        {ticket.item_name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {ticket.owner_name} ·{" "}
                        {CATEGORY_META[ticket.category].label}
                      </p>
                    </div>
                    <div className="hidden shrink-0 sm:block">
                      <StatusBadge status={ticket.status} />
                    </div>
                    <span className="hidden w-20 shrink-0 text-right text-xs text-muted lg:block">
                      {formatDateOnly(ticket.updated_at.slice(0, 10))}
                    </span>
                    <ArrowRight
                      className="size-4 shrink-0 text-muted"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          {/* Pickup shelf */}
          <section
            aria-labelledby="pickup-title"
            className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="pickup-title"
                className="font-display text-xl font-semibold tracking-[-0.01em]"
              >
                Pickup shelf
              </h2>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[0.7rem] font-bold text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
                {ready.length} ready
              </span>
            </div>

            {ready.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-line-strong bg-paper/40 px-4 py-6 text-center">
                <CircleCheck
                  className="mx-auto size-6 text-moss"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-semibold text-ink">
                  Nothing waiting for pickup
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Move a ticket to “Ready for pickup” and it will wait here
                  until its owner collects it.
                </p>
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {ready.map((ticket) => {
                  const late = isOverdue(ticket.target_date, ticket.status);
                  const days = overdueDays(ticket.target_date, ticket.status);
                  return (
                    <li key={ticket.id}>
                      <Link
                        href={`/tickets/${ticket.id}`}
                        className="flex items-center gap-3 rounded-2xl border border-line bg-paper/45 p-3 transition-colors hover:border-forest/30 hover:bg-white"
                      >
                        <CategoryIcon category={ticket.category} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink">
                            {ticket.item_name}
                          </p>
                          <p className="truncate text-xs text-muted">
                            {ticket.owner_name}
                            {ticket.target_date
                              ? ` · ${late ? `${days}d overdue` : formatDateShort(ticket.target_date)}`
                              : ""}
                          </p>
                        </div>
                        <span
                          className={
                            late
                              ? "shrink-0 text-xs font-bold text-rose-700"
                              : "shrink-0 text-xs font-semibold text-emerald-700"
                          }
                        >
                          {late ? "Overdue" : "Ready"}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* By category */}
          {categoryRows.length > 0 ? (
            <section
              aria-labelledby="category-title"
              className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <h2
                  id="category-title"
                  className="font-display text-xl font-semibold tracking-[-0.01em]"
                >
                  What you repair most
                </h2>
                <span className="text-xs font-semibold text-muted">
                  {stats.total_tickets} total
                </span>
              </div>
              <ul className="mt-4 space-y-3.5">
                {categoryRows.map((row) => {
                  const width = Math.max(
                    8,
                    Math.round((row.count / maxCategoryCount) * 100),
                  );
                  const meta = CATEGORY_META[row.category];
                  return (
                    <li key={row.category}>
                      <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                        <span className="flex items-center gap-2 font-semibold text-ink">
                          <CategoryIcon category={row.category} size="sm" />
                          {meta.plural}
                        </span>
                        <span className="tabular-nums font-bold text-ink">
                          {row.count}
                        </span>
                      </div>
                      <div
                        className="h-2 overflow-hidden rounded-full bg-paper"
                        role="presentation"
                      >
                        <div
                          className="h-full rounded-full bg-forest"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>

              {rate !== null ? (
                <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
                  <span className="font-bold text-ink">{rate}% fix rate</span>{" "}
                  across {resolved} resolved{" "}
                  {resolved === 1 ? "ticket" : "tickets"}. Every repair counts,
                  even the ones that teach us what not to try.
                </p>
              ) : null}
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
