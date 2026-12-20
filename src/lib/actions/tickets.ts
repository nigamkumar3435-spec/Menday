"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { ActionState } from "@/lib/action-state";
import { nextAttempt } from "@/lib/action-state";
import { requireAuth } from "@/lib/auth";
import { isUuid } from "@/lib/auth-utils";
import { PHOTO_BUCKET } from "@/lib/constants";
import { readPhotoUpload, type PhotoReadResult } from "@/lib/photo";
import {
  fieldErrorsFrom,
  formString,
  outcomeInputFromForm,
  ticketInputFromForm,
  ticketOutcomeSchema,
  ticketSchema,
  ticketStatusSchema,
} from "@/lib/validation";

function revalidateTicketViews(ticketId?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/tickets");
  if (ticketId) revalidatePath(`/tickets/${ticketId}`);
}

function invalid(ticket: ActionState, message: string): ActionState {
  return { ...ticket, ok: false, message };
}

export async function createTicket(
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireAuth();
  const raw = ticketInputFromForm(formData);
  const attempt = nextAttempt(prevState);
  const parsed = ticketSchema.safeParse(raw);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
      values: raw,
      attempt,
    };
  }

  // Validate the photo before inserting the ticket so a bad file never
  // leaves an empty ticket behind.
  const photoEntry = formData.get("photo");
  let photo: Extract<PhotoReadResult, { ok: true }> | null = null;
  if (photoEntry instanceof File && photoEntry.size > 0) {
    const read = await readPhotoUpload(photoEntry);
    if (!read.ok) {
      return {
        ok: false,
        message: "Please check the photo and try again.",
        fieldErrors: { photo: read.error },
        values: raw,
        attempt,
      };
    }
    photo = read;
  }

  const data = parsed.data;
  const { data: inserted, error } = await supabase
    .from("tickets")
    .insert({
      user_id: user.id,
      item_name: data.itemName,
      owner_name: data.ownerName,
      owner_contact: data.ownerContact || null,
      category: data.category,
      status: data.status,
      priority: data.priority,
      received_on: data.receivedOn,
      target_date: data.targetDate || null,
      issue: data.issue,
    })
    .select("id")
    .single();

  if (error || !inserted) {
    console.error("createTicket insert failed:", error?.message);
    return {
      ok: false,
      message: "We could not save this ticket. Please try again.",
      values: raw,
      attempt,
    };
  }

  if (photo) {
    const path = `${user.id}/${inserted.id}/${crypto.randomUUID()}.${photo.ext}`;
    const upload = await supabase.storage
      .from(PHOTO_BUCKET)
      .upload(path, photo.bytes, { contentType: photo.mime, upsert: false });

    if (upload.error) {
      console.error("createTicket photo upload failed:", upload.error.message);
      await supabase.from("tickets").delete().eq("id", inserted.id).eq("user_id", user.id);
      return {
        ok: false,
        message: "The ticket was not saved because the photo upload failed. Try again.",
        values: raw,
        attempt,
      };
    }

    const link = await supabase
      .from("tickets")
      .update({ photo_path: path })
      .eq("id", inserted.id)
      .eq("user_id", user.id);

    if (link.error) {
      console.error("createTicket photo link failed:", link.error.message);
      await supabase.storage.from(PHOTO_BUCKET).remove([path]);
      await supabase.from("tickets").delete().eq("id", inserted.id).eq("user_id", user.id);
      return {
        ok: false,
        message: "The ticket was not saved because the photo could not be attached. Try again.",
        values: raw,
        attempt,
      };
    }
  }

  revalidateTicketViews(inserted.id);
  redirect(`/tickets/${inserted.id}?created=1`);
}

export async function updateTicket(
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireAuth();
  const ticketId = formString(formData, "ticketId");
  const attempt = nextAttempt(prevState);
  const raw = ticketInputFromForm(formData);

  if (!isUuid(ticketId)) {
    return invalid({ ...prevState }, "That ticket could not be found.");
  }

  const parsed = ticketSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
      values: raw,
      attempt,
    };
  }

  const data = parsed.data;
  const { data: updated, error } = await supabase
    .from("tickets")
    .update({
      item_name: data.itemName,
      owner_name: data.ownerName,
      owner_contact: data.ownerContact || null,
      category: data.category,
      status: data.status,
      priority: data.priority,
      received_on: data.receivedOn,
      target_date: data.targetDate || null,
      issue: data.issue,
    })
    .eq("id", ticketId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("updateTicket failed:", error.message);
    return {
      ok: false,
      message: "We could not save this ticket. Please try again.",
      values: raw,
      attempt,
    };
  }
  if (!updated) {
    return {
      ok: false,
      message: "That ticket could not be found, or it belongs to another account.",
      values: raw,
      attempt,
    };
  }

  revalidateTicketViews(ticketId);
  return { ok: true, message: "Ticket saved.", attempt };
}

