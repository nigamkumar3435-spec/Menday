import type {
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/lib/database.types";

export const APP_NAME = "Menday";
export const APP_TAGLINE = "A calmer bench for repair cafés.";

export const TICKET_STATUSES = [
  "intake",
  "diagnosing",
  "waiting_part",
  "ready",
  "collected",
  "unrepairable",
] as const satisfies readonly TicketStatus[];

export const OPEN_STATUSES = [
  "intake",
  "diagnosing",
  "waiting_part",
] as const satisfies readonly TicketStatus[];

export const TICKET_PRIORITIES = [
  "low",
  "medium",
  "high",
] as const satisfies readonly TicketPriority[];

export const TICKET_CATEGORIES = [
  "electronics",
  "appliance",
  "clothing",
  "furniture",
  "bicycle",
  "toy",
  "other",
] as const satisfies readonly TicketCategory[];

export const STATUS_META: Record<
  TicketStatus,
  { label: string; description: string; badge: string; dot: string }
> = {
  intake: {
    label: "Intake",
    description: "Just arrived. Not looked at yet.",
    badge: "bg-stone-100 text-stone-700 ring-stone-500/20",
    dot: "bg-stone-500",
  },
  diagnosing: {
    label: "On the bench",
    description: "A volunteer is finding the fault.",
    badge: "bg-sky-50 text-sky-800 ring-sky-600/20",
    dot: "bg-sky-600",
  },
  waiting_part: {
    label: "Waiting for a part",
    description: "Paused until a part or tool arrives.",
    badge: "bg-amber-50 text-amber-900 ring-amber-600/25",
    dot: "bg-amber-500",
  },
  ready: {
    label: "Ready for pickup",
    description: "Fixed and waiting for its owner.",
    badge: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
    dot: "bg-emerald-600",
  },
  collected: {
    label: "Collected",
    description: "Back home with its owner.",
    badge: "bg-teal-50 text-teal-800 ring-teal-600/20",
    dot: "bg-teal-600",
  },
  unrepairable: {
    label: "Beyond repair",
    description: "We could not save this one.",
    badge: "bg-rose-50 text-rose-800 ring-rose-600/20",
    dot: "bg-rose-600",
  },
};

export const PRIORITY_META: Record<
  TicketPriority,
  { label: string; description: string; badge: string; dot: string }
> = {
  low: {
    label: "Low",
    description: "No rush.",
    badge: "bg-stone-50 text-stone-700 ring-stone-400/30",
    dot: "bg-stone-400",
  },
  medium: {
    label: "Medium",
    description: "Normal turnaround.",
    badge: "bg-amber-50 text-amber-900 ring-amber-500/30",
    dot: "bg-amber-500",
  },
  high: {
    label: "High",
    description: "Needed soon or emotionally important.",
    badge: "bg-clay-soft text-clay-dark ring-clay/30",
    dot: "bg-clay",
  },
};

export const CATEGORY_META: Record<
  TicketCategory,
  { label: string; plural: string; hint: string; tint: string }
> = {
  electronics: {
    label: "Electronics",
    plural: "Electronics",
    hint: "Laptops, radios, lamps, cables",
    tint: "bg-sky-50 text-sky-800",
  },
  appliance: {
    label: "Appliance",
    plural: "Appliances",
    hint: "Toasters, kettles, mixers, fans",
    tint: "bg-amber-50 text-amber-900",
  },
  clothing: {
    label: "Clothing",
    plural: "Clothing",
    hint: "Coats, jeans, knitwear, zips",
    tint: "bg-rose-50 text-rose-800",
  },
  furniture: {
    label: "Furniture",
    plural: "Furniture",
    hint: "Chairs, stools, drawers, frames",
    tint: "bg-lime-50 text-lime-900",
  },
  bicycle: {
    label: "Bicycle",
    plural: "Bicycles",
    hint: "Brakes, chains, gears, punctures",
    tint: "bg-teal-50 text-teal-800",
  },
  toy: {
    label: "Toy",
    plural: "Toys",
    hint: "Soft toys, wooden toys, games",
    tint: "bg-violet-50 text-violet-800",
  },
  other: {
    label: "Something else",
    plural: "Other items",
    hint: "Anything that deserves another go",
    tint: "bg-stone-100 text-stone-700",
  },
};

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest activity" },
  { value: "oldest", label: "Oldest first" },
  { value: "target_asc", label: "Target date" },
  { value: "priority", label: "Highest priority" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

export const DEFAULT_SORT: SortOption = "newest";
export const TICKETS_PAGE_SIZE = 8;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const ALLOWED_PHOTO_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export const PHOTO_BUCKET = "ticket-photos";

export function isTicketStatus(value: unknown): value is TicketStatus {
  return (
    typeof value === "string" &&
    (TICKET_STATUSES as readonly string[]).includes(value)
  );
}

export function isTicketCategory(value: unknown): value is TicketCategory {
  return (
    typeof value === "string" &&
    (TICKET_CATEGORIES as readonly string[]).includes(value)
  );
}

export function isTicketPriority(value: unknown): value is TicketPriority {
  return (
    typeof value === "string" &&
    (TICKET_PRIORITIES as readonly string[]).includes(value)
  );
}

export function isSortOption(value: unknown): value is SortOption {
  return (
    typeof value === "string" &&
    SORT_OPTIONS.some((option) => option.value === value)
  );
}
