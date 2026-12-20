import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  pageCount,
  buildHref,
}: {
  page: number;
  pageCount: number;
  buildHref: (page: number) => string;
}) {
  if (pageCount <= 1) return null;

  return (
    <nav
      aria-label="Ticket pages"
      className="flex flex-col items-center justify-between gap-3 sm:flex-row"
    >
      <p className="text-xs text-muted">
        Page <span className="font-semibold text-ink">{page}</span> of{" "}
        <span className="font-semibold text-ink">{pageCount}</span>
      </p>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link
            href={buildHref(page - 1)}
            className={buttonStyles({ variant: "secondary", size: "sm" })}
            rel="prev"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(buttonStyles({ variant: "secondary", size: "sm" }), "pointer-events-none opacity-45")}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </span>
        )}

        {page < pageCount ? (
          <Link
            href={buildHref(page + 1)}
            className={buttonStyles({ variant: "secondary", size: "sm" })}
            rel="next"
          >
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(buttonStyles({ variant: "secondary", size: "sm" }), "pointer-events-none opacity-45")}
          >
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}