export async function updateTicketStatus(
  ticketId: string,
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireAuth();
  if (!isUuid(ticketId)) {
    return { ok: false, message: "That ticket could not be found." };
  }

  const attempt = nextAttempt(prevState);
  const parsed = ticketStatusSchema.safeParse({
    status: formString(formData, "status"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: "Choose a valid status.",
      attempt,
    };
  }

  // Optional photo taken after the repair. Validate it before changing the
  // status so a bad file never saves half the form.
  const photoEntry = formData.get("photo");
  let photo: Extract<PhotoReadResult, { ok: true }> | null = null;
  if (photoEntry instanceof File && photoEntry.size > 0) {
    const read = await readPhotoUpload(photoEntry);
    if (!read.ok) {
      return {
        ok: false,
        message: "Please check the photo and try again.",
        fieldErrors: { photo: read.error },
        attempt,
      };
    }
    photo = read;
  }

  const { data: existing, error: findError } = await supabase
    .from("tickets")
    .select("id, photo_path")
    .eq("id", ticketId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (findError) {
    console.error("updateTicketStatus lookup failed:", findError.message);
    return {
      ok: false,
      message: "We could not update the status. Please try again.",
      attempt,
    };
  }
  if (!existing) {
    return {
      ok: false,
      message: "That ticket could not be found, or it belongs to another account.",
      attempt,
    };
  }

  let newPhotoPath: string | null = null;
  if (photo) {
    newPhotoPath = `${user.id}/${ticketId}/${crypto.randomUUID()}.${photo.ext}`;
    const upload = await supabase.storage
      .from(PHOTO_BUCKET)
      .upload(newPhotoPath, photo.bytes, { contentType: photo.mime, upsert: false });

    if (upload.error) {
      console.error("updateTicketStatus photo upload failed:", upload.error.message);
      return {
        ok: false,
        message: "The status was not saved because the photo upload failed. Try again.",
        attempt,
      };
    }
  }

  const { data: updated, error } = await supabase
    .from("tickets")
    .update({
      status: parsed.data.status,
      ...(newPhotoPath ? { photo_path: newPhotoPath } : {}),
    })
    .eq("id", ticketId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !updated) {
    if (newPhotoPath) {
      await supabase.storage.from(PHOTO_BUCKET).remove([newPhotoPath]);
    }
    if (error) {
      console.error("updateTicketStatus failed:", error.message);
    }
    return {
      ok: false,
      message: error
        ? "We could not update the status. Please try again."
        : "That ticket could not be found, or it belongs to another account.",
      attempt,
    };
  }

  if (newPhotoPath && existing.photo_path) {
    const removed = await supabase.storage
      .from(PHOTO_BUCKET)
      .remove([existing.photo_path]);
    if (removed.error) {
      console.error("Old photo cleanup failed:", removed.error.message);
    }
  }

  revalidateTicketViews(ticketId);
  return {
    ok: true,
    message: newPhotoPath ? "Status updated. Photo of the fix saved." : "Status updated.",
    attempt,
  };
}

export async function updateTicketOutcome(
  ticketId: string,
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireAuth();
  if (!isUuid(ticketId)) {
    return { ok: false, message: "That ticket could not be found." };
  }

  const raw = outcomeInputFromForm(formData);
  const attempt = nextAttempt(prevState);
  const parsed = ticketOutcomeSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
      values: raw,
      attempt,
    };
  }

  const { data: updated, error } = await supabase
    .from("tickets")
    .update({
      diagnosis: parsed.data.diagnosis || null,
      resolution_note: parsed.data.resolutionNote || null,
    })
    .eq("id", ticketId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("updateTicketOutcome failed:", error.message);
    return {
      ok: false,
      message: "We could not save the diagnosis. Please try again.",
      values: raw,
      attempt,
    };
  }
  if (!updated) {
    return {
      ok: false,
      message: "That ticket could not be found, or it belongs to another account.",
      values: raw,
      attempt,
    };
  }

  revalidateTicketViews(ticketId);
  return { ok: true, message: "Diagnosis and outcome saved.", attempt };
}

