import { NextResponse, type NextRequest } from "next/server";

import { safeNextPath } from "@/lib/auth-utils";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const OTP_TYPES = [
  "magiclink",
  "signup",
  "email",
  "recovery",
  "email_change",
  "invite",
] as const;

type OtpType = (typeof OTP_TYPES)[number];

function isOtpType(value: string | null): value is OtpType {
  return value !== null && (OTP_TYPES as readonly string[]).includes(value);
}

function isPrivateOrLocalHost(host: string): boolean {
  const hostname = host.replace(/:\d+$/, "").toLowerCase();
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]" ||
    hostname === "::1" ||
    hostname.endsWith(".local") ||
    hostname.startsWith("192.168.") ||
    hostname.startsWith("10.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)
  );
}

/**
 * Work out the public origin the browser used. Behind a proxy (Vercel,
 * Cloudflare, a tunnel) request.nextUrl.origin can be an internal host such
 * as localhost, which would drop the session cookie onto the wrong host.
 */
function publicOrigin(request: NextRequest): string {
  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const host = forwardedHost || request.headers.get("host")?.trim();
  if (!host) return request.nextUrl.origin;

  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  const reqProto = request.nextUrl.protocol.replace(/:$/, "") || "http";
  const proto =
    forwardedProto || (isPrivateOrLocalHost(host) ? reqProto : "https");
  return `${proto}://${host}`;
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const origin = publicOrigin(request);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const providerError = url.searchParams.get("error");
  const errorDescription = url.searchParams.get("error_description");
  const next = safeNextPath(url.searchParams.get("next"));

  function signInError(
    reason: "config" | "oauth" | "link",
    message?: string | null,
  ) {
    const target = new URL("/sign-in", origin);
    target.searchParams.set("error", reason);
    if (message) target.searchParams.set("message", message.slice(0, 200));
    return NextResponse.redirect(target);
  }

  if (!isSupabaseConfigured) return signInError("config");

  if (providerError) {
    return signInError("oauth", errorDescription);
  }

  let authErrorMessage: string | null = null;

  try {
    const supabase = await createClient();

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL(next, origin));
      authErrorMessage = error.message;
    } else if (tokenHash && isOtpType(type)) {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type,
      });
      if (!error) return NextResponse.redirect(new URL(next, origin));
      authErrorMessage = error.message;
    } else {
      // Implicit hash fragments (#access_token=... or #error=...) are only
      // readable in the browser, so hand off to the client completion page.
      const complete = new URL("/auth/complete", origin);
      if (next) complete.searchParams.set("next", next);
      return NextResponse.redirect(complete);
    }
  } catch (error) {
    console.error("Auth callback failed:", error);
  }

  return signInError("link", authErrorMessage);
}
