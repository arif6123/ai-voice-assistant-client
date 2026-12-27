export default function DashboardLoading() {
  return (
    <div className="h-dvh w-full flex bg-[var(--surface-bg)]">
      <aside className="hidden lg:block w-64 border-r border-[var(--glass-border)] p-4 space-y-4">
        <div className="h-8 w-36 rounded-lg bg-[var(--pill-bg)] animate-pulse" />
        <div className="space-y-2 pt-4">
          <div className="h-9 rounded-xl bg-[var(--pill-bg)] animate-pulse" />
          <div className="h-9 rounded-xl bg-[var(--pill-bg)] animate-pulse" />
          <div className="h-9 rounded-xl bg-[var(--pill-bg)] animate-pulse" />
          <div className="h-9 rounded-xl bg-[var(--pill-bg)] animate-pulse" />
        </div>
      </aside>
      <div className="flex-1 flex flex-col">
        <div className="h-16 border-b border-[var(--glass-border)] px-6 flex items-center justify-between">
          <div className="h-6 w-40 rounded-lg bg-[var(--pill-bg)] animate-pulse" />
          <div className="h-9 w-44 rounded-xl bg-[var(--pill-bg)] animate-pulse" />
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="h-28 rounded-2xl bg-[var(--pill-bg)] animate-pulse" />
          <div className="h-28 rounded-2xl bg-[var(--pill-bg)] animate-pulse" />
          <div className="h-28 rounded-2xl bg-[var(--pill-bg)] animate-pulse" />
          <div className="h-28 rounded-2xl bg-[var(--pill-bg)] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
