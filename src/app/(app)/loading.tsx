export default function AppLoading() {
  return (
    <div
      className="animate-pulse space-y-6"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="space-y-3">
        <div className="h-3 w-24 rounded-full bg-line" />
        <div className="h-10 w-72 max-w-full rounded-xl bg-line/80" />
        <div className="h-4 w-96 max-w-full rounded-full bg-line/70" />
      </div>
      <div className="h-56 rounded-3xl border border-line bg-cream shadow-card" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-40 rounded-3xl border border-line bg-cream" />
        <div className="h-40 rounded-3xl border border-line bg-cream" />
      </div>
    </div>
  );
}
