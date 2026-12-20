import Link from "next/link";
import { Search } from "lucide-react";

import { buttonStyles } from "@/components/ui/button";

export default function TicketNotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-clay-soft text-clay-dark">
        <Search className="size-7" aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-balance font-display text-3xl font-semibold tracking-[-0.02em]">
        This ticket is not on your bench.
      </h1>
      <p className="mt-3 text-pretty text-sm leading-relaxed text-muted">
        It may have been deleted, or it may belong to another account. Tickets
        are private to the volunteer who logged them.
      </p>
      <Link href="/tickets" className={buttonStyles({ className: "mt-6" })}>
        Back to tickets
      </Link>
    </div>
  );
}
