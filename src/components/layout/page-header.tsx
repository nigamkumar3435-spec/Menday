import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 max-w-2xl">
        {eyebrow ? (
          <p className="mb-2 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-clay-dark">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-balance font-display text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-ink sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2.5 text-pretty text-[0.95rem] leading-relaxed text-muted">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {actions}
        </div>
      ) : null}
    </header>
  );
}
