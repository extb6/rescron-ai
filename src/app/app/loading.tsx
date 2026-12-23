export default function AppLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <div className="h-[168px] animate-pulse rounded-[26px] border border-white/[0.06] bg-white/[0.03]" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[124px] animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="h-[320px] animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]" />
        <div className="h-[320px] animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]" />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
