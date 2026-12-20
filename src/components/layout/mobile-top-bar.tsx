"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";

import { Logo, LogoMark } from "@/components/brand/logo";
import { RefreshButton } from "@/components/layout/refresh-button";
import { InstallAppButton } from "@/components/pwa/install-banner";
import { CreateTicketDialog } from "@/components/tickets/create-ticket-dialog";
import { signOut } from "@/lib/actions/auth";
import type { Profile } from "@/lib/database.types";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

function screenTitle(pathname: string): string {
  if (pathname === "/dashboard") return "Menday";
  if (pathname === "/tickets") return "Tickets";
  if (pathname.startsWith("/tickets/")) return "Ticket details";
  if (pathname === "/admin") return "Admin overview";
  if (pathname === "/settings") return "Settings";
  return "Menday";
}

export function MobileTopBar({
  profile,
  defaultReceivedOn,
}: {
  profile: Profile;
  defaultReceivedOn: string;
}) {
  const pathname = usePathname();
  const [drawerState, setDrawerState] = useState<{
    open: boolean;
    pathname: string;
  }>({ open: false, pathname });
  const drawerOpen = drawerState.open && drawerState.pathname === pathname;

  const isDetail = pathname.startsWith("/tickets/") && pathname !== "/tickets";
  const showFab = pathname === "/dashboard" || pathname === "/tickets";
  const title = screenTitle(pathname);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerState({ open: false, pathname });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, pathname]);

  const navItems = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      active: pathname === "/dashboard",
    },
    {
      href: "/tickets",
      label: "Tickets",
      icon: ClipboardList,
      active: pathname === "/tickets" || pathname.startsWith("/tickets/"),
    },
    ...(profile.role === "admin"
      ? [
          {
            href: "/admin",
            label: "Admin overview",
            icon: ShieldCheck,
            active: pathname === "/admin",
          },
        ]
      : []),
    {
      href: "/settings",
      label: "Settings",
      icon: Settings,
      active: pathname === "/settings",
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 pt-[env(safe-area-inset-top)] backdrop-blur-md lg:hidden">
        <div className="flex h-16 items-center justify-between gap-2 px-2 sm:px-4">
          <div className="flex min-w-0 items-center gap-1.5">
            {isDetail ? (
              <Link
                href="/tickets"
                aria-label="Back to tickets"
                className="android-press inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/6"
              >
                <ArrowLeft className="size-5" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                onClick={() => setDrawerState({ open: true, pathname })}
                className="android-press inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/6"
              >
                <Menu className="size-5" aria-hidden="true" />
              </button>
            )}

            {pathname === "/dashboard" ? (
              <LogoMark className="size-8 shrink-0" />
            ) : null}

            <span className="truncate font-display text-xl font-semibold tracking-[-0.02em] text-ink">
              {title}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <RefreshButton />
            {pathname !== "/tickets" ? (
              <Link
                href="/tickets"
                aria-label="Search tickets"
                className="android-press inline-flex size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/6"
              >
                <Search className="size-5" aria-hidden="true" />
              </Link>
            ) : null}

            <Link
              href="/settings"
              aria-label="Account and settings"
              className="android-press inline-flex size-11 items-center justify-center rounded-full hover:bg-ink/6"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-forest text-xs font-bold text-cream">
                {initials(profile.full_name)}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Android Material 3 Floating Action Button */}
      {showFab ? (
        <div className="fixed right-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-35 lg:hidden">
          <CreateTicketDialog
            defaultPriority={profile.default_priority}
            defaultReceivedOn={defaultReceivedOn}
            triggerAriaLabel="New repair ticket"
            triggerVariant="clay"
            triggerClassName="h-14 rounded-2xl px-4 text-sm font-semibold shadow-[var(--shadow-fab)]"
            triggerChildren={
              <>
                <Plus className="size-5" aria-hidden="true" />
                <span>New ticket</span>
              </>
            }
          />
        </div>
      ) : null}

      {/* Android Modal Navigation Drawer */}
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-ink/50 backdrop-blur-[2px] animate-fade-in"
            onClick={() => setDrawerState({ open: false, pathname })}
          />
          <aside className="relative z-10 flex h-full w-[min(84vw,20.5rem)] animate-drawer-in flex-col rounded-r-[28px] border-r border-line bg-cream px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] shadow-lifted">
            <div className="flex items-center justify-between px-2 py-2">
              <Logo href="/dashboard" />
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setDrawerState({ open: false, pathname })}
                className="android-press inline-flex size-10 items-center justify-center rounded-full text-muted transition hover:bg-ink/6 hover:text-ink"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-forest-soft/70 p-3.5">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-bold text-cream"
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

            <div className="mt-4">
              <Link
                href="/tickets?new=1"
                onClick={() => setDrawerState({ open: false, pathname })}
                className="android-press flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-clay px-4 text-sm font-semibold text-white shadow-[0_6px_16px_-8px_rgba(196,83,43,0.8)] transition-colors hover:bg-clay-dark"
              >
                <Plus className="size-4.5" aria-hidden="true" />
                New ticket
              </Link>
            </div>

            <nav aria-label="Drawer navigation" className="mt-4 flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={item.active ? "page" : undefined}
                    onClick={() => setDrawerState({ open: false, pathname })}
                    className={cn(
                      "android-press flex min-h-12 items-center gap-3.5 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors",
                      item.active
                        ? "bg-forest-soft text-forest-dark"
                        : "text-muted hover:bg-ink/5 hover:text-ink",
                    )}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto space-y-2.5 border-t border-line pt-4">
              <InstallAppButton variant="secondary" size="md" className="w-full" />
              <form action={signOut}>
                <button
                  type="submit"
                  className="android-press flex min-h-12 w-full items-center gap-3.5 rounded-full px-4 py-2.5 text-left text-sm font-semibold text-muted transition-colors hover:bg-ink/5 hover:text-ink"
                >
                  <LogOut className="size-5" aria-hidden="true" />
                  Sign out
                </button>
              </form>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
