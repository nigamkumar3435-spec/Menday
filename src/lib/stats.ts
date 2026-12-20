import type { Json } from "@/lib/database.types";

export type TicketStats = {
  total_tickets: number;
  open_tickets: number;
  ready_count: number;
  collected_count: number;
  fixed_count: number;
  unrepairable_count: number;
  tickets_this_month: number;
  total_minutes: number;
  minutes_this_month: number;
  active_volunteers: number;
  by_category: Record<string, number>;
  by_status: Record<string, number>;
};

function num(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function categoryMap(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, number> = {};
  for (const [key, raw] of Object.entries(value as Record<string, Json>)) {
    out[key] = num(raw);
  }
  return out;
}

export function parseStats(raw: unknown): TicketStats {
  const data =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};

  return {
    total_tickets: num(data.total_tickets),
    open_tickets: num(data.open_tickets),
    ready_count: num(data.ready_count),
    collected_count: num(data.collected_count),
    fixed_count: num(data.fixed_count),
    unrepairable_count: num(data.unrepairable_count),
    tickets_this_month: num(data.tickets_this_month),
    total_minutes: num(data.total_minutes),
    minutes_this_month: num(data.minutes_this_month),
    active_volunteers: num(data.active_volunteers),
    by_category: categoryMap(data.by_category),
    by_status: categoryMap(data.by_status),
  };
}

/** Share of resolved tickets that were fixed or made ready. Null if none resolved yet. */
export function fixRatePercent(stats: TicketStats): number | null {
  const resolved = stats.fixed_count + stats.unrepairable_count;
  if (resolved === 0) return null;
  return Math.round((stats.fixed_count / resolved) * 100);
}
