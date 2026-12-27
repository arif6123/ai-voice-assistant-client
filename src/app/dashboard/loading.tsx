import '@/app/dashboard.css';

export default function DashboardLoading() {
  return (
    <div className="vx-dash h-dvh w-full flex bg-[var(--surface-bg)]">
      <aside className="hidden lg:block w-[272px] shrink-0 bg-[var(--dash-sidebar-bg)] border-r border-[var(--glass-border)] p-4 space-y-4">
        <div className="h-8 w-36 rounded-lg bg-[var(--pill-active-bg)] animate-pulse" />
        <div className="h-12 rounded-xl bg-[var(--dash-workspace-bg)] border border-[var(--glass-border)] animate-pulse" />
        <div className="space-y-1.5 pt-2">
          <div className="h-9 rounded-[10px] bg-[var(--pill-active-bg)] animate-pulse" />
          <div className="h-9 rounded-[10px] bg-[var(--pill-active-bg)] animate-pulse" />
          <div className="h-9 rounded-[10px] bg-[var(--pill-active-bg)] animate-pulse" />
          <div className="h-9 rounded-[10px] bg-[var(--pill-active-bg)] animate-pulse" />
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-14 bg-[var(--dash-topbar-bg)] border-b border-[var(--glass-border)] px-6 flex items-center justify-between">
          <div className="h-5 w-40 rounded-lg bg-[var(--pill-bg)] animate-pulse" />
          <div className="h-9 w-44 rounded-lg bg-[var(--pill-bg)] animate-pulse" />
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="h-[116px] rounded-[14px] bg-[var(--pill-bg)] animate-pulse" />
          <div className="h-[116px] rounded-[14px] bg-[var(--pill-bg)] animate-pulse" />
          <div className="h-[116px] rounded-[14px] bg-[var(--pill-bg)] animate-pulse" />
          <div className="h-[116px] rounded-[14px] bg-[var(--pill-bg)] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