export async function deleteTicket(
  ticketId: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireAuth();
  if (!isUuid(ticketId)) {
    return { ok: false, message: "That ticket could not be found." };
  }

  const { data: existing, error: findError } = await supabase
    .from("tickets")
    .select("id, photo_path")
    .eq("id", ticketId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (findError) {
    console.error("deleteTicket lookup failed:", findError.message);
    return { ok: false, message: "We could not delete this ticket. Please try again." };
  }
  if (!existing) {
    return {
      ok: false,
      message: "That ticket could not be found, or it belongs to another account.",
    };
  }

  const { error } = await supabase
    .from("tickets")
    .delete()
    .eq("id", ticketId)
    .eq("user_id", user.id);

  if (error) {
    console.error("deleteTicket failed:", error.message);
    return { ok: false, message: "We could not delete this ticket. Please try again." };
  }

  if (existing.photo_path) {
    const removed = await supabase.storage.from(PHOTO_BUCKET).remove([existing.photo_path]);
    if (removed.error) {
      console.error("deleteTicket photo cleanup failed:", removed.error.message);
    }
  }

  revalidateTicketViews(ticketId);
  redirect("/tickets?deleted=1");
}

export async function uploadTicketPhoto(
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireAuth();
  const ticketId = formString(formData, "ticketId");
  const attempt = nextAttempt(prevState);

  if (!isUuid(ticketId)) {
    return { ok: false, message: "That ticket could not be found.", attempt };
  }

  const { data: ticket, error: findError } = await supabase
    .from("tickets")
    .select("id, photo_path")
    .eq("id", ticketId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (findError || !ticket) {
    return {
      ok: false,
      message: "That ticket could not be found, or it belongs to another account.",
      attempt,
    };
  }

  const photoEntry = formData.get("photo");
  if (!(photoEntry instanceof File) || photoEntry.size === 0) {
    return {
      ok: false,
      message: "Choose a photo to upload.",
      fieldErrors: { photo: "Choose a JPG, PNG or WebP image up to 5 MB." },
      attempt,
    };
  }

  const read = await readPhotoUpload(photoEntry);
  if (!read.ok) {
    return {
      ok: false,
      message: "That photo could not be used.",
      fieldErrors: { photo: read.error },
      attempt,
    };
  }

  const newPath = `${user.id}/${ticketId}/${crypto.randomUUID()}.${read.ext}`;
  const upload = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(newPath, read.bytes, { contentType: read.mime, upsert: false });

  if (upload.error) {
    console.error("uploadTicketPhoto failed:", upload.error.message);
    return {
      ok: false,
      message: "The photo upload failed. Check that the storage bucket exists, then try again.",
      attempt,
    };
  }

  const { data: updated, error: updateError } = await supabase
    .from("tickets")
    .update({ photo_path: newPath })
    .eq("id", ticketId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (updateError || !updated) {
    await supabase.storage.from(PHOTO_BUCKET).remove([newPath]);
    return {
      ok: false,
      message: "The photo was uploaded but could not be attached. Please try again.",
      attempt,
    };
  }

  if (ticket.photo_path) {
    const removed = await supabase.storage.from(PHOTO_BUCKET).remove([ticket.photo_path]);
    if (removed.error) {
      console.error("Old photo cleanup failed:", removed.error.message);
    }
  }

  revalidateTicketViews(ticketId);
  return { ok: true, message: "Photo saved.", attempt };
}

export async function removeTicketPhoto(
  ticketId: string,
  prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireAuth();
  const attempt = nextAttempt(prevState);

  if (!isUuid(ticketId)) {
    return { ok: false, message: "That ticket could not be found.", attempt };
  }

  const { data: ticket, error: findError } = await supabase
    .from("tickets")
    .select("id, photo_path")
    .eq("id", ticketId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (findError || !ticket) {
    return {
      ok: false,
      message: "That ticket could not be found, or it belongs to another account.",
      attempt,
    };
  }

  if (ticket.photo_path) {
    const removed = await supabase.storage
      .from(PHOTO_BUCKET)
      .remove([ticket.photo_path]);
    if (removed.error) {
      console.error("removeTicketPhoto storage failed:", removed.error.message);
      return {
        ok: false,
        message: "We could not remove the photo. Please try again.",
        attempt,
      };
    }
  }

  const { data: updated, error } = await supabase
    .from("tickets")
    .update({ photo_path: null })
    .eq("id", ticketId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !updated) {
    return {
      ok: false,
      message: "We could not remove the photo. Please try again.",
      attempt,
    };
  }

  revalidateTicketViews(ticketId);
  return { ok: true, message: "Photo removed.", attempt };
}
