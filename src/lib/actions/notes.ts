"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/lib/action-state";
import { nextAttempt } from "@/lib/action-state";
import { requireAuth } from "@/lib/auth";
import { isUuid } from "@/lib/auth-utils";
import {
  fieldErrorsFrom,
  noteInputFromForm,
  noteSchema,
} from "@/lib/validation";

function revalidateTicket(ticketId: string) {
  revalidatePath("/dashboard");
  revalidatePath("/tickets");
  revalidatePath(`/tickets/${ticketId}`);
}

async function ownsTicket(
  supabase: Awaited<ReturnType<typeof requireAuth>>["supabase"],
  ticketId: string,
  userId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("tickets")
    .select("id")
    .eq("id", ticketId)
    .eq("user_id", userId)
    .maybeSingle();
  return !error && Boolean(data);
}

export async function addRepairNote(
  ticketId: string,
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireAuth();
  const attempt = nextAttempt(prevState);

  if (!isUuid(ticketId)) {
    return { ok: false, message: "That ticket could not be found.", attempt };
  }

  const raw = noteInputFromForm(formData);
  const parsed = noteSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the bench note.",
      fieldErrors: fieldErrorsFrom(parsed.error),
      values: raw,
      attempt,
    };
  }

  if (!(await ownsTicket(supabase, ticketId, user.id))) {
    return {
      ok: false,
      message: "That ticket could not be found, or it belongs to another account.",
      values: raw,
      attempt,
    };
  }

  const { error } = await supabase.from("repair_notes").insert({
    ticket_id: ticketId,
    user_id: user.id,
    body: parsed.data.body,
    minutes_spent: parsed.data.minutesSpent,
  });

  if (error) {
    console.error("addRepairNote failed:", error.message);
    return {
      ok: false,
      message: "We could not add that note. Please try again.",
      values: raw,
      attempt,
    };
  }

  revalidateTicket(ticketId);
  return { ok: true, message: "Bench note added.", attempt };
}

export async function updateRepairNote(
  ticketId: string,
  noteId: string,
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireAuth();
  const attempt = nextAttempt(prevState);

  if (!isUuid(ticketId) || !isUuid(noteId)) {
    return { ok: false, message: "That note could not be found.", attempt };
  }

  const raw = noteInputFromForm(formData);
  const parsed = noteSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the bench note.",
      fieldErrors: fieldErrorsFrom(parsed.error),
      values: raw,
      attempt,
    };
  }

  const { data: updated, error } = await supabase
    .from("repair_notes")
    .update({
      body: parsed.data.body,
      minutes_spent: parsed.data.minutesSpent,
    })
    .eq("id", noteId)
    .eq("ticket_id", ticketId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("updateRepairNote failed:", error.message);
    return {
      ok: false,
      message: "We could not save that note. Please try again.",
      values: raw,
      attempt,
    };
  }
  if (!updated) {
    return {
      ok: false,
      message: "That note could not be found, or it belongs to another account.",
      values: raw,
      attempt,
    };
  }

  revalidateTicket(ticketId);
  return { ok: true, message: "Bench note saved.", attempt };
}

export async function deleteRepairNote(
  ticketId: string,
  noteId: string,
  prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireAuth();
  const attempt = nextAttempt(prevState);

  if (!isUuid(ticketId) || !isUuid(noteId)) {
    return { ok: false, message: "That note could not be found.", attempt };
  }

  const { data: deleted, error } = await supabase
    .from("repair_notes")
    .delete()
    .eq("id", noteId)
    .eq("ticket_id", ticketId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("deleteRepairNote failed:", error.message);
    return {
      ok: false,
      message: "We could not delete that note. Please try again.",
      attempt,
    };
  }
  if (!deleted) {
    return {
      ok: false,
      message: "That note could not be found, or it belongs to another account.",
      attempt,
    };
  }

  revalidateTicket(ticketId);
  return { ok: true, message: "Bench note deleted.", attempt };
}
