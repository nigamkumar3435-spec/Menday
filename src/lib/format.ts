import type { TicketStatus } from "@/lib/database.types";
import { OPEN_STATUSES } from "@/lib/constants";

const DAY_MS = 24 * 60 * 60 * 1000;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Today as YYYY-MM-DD in the runtime's local timezone. */
export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function parseDateOnly(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
  );
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateOnly(value: string | null | undefined): string {
  if (!value) return "—";
  const date = parseDateOnly(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDateShort(value: string | null | undefined): string {
  if (!value) return "—";
  const date = parseDateOnly(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

export function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

export function formatHours(totalMinutes: number): string {
  const minutes = Math.max(0, Math.round(totalMinutes || 0));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}m`;
  if (rest === 0) return `${hours}h`;
  return `${hours}h ${rest}m`;
}

export function hoursDecimal(totalMinutes: number): string {
  const hours = Math.max(0, totalMinutes || 0) / 60;
  if (hours === 0) return "0";
  if (hours < 10) return hours.toFixed(1).replace(/\.0$/, "");
  return String(Math.round(hours));
}

export function initials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function isOpenStatus(status: TicketStatus): boolean {
  return (OPEN_STATUSES as readonly string[]).includes(status);
}

export function isOverdue(targetDate: string | null, status: TicketStatus): boolean {
  if (!targetDate || !isOpenStatus(status)) return false;
  return targetDate < todayISO();
}

export function overdueDays(targetDate: string | null, status: TicketStatus): number {
  if (!targetDate || !isOpenStatus(status)) return 0;
  const target = parseDateOnly(targetDate);
  const today = parseDateOnly(todayISO());
  if (!target || !today) return 0;
  return Math.floor((today.getTime() - target.getTime()) / DAY_MS);
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "there";
}

export function shortTicketCode(id: string): string {
  return id.replace(/-/g, "").slice(0, 6).toUpperCase();
}
