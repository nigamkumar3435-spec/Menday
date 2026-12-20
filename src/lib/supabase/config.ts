import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from "./public-config";

export const SUPABASE_URL = (
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? PUBLIC_SUPABASE_URL
).trim();
export const SUPABASE_ANON_KEY = (
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  PUBLIC_SUPABASE_ANON_KEY
).trim();

export const isSupabaseConfigured =
  /^https?:\/\/.+/i.test(SUPABASE_URL) && SUPABASE_ANON_KEY.length > 20;

export const SUPABASE_SETUP_MESSAGE =
  "Sign-in is not connected yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart the app.";
