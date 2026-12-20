import Link from "next/link";

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={cn("size-10 shrink-0", className)}
    >
      <rect width="40" height="40" rx="12" fill="#1F5B48" />
      <path
        d="M10 27V14.8c0-.8 1-1.3 1.6-.7L20 22l8.4-7.9c.6-.6 1.6-.1 1.6.7V27"
        fill="none"
        stroke="#FCFAF5"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.5 28.5h11"
        stroke="#E1A23C"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({
  href = "/",
  inverted = false,
  className,
  markClassName,
}: {
  href?: string;
  inverted?: boolean;
  className?: string;
  markClassName?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="Menday home"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4",
        inverted ? "focus-visible:outline-cream" : "focus-visible:outline-forest",
        className,
      )}
    >
      <LogoMark className={markClassName} />
      <span
        className={cn(
          "font-display text-[1.45rem] font-semibold leading-none tracking-[-0.02em]",
          inverted ? "text-cream" : "text-ink",
        )}
      >
        Menday
      </span>
    </Link>
  );
}
