import {
  CATEGORY_META,
  DEFAULT_SORT,
  PRIORITY_META,
  SORT_OPTIONS,
  STATUS_META,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  isSortOption,
  isTicketCategory,
  isTicketPriority,
  isTicketStatus,
  type SortOption,
} from "@/lib/constants";
import type {
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/lib/database.types";

export const TARGET_FILTERS = ["all", "overdue", "upcoming", "none"] as const;
export type TargetFilter = (typeof TARGET_FILTERS)[number];

export type TicketFilters = {
  q: string;
  status: TicketStatus | "all";
  category: TicketCategory | "all";
  priority: TicketPriority | "all";
  target: TargetFilter;
  sort: SortOption;
  page: number;
};

type RawSearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function parseTicketFilters(params: RawSearchParams): TicketFilters {
  const status = first(params.status);
  const category = first(params.category);
  const priority = first(params.priority);
  const sort = first(params.sort);
  const target = first(params.target);
  const pageValue = Number.parseInt(first(params.page), 10);

  return {
    q: first(params.q).trim().slice(0, 80),
    status: isTicketStatus(status) ? status : "all",
    category: isTicketCategory(category) ? category : "all",
    priority: isTicketPriority(priority) ? priority : "all",
    target: (TARGET_FILTERS as readonly string[]).includes(target)
      ? (target as TargetFilter)
      : "all",
    sort: isSortOption(sort) ? sort : DEFAULT_SORT,
    page: Number.isFinite(pageValue) && pageValue > 1 ? Math.min(pageValue, 10000) : 1,
  };
}

export function activeFilterCount(filters: TicketFilters): number {
  return [
    filters.q !== "",
    filters.status !== "all",
    filters.category !== "all",
    filters.priority !== "all",
    filters.target !== "all",
    filters.sort !== DEFAULT_SORT,
  ].filter(Boolean).length;
}

/** Build a /tickets URL from filters, keeping only non-default values. */
export function buildTicketsHref(
  filters: Partial<TicketFilters>,
  options: { includePage?: boolean; page?: number } = {},
): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.status && filters.status !== "all") params.set("status", filters.status);
  if (filters.category && filters.category !== "all") {
    params.set("category", filters.category);
  }
  if (filters.priority && filters.priority !== "all") {
    params.set("priority", filters.priority);
  }
  if (filters.target && filters.target !== "all") params.set("target", filters.target);
  if (filters.sort && filters.sort !== DEFAULT_SORT) params.set("sort", filters.sort);
  const page = options.page ?? (options.includePage ? filters.page : undefined);
  if (page && page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return query ? `/tickets?${query}` : "/tickets";
}

/** Keep user input safe for a PostgREST `or` filter with ilike patterns. */
export function sanitizeSearchTerm(value: string): string {
  return value
    .replace(/[%_,()\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

export const FILTER_OPTIONS = {
  statuses: TICKET_STATUSES.map((value) => ({
    value,
    label: STATUS_META[value].label,
  })),
  categories: TICKET_CATEGORIES.map((value) => ({
    value,
    label: CATEGORY_META[value].plural,
  })),
  priorities: TICKET_PRIORITIES.map((value) => ({
    value,
    label: PRIORITY_META[value].label,
  })),
  sorts: SORT_OPTIONS.map((option) => ({ value: option.value, label: option.label })),
  targets: [
    { value: "overdue", label: "Overdue" },
    { value: "upcoming", label: "Due today or later" },
    { value: "none", label: "No target date" },
  ],
};
