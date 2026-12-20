import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { requireProfile } from "@/lib/auth";
import { todayISO } from "@/lib/format";

// Dashboard pages read the session and live data on every request. Never
// prerender them at build time (which could freeze an unconfigured redirect).
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireProfile();
  return (
    <AppShell profile={profile} defaultReceivedOn={todayISO()}>
      {children}
    </AppShell>
  );
}
