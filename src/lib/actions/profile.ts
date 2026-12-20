"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/lib/action-state";
import { nextAttempt } from "@/lib/action-state";
import { requireAuth } from "@/lib/auth";
import {
  fieldErrorsFrom,
  profileInputFromForm,
  profileSchema,
} from "@/lib/validation";

export async function updateProfile(
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireAuth();
  const attempt = nextAttempt(prevState);
  const raw = profileInputFromForm(formData);

  const parsed = profileSchema.safeParse(raw);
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
    .from("profiles")
    .update({
      full_name: data.fullName,
      workshop_name: data.workshopName,
      default_priority: data.defaultPriority,
    })
    .eq("id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("updateProfile failed:", error.message);
    return {
      ok: false,
      message: "We could not save your settings. Please try again.",
      values: raw,
      attempt,
    };
  }
  if (!updated) {
    return {
      ok: false,
      message:
        "We could not find your profile row. Run the database migration again, then sign out and back in.",
      values: raw,
      attempt,
    };
  }

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/tickets");
  return { ok: true, message: "Settings saved.", attempt };
}
