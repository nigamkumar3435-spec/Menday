export const DEFAULT_AUTH_NEXT = "/dashboard";

const PROTECTED_PREFIXES = ["/dashboard", "/tickets", "/settings", "/admin"];
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Only allow same-site dashboard paths as post-sign-in destinations. */
export function safeNextPath(value: string | null | undefined): string {
  if (!value || typeof value !== "string") return DEFAULT_AUTH_NEXT;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return DEFAULT_AUTH_NEXT;
  }

  try {
    const base = "https://menday.local";
    const url = new URL(value, base);
    if (url.origin !== base) return DEFAULT_AUTH_NEXT;
    const allowed = ["/dashboard", "/tickets", "/settings", "/admin"].some(
      (prefix) => url.pathname === prefix || url.pathname.startsWith(`${prefix}/`),
    );
    if (!allowed) return DEFAULT_AUTH_NEXT;
    return `${url.pathname}${url.search}`;
  } catch {
    return DEFAULT_AUTH_NEXT;
  }
}

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}
