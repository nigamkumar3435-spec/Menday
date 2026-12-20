import {
  Armchair,
  Laptop,
  Microwave,
  Package,
  PersonCycling,
  Puzzle,
  Shirt,
} from "lucide-react";
import type { ComponentType } from "react";

import {
  CATEGORY_META,
  PRIORITY_META,
  STATUS_META,
} from "@/lib/constants";
import type {
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/lib/database.types";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS: Record<
  TicketCategory,
  ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>
> = {
  electronics: Laptop,
  appliance: Microwave,
  clothing: Shirt,
  furniture: Armchair,
  bicycle: PersonCycling,
  toy: Puzzle,
  other: Package,
};

export function CategoryIcon({
  category,
  size = "md",
  className,
}: {
  category: TicketCategory;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const Icon = CATEGORY_ICONS[category];
  const meta = CATEGORY_META[category];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-xl",
        meta.tint,
        size === "sm" && "size-8",
        size === "md" && "size-10",
        size === "lg" && "size-12 rounded-2xl",
        className,
      )}
    >
      <Icon
        className={cn(
          size === "sm" && "size-4",
          size === "md" && "size-5",
          size === "lg" && "size-5.5",
        )}
        aria-hidden="true"
      />
    </span>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: TicketStatus;
  className?: string;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.7rem] font-bold leading-none ring-1 ring-inset",
        meta.badge,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function PriorityBadge({
  priority,
  className,
}: {
  priority: TicketPriority;
  className?: string;
}) {
  const meta = PRIORITY_META[priority];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.7rem] font-bold leading-none ring-1 ring-inset",
        meta.badge,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden="true" />
      {meta.label} priority
    </span>
  );
}
