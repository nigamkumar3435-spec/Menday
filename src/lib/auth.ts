import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";

import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/database.types";

type ServerSupabase = Awaited<ReturnType<typeof createClient>>;

export type AuthContext = {
  supabase: ServerSupabase;
  user: User;
};

export type ProfileContext = AuthContext & {
  profile: Profile;
};

function nameFromUser(user: User): string {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  for (const key of ["full_name", "name", "user_name"]) {
    const value = meta[key];
    if (typeof value === "string" && value.trim().length >= 2) {
      return value.trim().slice(0, 80);
    }
  }
  const email = user.email ?? "";
  return email.split("@")[0]?.slice(0, 80) || "Volunteer";
}

/** Resolve the signed-in user on the server. Cached once per request. */
export const getAuthContext = cache(async (): Promise<AuthContext | null> => {
  if (!isSupabaseConfigured) return null;

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return { supabase, user };
});

export async function requireAuth(): Promise<AuthContext> {
  if (!isSupabaseConfigured) redirect("/sign-in?error=config");

  const context = await getAuthContext();
  if (!context) redirect("/sign-in");
  return context;
}

/**
 * Load the profile for the signed-in user. Admins are resolved from the
 * database row only, never from user-editable metadata.
 */
export const requireProfile = cache(async (): Promise<ProfileContext> => {
  const context = await requireAuth();

  const { data, error } = await context.supabase
    .from("profiles")
    .select("*")
    .eq("id", context.user.id)
    .maybeSingle();

  if (error) {
    throw new Error("Could not load your profile. Please try again.");
  }

  const now = new Date().toISOString();
  const profile: Profile = data ?? {
    id: context.user.id,
    email: context.user.email ?? "",
    full_name: nameFromUser(context.user),
    workshop_name: "",
    default_priority: "medium",
    role: "user",
    created_at: context.user.created_at ?? now,
    updated_at: now,
  };

  return { ...context, profile };
});
