export default function DashboardLoading() {
  return (
    <div
      className="animate-pulse space-y-6"
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <div className="h-3 w-24 rounded-full bg-line" />
          <div className="h-10 w-80 max-w-full rounded-xl bg-line/80" />
          <div className="h-4 w-96 max-w-full rounded-full bg-line/70" />
        </div>
        <div className="flex gap-2.5">
          <div className="h-11 w-28 rounded-xl bg-line/70" />
          <div className="h-11 w-32 rounded-xl bg-line/80" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className={
              index === 0
                ? "h-56 rounded-3xl bg-forest/80"
                : "h-56 rounded-3xl border border-line bg-cream"
            }
          >
            <div className="space-y-5 p-6">
              <div className="h-3 w-28 rounded-full bg-cream/20" />
              <div className="h-14 w-20 rounded-2xl bg-cream/20" />
              <div className="h-4 w-4/5 rounded-full bg-cream/15" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-3xl border border-line bg-cream">
          <div className="h-20 border-b border-line px-6 py-5">
            <div className="h-5 w-40 rounded-full bg-line/80" />
            <div className="mt-2 h-3.5 w-56 rounded-full bg-line/60" />
          </div>
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 border-b border-line px-6 py-4 last:border-b-0"
            >
              <div className="size-8 rounded-xl bg-line/70" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-40 rounded-full bg-line/80" />
                <div className="h-3 w-28 rounded-full bg-line/60" />
              </div>
              <div className="h-6 w-24 rounded-full bg-line/70" />
            </div>
          ))}
        </div>
        <div className="space-y-6">
          <div className="rounded-3xl border border-line bg-cream p-6">
            <div className="h-5 w-32 rounded-full bg-line/80" />
            <div className="mt-4 h-28 rounded-2xl bg-paper" />
          </div>
          <div className="rounded-3xl border border-line bg-cream p-6">
            <div className="h-5 w-44 rounded-full bg-line/80" />
            <div className="mt-5 space-y-4">
              <div className="h-3 w-full rounded-full bg-paper" />
              <div className="h-3 w-full rounded-full bg-paper" />
              <div className="h-3 w-full rounded-full bg-paper" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
