import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  CircleCheck,
  ShieldCheck,
  Timer,
  Users,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { CategoryIcon, StatusBadge } from "@/components/tickets/badges";
import { requireProfile } from "@/lib/auth";
import {
  CATEGORY_META,
  TICKET_CATEGORIES,
  TICKET_STATUSES,
} from "@/lib/constants";
import type { Profile } from "@/lib/database.types";
import {
  formatDateOnly,
  formatDateShort,
  formatHours,
  hoursDecimal,
  initials,
} from "@/lib/format";
import { fixRatePercent, parseStats } from "@/lib/stats";

export const metadata: Metadata = {
  title: "Admin overview",
  description: "Aggregate repair café totals and volunteer directory.",
};

export default async function AdminPage() {
  const { supabase, profile } = await requireProfile();
  if (profile.role !== "admin") redirect("/dashboard");

  const [statsResult, usersResult] = await Promise.all([
    supabase.rpc("admin_ticket_stats", {}),
    supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  if (statsResult.error) {
    console.error("AdminPage stats failed:", statsResult.error.message);
    throw new Error("Could not load the admin totals. Please try again.");
  }
  if (usersResult.error) {
    console.error("AdminPage users failed:", usersResult.error.message);
    throw new Error("Could not load the volunteer directory. Please try again.");
  }

  const stats = parseStats(statsResult.data);
  const users: Profile[] = usersResult.data ?? [];
  const rate = fixRatePercent(stats);
  const resolved = stats.fixed_count + stats.unrepairable_count;

  const categoryRows = TICKET_CATEGORIES.map((category) => ({
    category,
    count: stats.by_category[category] ?? 0,
  }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);
  const maxCategoryCount = Math.max(...categoryRows.map((row) => row.count), 1);

  const statusRows = TICKET_STATUSES.map((status) => ({
    status,
    count: stats.by_status[status] ?? 0,
  }));

  const cards = [
    {
      label: "Tickets logged",
      value: String(stats.total_tickets),
      hint: `${stats.tickets_this_month} added this month`,
      icon: ShieldCheck,
      tone: "bg-forest text-cream",
    },
    {
      label: "Open across all benches",
      value: String(stats.open_tickets),
      hint: "Intake, on the bench and waiting for parts",
      icon: CircleCheck,
      tone: "bg-cream text-ink border border-line",
    },
    {
      label: "Active volunteers",
      value: String(stats.active_volunteers),
      hint: `Across ${users.length} ${users.length === 1 ? "account" : "accounts"}`,
      icon: Users,
      tone: "bg-cream text-ink border border-line",
    },
    {
      label: "Bench hours, all time",
      value: `${hoursDecimal(stats.total_minutes)}h`,
      hint: `${formatHours(stats.total_minutes)} recorded with notes`,
      icon: Timer,
      tone: "bg-cream text-ink border border-line",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin overview"
        title="The whole bench, in totals."
        description="See how the repair café is doing without reading anyone's tickets. Ticket details, photos and notes stay private to each volunteer."
      />

      <section aria-label="Aggregate totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const dark = card.label === "Tickets logged";
          return (
            <article
              key={card.label}
              className={`rounded-3xl p-5 shadow-card ${card.tone}`}
            >
              <div className="flex items-start justify-between gap-3">
                <p
                  className={
                    dark
                      ? "text-[0.7rem] font-bold uppercase tracking-[0.14em] text-mustard"
                      : "text-[0.7rem] font-bold uppercase tracking-[0.14em] text-clay-dark"
                  }
                >
                  {card.label}
                </p>
                <Icon
                  className={dark ? "size-5 text-cream/80" : "size-5 text-moss"}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-4 font-display text-5xl font-semibold leading-none tracking-[-0.035em]">
                {card.value}
              </p>
              <p
                className={
                  dark
                    ? "mt-3 text-sm leading-relaxed text-cream/70"
                    : "mt-3 text-sm leading-relaxed text-muted"
                }
              >
                {card.hint}
              </p>
            </article>
          );
        })}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <section
          aria-labelledby="outcomes-title"
          className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6"
        >
          <h2
            id="outcomes-title"
            className="font-display text-xl font-semibold tracking-[-0.01em]"
          >
            Repair outcomes
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            A fix rate is only shown once at least one ticket is resolved.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-forest-soft p-4">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-forest-dark">
                Fix rate
              </p>
              <p className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-forest-dark">
                {rate === null ? "—" : `${rate}%`}
              </p>
              <p className="mt-1 text-xs text-muted">
                {resolved === 0
                  ? "Nothing resolved yet"
                  : `${stats.fixed_count} fixed or ready of ${resolved} resolved`}
              </p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-4">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-amber-900">
                Ready for pickup
              </p>
              <p className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-ink">
                {stats.ready_count}
              </p>
              <p className="mt-1 text-xs text-muted">
                {stats.collected_count} collected · {stats.unrepairable_count}{" "}
                beyond repair
              </p>
            </div>
          </div>

          <h3 className="mt-6 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-muted">
            Tickets by status
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {statusRows.map((row) => (
              <span
                key={row.status}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-paper/50 px-1.5 py-1.5 pr-3"
              >
                <StatusBadge status={row.status} />
                <span className="text-xs font-bold tabular-nums text-ink">
                  {row.count}
                </span>
              </span>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="categories-title"
          className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6"
        >
          <h2
            id="categories-title"
            className="font-display text-xl font-semibold tracking-[-0.01em]"
          >
            What the café repairs
          </h2>
          {categoryRows.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-line-strong bg-paper/40 px-4 py-8 text-center text-sm text-muted">
              No tickets have been logged yet. Category totals will appear here
              after the first repair.
            </p>
          ) : (
            <ul className="mt-5 space-y-4">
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
                    <div className="h-2 overflow-hidden rounded-full bg-paper">
                      <div
                        className="h-full rounded-full bg-clay"
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section
        aria-labelledby="directory-title"
        className="overflow-hidden rounded-3xl border border-line bg-cream shadow-card"
      >
        <div className="border-b border-line px-5 py-4.5 sm:px-6">
          <h2
            id="directory-title"
            className="font-display text-xl font-semibold tracking-[-0.01em]"
          >
            Volunteer directory
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            Names, emails, workshops and roles for everyone who has signed in.
          </p>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">All registered volunteers</caption>
            <thead className="bg-paper/65 text-[0.68rem] uppercase tracking-[0.12em] text-muted">
              <tr>
                <th scope="col" className="px-6 py-3.5 font-bold">
                  Volunteer
                </th>
                <th scope="col" className="px-4 py-3.5 font-bold">
                  Workshop
                </th>
                <th scope="col" className="px-4 py-3.5 font-bold">
                  Role
                </th>
                <th scope="col" className="px-6 py-3.5 text-right font-bold">
                  Joined
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-line">
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-forest-soft text-xs font-bold text-forest-dark"
                      >
                        {initials(user.full_name)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-ink">
                          {user.full_name || "Volunteer"}
                          {user.id === profile.id ? (
                            <span className="ml-2 text-xs font-normal text-muted">
                              (you)
                            </span>
                          ) : null}
                        </p>
                        <p className="truncate text-xs text-muted">
                          {user.email || "No email on file"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-muted">
                    {user.workshop_name || "—"}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={
                        user.role === "admin"
                          ? "inline-flex items-center rounded-full bg-clay-soft px-2.5 py-1 text-[0.7rem] font-bold text-clay-dark ring-1 ring-inset ring-clay/25"
                          : "inline-flex items-center rounded-full bg-paper px-2.5 py-1 text-[0.7rem] font-bold text-muted ring-1 ring-inset ring-line-strong"
                      }
                    >
                      {user.role === "admin" ? "Admin" : "Volunteer"}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right text-xs text-muted">
                    {formatDateOnly(user.created_at.slice(0, 10))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="divide-y divide-line md:hidden">
          {users.map((user) => (
            <li key={user.id} className="flex items-start gap-3 px-5 py-4">
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-forest-soft text-xs font-bold text-forest-dark"
              >
                {initials(user.full_name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">
                  {user.full_name || "Volunteer"}
                </p>
                <p className="truncate text-xs text-muted">{user.email}</p>
                <p className="mt-1 text-xs text-muted">
                  {user.workshop_name || "No workshop set"} · joined{" "}
                  {formatDateShort(user.created_at.slice(0, 10))}
                </p>
              </div>
              <span
                className={
                  user.role === "admin"
                    ? "shrink-0 rounded-full bg-clay-soft px-2 py-1 text-[0.65rem] font-bold text-clay-dark"
                    : "shrink-0 rounded-full bg-paper px-2 py-1 text-[0.65rem] font-bold text-muted"
                }
              >
                {user.role === "admin" ? "Admin" : "Volunteer"}
              </span>
            </li>
          ))}
        </ul>

        <div className="border-t border-line bg-paper/45 px-5 py-4 text-xs leading-relaxed text-muted sm:px-6">
          <p>
            <span className="font-semibold text-ink">
              To make someone an admin:
            </span>{" "}
            in the Supabase SQL Editor, run{" "}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[0.7rem] text-ink">
              update public.profiles set role = &apos;admin&apos; where email =
              &apos;person@example.com&apos;;
            </code>
            . Admins can see these totals and the directory, but never another
            volunteer&apos;s tickets.
          </p>
        </div>
      </section>
    </div>
  );
}
