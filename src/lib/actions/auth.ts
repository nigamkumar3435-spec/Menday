"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getAuthContext } from "@/lib/auth";

export async function signOut(): Promise<void> {
  const context = await getAuthContext();
  if (context) {
    try {
      await context.supabase.auth.signOut();
    } catch {
      // The redirect below still ends the browser session view. The proxy
      // clears any stale cookies on the next request.
    }
  }
  revalidatePath("/", "layout");
  redirect("/");
}
