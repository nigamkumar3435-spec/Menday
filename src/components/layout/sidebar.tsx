"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  ShieldCheck,
} from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { RefreshButton } from "@/components/layout/refresh-button";
import { InstallAppButton } from "@/components/pwa/install-banner";
import { buttonStyles } from "@/components/ui/button";
import { signOut } from "@/lib/actions/auth";
import type { Profile } from "@/lib/database.types";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  isActive: (pathname: string) => boolean;
};

export function Sidebar({ profile }: { profile: Profile }) {
  const pathname = usePathname();

  const items: NavItem[] = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      isActive: (path) => path === "/dashboard",
    },
    {
      href: "/tickets",
      label: "Tickets",
      icon: ClipboardList,
      isActive: (path) => path === "/tickets" || path.startsWith("/tickets/"),
    },
  ];

  if (profile.role === "admin") {
    items.push({
      href: "/admin",
      label: "Admin overview",
      icon: ShieldCheck,
      isActive: (path) => path === "/admin",
    });
  }

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-cream/85 px-4 py-5 backdrop-blur lg:flex">
      <div className="px-2">
        <Logo href="/dashboard" />
      </div>

      <div className="mt-7 px-1">
        <Link
          href="/tickets?new=1"
          className={buttonStyles({
            size: "lg",
            className: "w-full rounded-2xl",
          })}
        >
          <Plus className="size-4.5" aria-hidden="true" />
          New ticket
        </Link>
      </div>

      <nav aria-label="Main navigation" className="mt-6 flex flex-col gap-1">
        {items.map((item) => {
          const active = item.isActive(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "android-press flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-semibold transition-colors",
                active
                  ? "bg-forest-soft text-forest-dark"
                  : "text-muted hover:bg-ink/5 hover:text-ink",
              )}
            >
              <Icon className="size-4.5" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-2.5 pt-6">
        <RefreshButton withLabel className="h-11 w-full rounded-2xl text-sm" />
        <InstallAppButton variant="secondary" size="sm" className="w-full rounded-xl" />

        <div className="flex items-center gap-3 rounded-2xl border border-line bg-paper/70 p-3">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-bold text-cream"
          >
            {initials(profile.full_name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {profile.full_name}
            </p>
            <p className="truncate text-xs text-muted">
              {profile.workshop_name || profile.email || "Volunteer"}
            </p>
          </div>
        </div>

        <Link
          href="/settings"
          className={cn(
            "android-press flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-semibold transition-colors",
            pathname === "/settings"
              ? "bg-forest-soft text-forest-dark"
              : "text-muted hover:bg-ink/5 hover:text-ink",
          )}
        >
          <Settings className="size-4.5" aria-hidden="true" />
          Settings
        </Link>

        <form action={signOut}>
          <button
            type="submit"
            className="android-press flex w-full items-center gap-3 rounded-full px-3.5 py-2.5 text-left text-sm font-semibold text-muted transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <LogOut className="size-4.5" aria-hidden="true" />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
