export default function TicketsLoading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading tickets">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <div className="h-3 w-20 rounded-full bg-line" />
          <div className="h-10 w-72 max-w-full rounded-xl bg-line/80" />
          <div className="h-4 w-96 max-w-full rounded-full bg-line/70" />
        </div>
        <div className="h-11 w-32 rounded-xl bg-line/80" />
      </div>

      <div className="rounded-3xl border border-line bg-cream p-5 shadow-card">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-7">
          <div className="h-[68px] rounded-xl bg-paper sm:col-span-2 lg:col-span-2 2xl:col-span-1" />
          <div className="h-[68px] rounded-xl bg-paper" />
          <div className="h-[68px] rounded-xl bg-paper" />
          <div className="h-[68px] rounded-xl bg-paper" />
          <div className="h-[68px] rounded-xl bg-paper" />
          <div className="h-[68px] rounded-xl bg-paper" />
          <div className="h-11 rounded-xl bg-line/80" />
        </div>
        <div className="mt-4 h-4 w-28 rounded-full bg-line/70" />
      </div>

      <div className="hidden overflow-hidden rounded-3xl border border-line bg-cream md:block">
        <div className="h-11 border-b border-line bg-paper/60" />
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-b border-line px-5 py-4 last:border-b-0"
          >
            <div className="size-10 rounded-xl bg-line/70" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-44 rounded-full bg-line/80" />
              <div className="h-3 w-28 rounded-full bg-line/60" />
            </div>
            <div className="h-6 w-24 rounded-full bg-line/70" />
            <div className="h-6 w-24 rounded-full bg-line/70" />
            <div className="h-3.5 w-16 rounded-full bg-line/60" />
          </div>
        ))}
      </div>

      <div className="space-y-3 md:hidden">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-line bg-cream p-4"
          >
            <div className="flex gap-3">
              <div className="size-10 rounded-xl bg-line/70" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-36 rounded-full bg-line/80" />
                <div className="h-3 w-24 rounded-full bg-line/60" />
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <div className="h-6 w-24 rounded-full bg-line/70" />
              <div className="h-6 w-24 rounded-full bg-line/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
