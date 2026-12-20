import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList, Search } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/tickets/pagination";
import { CreateTicketDialog } from "@/components/tickets/create-ticket-dialog";
import { TicketFilterBar } from "@/components/tickets/ticket-filters";
import { TicketList } from "@/components/tickets/ticket-list";
import { buttonStyles } from "@/components/ui/button";
import { InlineNotice } from "@/components/ui/form";
import { requireProfile } from "@/lib/auth";
import { OPEN_STATUSES, TICKETS_PAGE_SIZE } from "@/lib/constants";
import { todayISO } from "@/lib/format";
import {
  activeFilterCount,
  buildTicketsHref,
  parseTicketFilters,
  sanitizeSearchTerm,
} from "@/lib/ticket-query";

export const metadata: Metadata = {
  title: "Tickets",
  description: "Search, filter and sort the repair tickets on your bench.",
};

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  const { supabase, user, profile } = await requireProfile();
  const params = await searchParams;
  const filters = parseTicketFilters(params);
  const newOpen = first(params.new) === "1";
  const justDeleted = first(params.deleted) === "1";

  const from = (filters.page - 1) * TICKETS_PAGE_SIZE;
  const to = from + TICKETS_PAGE_SIZE - 1;

  let query = supabase
    .from("tickets")
    .select("*", { count: "exact" })
    .eq("user_id", user.id);

  if (filters.status !== "all") query = query.eq("status", filters.status);
  if (filters.category !== "all") query = query.eq("category", filters.category);
  if (filters.priority !== "all") query = query.eq("priority", filters.priority);

  const today = todayISO();
  if (filters.target === "overdue") {
    query = query.lt("target_date", today).in("status", [...OPEN_STATUSES]);
  } else if (filters.target === "upcoming") {
    query = query.gte("target_date", today).in("status", [...OPEN_STATUSES]);
  } else if (filters.target === "none") {
    query = query.is("target_date", null);
  }

  const term = sanitizeSearchTerm(filters.q);
  if (term) {
    query = query.or(
      [
        `item_name.ilike.%${term}%`,
        `owner_name.ilike.%${term}%`,
        `issue.ilike.%${term}%`,
        `diagnosis.ilike.%${term}%`,
        `resolution_note.ilike.%${term}%`,
      ].join(","),
    );
  }

  if (filters.sort === "oldest") {
    query = query.order("created_at", { ascending: true });
  } else if (filters.sort === "target_asc") {
    query = query
      .order("target_date", { ascending: true, nullsFirst: false })
      .order("updated_at", { ascending: false });
  } else if (filters.sort === "priority") {
    query = query
      .order("priority", { ascending: false })
      .order("updated_at", { ascending: false });
  } else {
    query = query.order("updated_at", { ascending: false });
  }

  const { data, count, error } = await query.range(from, to);
  if (error) {
    console.error("TicketsPage query failed:", error.message);
    throw new Error("Could not load your tickets. Please try again.");
  }

  const tickets = data ?? [];
  const total = count ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / TICKETS_PAGE_SIZE));
  const activeFilters = activeFilterCount(filters);
  const cleanHref = buildTicketsHref(filters, { includePage: true });
  const filterKey = [
    filters.q,
    filters.status,
    filters.category,
    filters.priority,
    filters.target,
    filters.sort,
  ].join("|");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tickets"
        title="Everything on your bench."
        description="Search, filter and sort every repair you have logged. Each ticket is visible only to you."
        actions={
            <CreateTicketDialog
            key={newOpen ? "new-open" : "new-closed"}
            defaultOpen={newOpen}
            defaultPriority={profile.default_priority}
            defaultReceivedOn={today}
            closeHref={cleanHref}
          />
        }
      />

      {justDeleted ? (
        <InlineNotice tone="success">
          Ticket deleted. It is no longer on your bench.
        </InlineNotice>
      ) : null}

      <TicketFilterBar
        key={filterKey}
        filters={filters}
        resultCount={total}
      />

      {tickets.length === 0 ? (
        activeFilters > 0 ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-line-strong bg-cream/70 px-6 py-14 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-forest-soft text-forest-dark">
              <Search className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-semibold tracking-[-0.015em]">
              No tickets match these filters
            </h2>
            <p className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-muted">
              {filters.q
                ? `Nothing came up for “${filters.q}” with the current filters. Try a shorter word or clear a filter.`
                : "Try a different status, category or date filter. Your tickets are still here."}
            </p>
            <Link
              href="/tickets"
              className={buttonStyles({ variant: "secondary", className: "mt-6" })}
            >
              Clear all filters
            </Link>
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-3xl border border-line bg-cream px-6 py-14 text-center shadow-card">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 size-52 rounded-full bg-mustard/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-12 size-56 rounded-full bg-forest-soft/80"
            />
            <div className="relative mx-auto flex max-w-md flex-col items-center">
              <span className="flex size-16 items-center justify-center rounded-2xl bg-forest text-cream shadow-[0_14px_30px_-16px_rgba(31,91,72,0.9)]">
                <ClipboardList className="size-7" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-balance font-display text-3xl font-semibold tracking-[-0.02em]">
                Your bench is clear
              </h2>
              <p className="mt-2.5 text-pretty text-sm leading-relaxed text-muted">
                When something arrives, give it a ticket. Add what the owner
                told you, snap a photo, and jot down bench notes as you work.
              </p>
              <CreateTicketDialog
                defaultPriority={profile.default_priority}
                defaultReceivedOn={today}
                triggerLabel="Log your first repair"
                triggerSize="lg"
                triggerClassName="mt-6"
                closeHref={cleanHref}
              />
            </div>
          </div>
        )
      ) : (
        <>
          <TicketList tickets={tickets} />
          <Pagination
            page={filters.page}
            pageCount={pageCount}
            buildHref={(page) =>
              buildTicketsHref(filters, { includePage: true, page })
            }
          />
        </>
      )}
    </div>
  );
}
