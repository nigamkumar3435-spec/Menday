import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  CircleCheck,
  ClipboardList,
  NotebookPen,
  Stethoscope,
  Timer,
  Users,
} from "lucide-react";

import { ScrollToTop } from "@/components/layout/scroll-to-top";
import { StatusForm } from "@/components/tickets/status-form";
import {
  CategoryIcon,
  PriorityBadge,
  StatusBadge,
} from "@/components/tickets/badges";
import { DeleteTicketDialog } from "@/components/tickets/delete-ticket-dialog";
import { EditTicketDialog } from "@/components/tickets/edit-ticket-dialog";
import { NoteCard, NoteComposer } from "@/components/tickets/notes";
import { OutcomeForm } from "@/components/tickets/outcome-form";
import { PhotoPanel } from "@/components/tickets/photo-panel";
import { InlineNotice } from "@/components/ui/form";
import { requireProfile } from "@/lib/auth";
import { isUuid } from "@/lib/auth-utils";
import { CATEGORY_META, PHOTO_BUCKET } from "@/lib/constants";
import {
  formatDateOnly,
  formatHours,
  formatTimestamp,
  isOverdue,
  overdueDays,
  shortTicketCode,
} from "@/lib/format";

export const metadata: Metadata = {
  title: "Ticket",
  description: "Inspect and update a repair ticket on your bench.",
};

