import type { ReactNode } from "react";

import { MobileNav } from "@/components/layout/mobile-nav";
import { MobileTopBar } from "@/components/layout/mobile-top-bar";
import { Sidebar } from "@/components/layout/sidebar";
import { StatusAndInstallBanner } from "@/components/pwa/install-banner";
import type { Profile } from "@/lib/database.types";

export function AppShell({
  profile,
  defaultReceivedOn,
  children,
}: {
  profile: Profile;
  defaultReceivedOn: string;
  children: ReactNode;
}) {
  return (
    <div className="paper-grain min-h-dvh lg:flex">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-xl bg-forest px-4 py-3 text-sm font-semibold text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      <Sidebar profile={profile} />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar
          profile={profile}
          defaultReceivedOn={defaultReceivedOn}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-5 outline-none sm:px-6 sm:pt-8 lg:px-10 lg:pb-12 lg:pt-10 xl:max-w-7xl"
        >
          <div className="mb-4 empty:hidden">
            <StatusAndInstallBanner />
          </div>
          {children}
        </main>
      </div>

      <MobileNav isAdmin={profile.role === "admin"} />
    </div>
  );
}
