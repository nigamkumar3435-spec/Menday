"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition, type FormEvent } from "react";
import { Check, LoaderCircle, Search, X } from "lucide-react";

import { buttonStyles } from "@/components/ui/button";
import { inputClass, selectClass } from "@/components/ui/form";
import {
  activeFilterCount,
  buildTicketsHref,
  FILTER_OPTIONS,
  type TicketFilters,
} from "@/lib/ticket-query";
import { cn } from "@/lib/utils";

function FilterLabel({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted"
    >
      {children}
    </label>
  );
}

export function TicketFilterBar({
  filters,
  resultCount,
}: {
  filters: TicketFilters;
  resultCount: number;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const active = activeFilterCount(filters);
  const clearHref = "/tickets";

  function navigateTo(href: string) {
    startTransition(() => {
      router.push(href, { scroll: false });
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const params = new URLSearchParams();
    for (const [key, value] of data.entries()) {
      const text = String(value).trim();
      if (!text || text === "all") continue;
      params.set(key, text);
    }
    const query = params.toString();
    navigateTo(query ? `/tickets?${query}` : "/tickets");
  }

  return (
    <form
      method="get"
      action="/tickets"
      onSubmit={handleSubmit}
      role="search"
      aria-label="Filter tickets"
      className="rounded-3xl border border-line bg-cream p-4 shadow-card sm:p-5"
    >
      {/* Android Material 3 quick status filter chips */}
      <div
        role="group"
        aria-label="Quick status filters"
        className="no-scrollbar -mx-1 mb-4 flex items-center gap-2 overflow-x-auto px-1 pb-1"
      >
        <button
          type="button"
          onClick={() => navigateTo(buildTicketsHref({ ...filters, status: "all" }))}
          className={cn(
            "android-press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors",
            filters.status === "all"
              ? "border-forest-soft bg-forest-soft text-forest-dark"
              : "border-line-strong bg-white text-muted hover:bg-paper hover:text-ink",
          )}
        >
          {filters.status === "all" ? (
            <Check className="size-3.5" aria-hidden="true" />
          ) : null}
          All
        </button>

        {FILTER_OPTIONS.statuses.map((option) => {
          const selected = filters.status === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() =>
                navigateTo(
                  buildTicketsHref({
                    ...filters,
                    status: selected ? "all" : option.value,
                  }),
                )
              }
              className={cn(
                "android-press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors",
                selected
                  ? "border-forest-soft bg-forest-soft text-forest-dark"
                  : "border-line-strong bg-white text-muted hover:bg-paper hover:text-ink",
              )}
            >
              {selected ? <Check className="size-3.5" aria-hidden="true" /> : null}
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-[minmax(0,1.8fr)_repeat(5,minmax(0,1fr))_auto] 2xl:items-end">
        <div className="sm:col-span-2 lg:col-span-2 2xl:col-span-1">
          <FilterLabel htmlFor="ticket-search">Search</FilterLabel>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="ticket-search"
              name="q"
              type="search"
              defaultValue={filters.q}
              maxLength={80}
              placeholder="Item, owner or problem…"
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        <div>
          <FilterLabel htmlFor="filter-status">Status</FilterLabel>
          <select
            id="filter-status"
            name="status"
            defaultValue={filters.status}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
            className={selectClass}
          >
            <option value="all">All statuses</option>
            {FILTER_OPTIONS.statuses.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <FilterLabel htmlFor="filter-category">Category</FilterLabel>
          <select
            id="filter-category"
            name="category"
            defaultValue={filters.category}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
            className={selectClass}
          >
            <option value="all">All categories</option>
            {FILTER_OPTIONS.categories.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <FilterLabel htmlFor="filter-priority">Priority</FilterLabel>
          <select
            id="filter-priority"
            name="priority"
            defaultValue={filters.priority}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
            className={selectClass}
          >
            <option value="all">Any priority</option>
            {FILTER_OPTIONS.priorities.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <FilterLabel htmlFor="filter-target">Target date</FilterLabel>
          <select
            id="filter-target"
            name="target"
            defaultValue={filters.target}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
            className={selectClass}
          >
            <option value="all">Any due date</option>
            {FILTER_OPTIONS.targets.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <FilterLabel htmlFor="filter-sort">Sort by</FilterLabel>
          <select
            id="filter-sort"
            name="sort"
            defaultValue={filters.sort === "newest" ? "" : filters.sort}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
            className={selectClass}
          >
            {FILTER_OPTIONS.sorts.map((option) => (
              <option key={option.value} value={option.value === "newest" ? "" : option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3 2xl:col-span-1">
          <button
            type="submit"
            disabled={isPending}
            className={buttonStyles({ className: "flex-1 2xl:flex-none" })}
          >
            {isPending ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Search className="size-4" aria-hidden="true" />
            )}
            Search
          </button>
          {active > 0 ? (
            <Link
              href={clearHref}
              className={buttonStyles({ variant: "ghost", className: "px-3" })}
              aria-label="Clear all filters"
            >
              <X className="size-4" aria-hidden="true" />
              Clear
            </Link>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/80 pt-3.5 text-xs text-muted">
        <p aria-live="polite" className="inline-flex items-center gap-2">
          <span>
            <span className="font-semibold text-ink">{resultCount}</span>{" "}
            {resultCount === 1 ? "ticket" : "tickets"} found
          </span>
          {isPending ? (
            <LoaderCircle className="size-3.5 animate-spin text-forest" aria-hidden="true" />
          ) : null}
        </p>
        {active > 0 ? (
          <Link
            href={buildTicketsHref({})}
            className="font-semibold text-forest underline decoration-forest/30 underline-offset-4 hover:decoration-forest"
          >
            Start over
          </Link>
        ) : null}
      </div>
    </form>
  );
}
