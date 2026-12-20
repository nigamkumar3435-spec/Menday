"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  LayoutDashboard,
  Settings,
  ShieldCheck,
} from "lucide-react";

import { cn } from "@/lib/utils";

type MobileNavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/tickets") {
    return pathname === "/tickets" || pathname.startsWith("/tickets/");
  }
  return pathname === href;
}

export function MobileNav({ isAdmin = false }: { isAdmin?: boolean }) {
  const pathname = usePathname();

  const items: MobileNavItem[] = [
    { href: "/dashboard", label: "Home", icon: LayoutDashboard },
    { href: "/tickets", label: "Tickets", icon: ClipboardList },
    ...(isAdmin
      ? [{ href: "/admin", label: "Admin", icon: ShieldCheck }]
      : []),
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_-16px_rgba(24,36,31,0.35)] backdrop-blur-md lg:hidden"
    >
      <div
        className={cn(
          "mx-auto grid max-w-lg items-center px-2 pt-1.5 pb-1.5",
          items.length === 4 ? "grid-cols-4" : "grid-cols-3",
        )}
      >
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="group android-press flex min-h-[60px] select-none flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <span
                className={cn(
                  "flex h-8 w-16 items-center justify-center rounded-full transition-colors duration-150",
                  active
                    ? "bg-forest-soft text-forest-dark"
                    : "text-muted group-hover:bg-ink/5 group-hover:text-ink",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span
                className={cn(
                  "text-[0.72rem] leading-tight transition-colors",
                  active ? "font-bold text-ink" : "font-medium text-muted",
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
