export default function Loading() {
  return (
    <div className="w-full space-y-4" aria-busy="true" aria-live="polite">
      <div className="space-y-2">
        <div className="h-7 w-40 animate-pulse rounded-full bg-white/70" />
        <div className="h-4 w-64 animate-pulse rounded-full bg-white/50" />
      </div>
      <div className="glass h-12 animate-pulse rounded-full" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <div className="glass h-56 animate-pulse rounded-[1.4rem]" />
        <div className="glass h-56 animate-pulse rounded-[1.4rem]" />
        <div className="glass hidden h-56 animate-pulse rounded-[1.4rem] lg:block" />
      </div>
    </div>
  );
}
