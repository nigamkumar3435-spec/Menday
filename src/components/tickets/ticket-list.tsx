import Link from "next/link";
import { CalendarDays, ChevronRight } from "lucide-react";

import {
  CategoryIcon,
  PriorityBadge,
  StatusBadge,
} from "@/components/tickets/badges";
import { CATEGORY_META } from "@/lib/constants";
import type { Ticket } from "@/lib/database.types";
import {
  formatDateOnly,
  formatDateShort,
  isOverdue,
  overdueDays,
} from "@/lib/format";

function TargetCell({ ticket }: { ticket: Ticket }) {
  if (!ticket.target_date) {
    return <span className="text-muted">No target</span>;
  }
  const overdue = isOverdue(ticket.target_date, ticket.status);
  const days = overdueDays(ticket.target_date, ticket.status);
  return (
    <span className="inline-flex flex-col gap-0.5">
      <span className={overdue ? "font-semibold text-rose-700" : "text-ink"}>
        {formatDateShort(ticket.target_date)}
      </span>
      {overdue ? (
        <span className="text-[0.68rem] font-semibold text-rose-700">
          {days === 1 ? "1 day overdue" : `${days} days overdue`}
        </span>
      ) : null}
    </span>
  );
}

export function TicketList({ tickets }: { tickets: Ticket[] }) {
  return (
    <div>
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-3xl border border-line bg-cream shadow-card md:block">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">
            Your repair tickets. Open a row to see the full ticket.
          </caption>
          <thead className="bg-paper/65 text-[0.68rem] uppercase tracking-[0.12em] text-muted">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-bold">
                Item
              </th>
              <th scope="col" className="px-4 py-3.5 font-bold">
                Status
              </th>
              <th scope="col" className="px-4 py-3.5 font-bold">
                Priority
              </th>
              <th scope="col" className="px-4 py-3.5 font-bold">
                Target
              </th>
              <th scope="col" className="px-5 py-3.5 text-right font-bold">
                Updated
              </th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr
                key={ticket.id}
                className="relative border-t border-line transition-colors hover:bg-paper/45"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3.5">
                    <CategoryIcon category={ticket.category} />
                    <div className="min-w-0">
                      <Link
                        href={`/tickets/${ticket.id}`}
                        className="font-semibold text-ink after:absolute after:inset-0 after:content-[''] hover:text-forest focus-visible:outline-none"
                      >
                        {ticket.item_name}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {ticket.owner_name} · {CATEGORY_META[ticket.category].label}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <StatusBadge status={ticket.status} />
                </td>
                <td className="px-4 py-4">
                  <PriorityBadge priority={ticket.priority} />
                </td>
                <td className="px-4 py-4 text-xs">
                  <TargetCell ticket={ticket} />
                </td>
                <td className="px-5 py-4 text-right">
                  <span className="inline-flex items-center gap-2 whitespace-nowrap text-xs text-muted">
                    {formatDateOnly(ticket.updated_at.slice(0, 10))}
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile / Android cards */}
      <ul className="space-y-3 md:hidden">
        {tickets.map((ticket) => (
          <li key={ticket.id}>
            <Link
              href={`/tickets/${ticket.id}`}
              className="android-press block rounded-2xl border border-line bg-cream p-4 shadow-card transition hover:border-forest/30 active:bg-paper/60"
            >
              <div className="flex items-start gap-3">
                <CategoryIcon category={ticket.category} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-snug text-ink">
                    {ticket.item_name}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {ticket.owner_name} · {CATEGORY_META[ticket.category].label}
                  </p>
                </div>
                <ChevronRight className="mt-1 size-4 shrink-0 text-muted" aria-hidden="true" />
              </div>
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <StatusBadge status={ticket.status} />
                <PriorityBadge priority={ticket.priority} />
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                <TargetCell ticket={ticket} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