export default async function TicketDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  if (!isUuid(id)) notFound();

  const { supabase, user } = await requireProfile();

  const { data: ticket, error } = await supabase
    .from("tickets")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("TicketDetailPage ticket query failed:", error.message);
    throw new Error("Could not load this ticket. Please try again.");
  }
  if (!ticket) notFound();

  const { data: notes, error: notesError } = await supabase
    .from("repair_notes")
    .select("*")
    .eq("ticket_id", ticket.id)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (notesError) {
    console.error("TicketDetailPage notes query failed:", notesError.message);
    throw new Error("Could not load the bench notes. Please try again.");
  }

  let photoUrl: string | null = null;
  if (ticket.photo_path) {
    const signed = await supabase.storage
      .from(PHOTO_BUCKET)
      .createSignedUrl(ticket.photo_path, 3600);
    if (signed.error) {
      console.error("TicketDetailPage photo signing failed:", signed.error.message);
    } else {
      photoUrl = signed.data?.signedUrl ?? null;
    }
  }

  const noteList = notes ?? [];
  const totalMinutes = noteList.reduce(
    (sum, note) => sum + (note.minutes_spent ?? 0),
    0,
  );
  const overdue = isOverdue(ticket.target_date, ticket.status);
  const daysLate = overdueDays(ticket.target_date, ticket.status);

  return (
    <div className="space-y-6">
      {query.created === "1" ? <ScrollToTop /> : null}

      <Link
        href="/tickets"
        className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-muted transition-colors hover:text-ink"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        All tickets
      </Link>

      {query.created === "1" ? (
        <InlineNotice tone="success" className="flex items-start gap-2.5">
          <CircleCheck className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold">Ticket logged.</strong> Add bench
            notes as you work, and move the status along when it is ready.
          </span>
        </InlineNotice>
      ) : null}

      {/* Ticket header */}
      <header className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <CategoryIcon
              category={ticket.category}
              size="lg"
              className="hidden sm:inline-flex"
            />
            <div className="min-w-0">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-clay-dark">
                Ticket {shortTicketCode(ticket.id)}
              </p>
              <h1 className="mt-1.5 text-balance font-display text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-ink sm:text-4xl">
                {ticket.item_name}
              </h1>
              <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
                <span>
                  For <strong className="font-semibold text-ink">{ticket.owner_name}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>{CATEGORY_META[ticket.category].label}</span>
              </p>
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <StatusBadge status={ticket.status} />
                <PriorityBadge priority={ticket.priority} />
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <EditTicketDialog ticket={ticket} />
            <DeleteTicketDialog
              ticketId={ticket.id}
              itemName={ticket.item_name}
              noteCount={noteList.length}
              hasPhoto={Boolean(ticket.photo_path)}
            />
          </div>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_23rem] xl:items-start">
        <div className="min-w-0 space-y-6">
          {/* Owner's words */}
          <section className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-clay-soft text-clay-dark">
                <ClipboardList className="size-4" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-semibold tracking-[-0.01em]">
                What the owner told us
              </h2>
            </div>
            <p className="mt-3.5 whitespace-pre-wrap break-words text-[0.95rem] leading-relaxed text-ink/90">
              {ticket.issue}
            </p>
          </section>

          <PhotoPanel
            ticketId={ticket.id}
            itemName={ticket.item_name}
            photoUrl={photoUrl}
          />

          {/* Bench notes */}
          <section
            aria-labelledby="bench-notes-title"
            className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-lg bg-forest-soft text-forest-dark">
                  <NotebookPen className="size-4" aria-hidden="true" />
                </span>
                <h2
                  id="bench-notes-title"
                  className="font-display text-xl font-semibold tracking-[-0.01em]"
                >
                  Bench notes
                </h2>
              </div>
              <span className="rounded-full border border-line bg-paper px-2.5 py-1 text-[0.7rem] font-bold text-muted">
                {noteList.length} {noteList.length === 1 ? "note" : "notes"} ·{" "}
                {formatHours(totalMinutes)}
              </span>
            </div>

            <NoteComposer ticketId={ticket.id} />

            {noteList.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-line-strong bg-paper/40 px-5 py-8 text-center">
                <p className="font-semibold text-ink">No bench notes yet</p>
                <p className="mx-auto mt-1 max-w-sm text-pretty text-sm leading-relaxed text-muted">
                  Use the box above to record what you try. Future you (and the
                  next volunteer) will thank you.
                </p>
              </div>
            ) : (
              <ol className="relative mt-6 space-y-5">
                {noteList.map((note) => (
                  <NoteCard
                    key={note.id}
                    ticketId={ticket.id}
                    noteId={note.id}
                    body={note.body}
                    minutesSpent={note.minutes_spent}
                    createdAtIso={note.created_at}
                    createdAtLabel={formatTimestamp(note.created_at)}
                  />
                ))}
              </ol>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <section
            aria-labelledby="handover-title"
            className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-forest-soft text-forest-dark">
                <Users className="size-4" aria-hidden="true" />
              </span>
              <h2
                id="handover-title"
                className="font-display text-xl font-semibold tracking-[-0.01em]"
              >
                Handover card
              </h2>
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted">Owner</dt>
                <dd className="text-right font-semibold text-ink">
                  {ticket.owner_name}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted">Contact</dt>
                <dd className="max-w-[11rem] break-words text-right text-ink">
                  {ticket.owner_contact || <span className="text-muted">Not given</span>}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="inline-flex items-center gap-1.5 text-muted">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  Received
                </dt>
                <dd className="text-right font-semibold text-ink">
                  {formatDateOnly(ticket.received_on)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="inline-flex items-center gap-1.5 text-muted">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  Target
                </dt>
                <dd className="text-right">
                  {ticket.target_date ? (
                    <>
                      <span
                        className={
                          overdue
                            ? "font-semibold text-rose-700"
                            : "font-semibold text-ink"
                        }
                      >
                        {formatDateOnly(ticket.target_date)}
                      </span>
                      {overdue ? (
                        <span className="block text-[0.7rem] font-semibold text-rose-700">
                          {daysLate === 1 ? "1 day overdue" : `${daysLate} days overdue`}
                        </span>
                      ) : null}
                    </>
                  ) : (
                    <span className="text-muted">No target</span>
                  )}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="inline-flex items-center gap-1.5 text-muted">
                  <Timer className="size-3.5" aria-hidden="true" />
                  Bench time
                </dt>
                <dd className="text-right font-semibold text-ink">
                  {formatHours(totalMinutes)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-line pt-5">
              <StatusForm ticketId={ticket.id} currentStatus={ticket.status} />
            </div>
          </section>

          <section
            aria-labelledby="findings-title"
            className="rounded-3xl border border-line bg-cream p-5 shadow-card sm:p-6"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-clay-soft text-clay-dark">
                <Stethoscope className="size-4" aria-hidden="true" />
              </span>
              <h2
                id="findings-title"
                className="font-display text-xl font-semibold tracking-[-0.01em]"
              >
                Diagnosis &amp; outcome
              </h2>
            </div>
            <p className="mt-2 mb-4 text-sm leading-relaxed text-muted">
              Write down the fault and the fix while it is fresh. You can come
              back and edit this at any time.
            </p>
            <OutcomeForm ticket={ticket} />
          </section>
        </div>
      </div>
    </div>
  );
}
