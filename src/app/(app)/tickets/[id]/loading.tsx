export default function TicketDetailLoading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading ticket">
      <div className="h-4 w-24 rounded-full bg-line/70" />

      <div className="rounded-3xl border border-line bg-cream p-6 shadow-card sm:p-7">
        <div className="flex items-start gap-4">
          <div className="hidden size-12 rounded-2xl bg-line/70 sm:block" />
          <div className="flex-1 space-y-3">
            <div className="h-3 w-24 rounded-full bg-line" />
            <div className="h-10 w-80 max-w-full rounded-xl bg-line/80" />
            <div className="h-4 w-48 rounded-full bg-line/65" />
            <div className="flex gap-2 pt-1">
              <div className="h-6 w-24 rounded-full bg-line/70" />
              <div className="h-6 w-28 rounded-full bg-line/70" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="space-y-6">
          <div className="rounded-3xl border border-line bg-cream p-6">
            <div className="h-5 w-56 rounded-full bg-line/80" />
            <div className="mt-4 space-y-2">
              <div className="h-4 w-full rounded-full bg-line/60" />
              <div className="h-4 w-4/5 rounded-full bg-line/60" />
              <div className="h-4 w-2/3 rounded-full bg-line/60" />
            </div>
          </div>
          <div className="rounded-3xl border border-line bg-cream p-6">
            <div className="h-5 w-40 rounded-full bg-line/80" />
            <div className="mt-4 aspect-[4/3] rounded-2xl bg-paper" />
          </div>
          <div className="rounded-3xl border border-line bg-cream p-6">
            <div className="h-5 w-32 rounded-full bg-line/80" />
            <div className="mt-4 h-36 rounded-2xl bg-paper" />
            <div className="mt-5 space-y-3">
              <div className="h-16 rounded-2xl bg-paper" />
              <div className="h-16 rounded-2xl bg-paper" />
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="rounded-3xl border border-line bg-cream p-6">
            <div className="h-5 w-40 rounded-full bg-line/80" />
            <div className="mt-5 space-y-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex justify-between gap-5">
                  <div className="h-3.5 w-20 rounded-full bg-line/60" />
                  <div className="h-3.5 w-28 rounded-full bg-line/75" />
                </div>
              ))}
            </div>
            <div className="mt-6 h-11 rounded-xl bg-paper" />
          </div>
          <div className="rounded-3xl border border-line bg-cream p-6">
            <div className="h-5 w-48 rounded-full bg-line/80" />
            <div className="mt-4 h-24 rounded-xl bg-paper" />
            <div className="mt-3 h-24 rounded-xl bg-paper" />
          </div>
        </div>
      </div>
    </div>
  );
}
