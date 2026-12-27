'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeftRight,
  Building2,
  ExternalLink,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  X,
  type LucideIcon,
} from 'lucide-react';
import '@/app/dashboard.css';
import BrandMark from '@/components/ui/BrandMark';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { useToast } from '@/components/ui/ToastProvider';
import {
  restoreGlobalThemeIfLeavingDashboard,
  syncDashboardDocumentTheme,
  useDashboardTheme,
} from '@/hooks/useDashboardTheme';
import { cn } from '@/lib/cn';
import { logoutRequest } from '@/lib/saas-api';

export interface ShellNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
}

interface DashboardShellProps {
  role: 'customer' | 'admin';
  workspaceTitle: string;
  workspaceMeta?: string;
  pageTitle: string;
  navItems: ShellNavItem[];
  activeNavId: string;
  onSelectNav: (id: string) => void;
  topBarActions?: ReactNode;
  sidebarFooter?: ReactNode;
  children: ReactNode;
}

/**
 * Minimalist Vocalyn-inspired SaaS application shell scoped under `.vx-dash`.
 * Light/white mode is default on `/dashboard` and `/admin`, with a matching crisp
 * neutral dark mode and a collapsible desktop rail.
 */
export default function DashboardShell({
  role,
  workspaceTitle,
  workspaceMeta,
  pageTitle,
  navItems,
  activeNavId,
  onSelectNav,
  topBarActions,
  sidebarFooter,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const toast = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleSignOut = useCallback(async () => {
    await logoutRequest().catch(() => {});
    toast.info('Signed out.');
    router.replace('/login');
    router.refresh();
  }, [router, toast]);
  const { theme, toggleTheme } = useDashboardTheme();
  const isAdmin = role === 'admin';
  const brandLabel = isAdmin ? 'Velotexa Admin' : 'Velotexa Voice';

  useEffect(() => {
    syncDashboardDocumentTheme();
    return () => {
      restoreGlobalThemeIfLeavingDashboard();
    };
  }, []);

  const renderSidebar = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col bg-[var(--dash-sidebar-bg)] text-[var(--text-primary)]">
      {/* Brand + Collapse Toggle */}
      <div
        className={cn(
          'h-14 shrink-0 flex items-center gap-2',
          isCollapsed ? 'justify-center px-2' : 'justify-between px-4',
        )}
      >
        {!isCollapsed && (
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <BrandMark
              size="md"
              shape="rounded"
              variant={isAdmin ? 'admin' : 'gradient'}
            />
            <span className="text-[15px] font-semibold tracking-[-0.015em] truncate text-[var(--text-primary)]">
              {brandLabel}
            </span>
          </Link>
        )}

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex h-7 w-7 shrink-0 rounded-lg border border-[var(--glass-border)] bg-[var(--dash-workspace-bg)] items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--glass-border-hover)] transition-colors cursor-pointer"
        >
          {isCollapsed ? (
            <PanelLeftOpen className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden h-8 w-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--dash-nav-hover)] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Workspace Identity Pill */}
      <div className={cn('pb-3 shrink-0', isCollapsed ? 'px-2.5' : 'px-3')}>
        {isCollapsed ? (
          <div
            title={`${workspaceTitle}${workspaceMeta ? ` · ${workspaceMeta}` : ''}`}
            className="h-10 w-full rounded-xl bg-[var(--dash-workspace-bg)] border border-[var(--glass-border)] flex items-center justify-center text-[var(--text-secondary)]"
          >
            {isAdmin ? (
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Building2 className="h-4 w-4" aria-hidden="true" />
            )}
          </div>
        ) : (
          <div className="rounded-xl bg-[var(--dash-workspace-bg)] border border-[var(--glass-border)] px-3 py-2 flex items-center gap-2.5 shadow-[0_1px_2px_rgba(17,17,19,0.03)]">
            <span className="h-7 w-7 rounded-lg bg-[var(--pill-bg)] border border-[var(--glass-border)] flex items-center justify-center text-[var(--text-secondary)] shrink-0">
              {isAdmin ? (
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-[var(--text-primary)] truncate leading-tight">
                {workspaceTitle}
              </p>
              {workspaceMeta && (
                <p className="text-[11px] text-[var(--text-muted)] truncate leading-tight mt-0.5">
                  {workspaceMeta}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Primary Navigation */}
      <nav
        aria-label={isAdmin ? 'Admin navigation' : 'Workspace navigation'}
        className={cn(
          'flex-1 overflow-y-auto py-2 space-y-1',
          isCollapsed ? 'px-2.5' : 'px-3',
        )}
      >
        {!isCollapsed && (
          <p className="px-2.5 pb-1.5 text-[10px] uppercase tracking-[0.08em] font-semibold text-[var(--text-muted)]">
            {isAdmin ? 'Platform' : 'Workspace'}
          </p>
        )}

        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeNavId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              title={isCollapsed ? item.label : undefined}
              onClick={() => {
                onSelectNav(item.id);
                setMobileMenuOpen(false);
              }}
              className={cn(
                'w-full flex items-center rounded-[10px] text-[13.5px] transition-all duration-150 cursor-pointer border',
                isCollapsed
                  ? 'justify-center h-10 px-0'
                  : 'justify-between gap-2 px-2.5 py-2 text-left',
                active
                  ? 'bg-[var(--dash-nav-active-bg)] border-[var(--dash-nav-active-border)] shadow-[var(--dash-nav-active-shadow)] text-[var(--text-primary)] font-medium'
                  : 'bg-transparent border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--dash-nav-hover)] font-normal',
              )}
            >
              <span
                className={cn(
                  'flex items-center min-w-0',
                  isCollapsed ? 'justify-center' : 'gap-2.5',
                )}
              >
                <Icon
                  aria-hidden="true"
                  className={cn(
                    'h-[17px] w-[17px] shrink-0',
                    active ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]',
                  )}
                />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!isCollapsed && item.badge && (
                <span
                  className={cn(
                    'shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums leading-none',
                    active
                      ? 'bg-[var(--pill-bg)] text-[var(--text-secondary)]'
                      : 'bg-[var(--pill-active-bg)] text-[var(--text-muted)]',
                  )}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Quota / System Footer */}
      {sidebarFooter && !isCollapsed && (
        <div className="px-4 py-3.5 border-t border-[var(--glass-border)] shrink-0">
          {sidebarFooter}
        </div>
      )}

      {/* Bottom Utility Links */}
      <div
        className={cn(
          'py-2.5 border-t border-[var(--glass-border)] space-y-0.5 shrink-0',
          isCollapsed ? 'px-2.5' : 'px-3',
        )}
      >
        {isAdmin && (
          <Link
            href="/dashboard"
            title="Switch to Customer View"
            className={cn(
              'w-full flex items-center rounded-[10px] text-[13px] font-normal text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--dash-nav-hover)] transition-colors',
              isCollapsed ? 'justify-center h-9 px-0' : 'gap-2.5 px-3 py-2',
            )}
          >
            <ArrowLeftRight className="h-4 w-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
            {!isCollapsed && (
              <span className="truncate">Switch to Customer View</span>
            )}
          </Link>
        )}

        <Link
          href="/a/velotexa"
          title="Live Receptionist Demo"
          className={cn(
            'w-full flex items-center rounded-[10px] text-[13px] font-normal text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--dash-nav-hover)] transition-colors',
            isCollapsed ? 'justify-center h-9 px-0' : 'gap-2.5 px-3 py-2',
          )}
        >
          <ExternalLink className="h-4 w-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
          {!isCollapsed && <span className="truncate">Live Receptionist Demo</span>}
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          title="Sign Out"
          className={cn(
            'w-full flex items-center rounded-[10px] text-[13px] font-normal text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/8 transition-colors cursor-pointer',
            isCollapsed ? 'justify-center h-9 px-0' : 'gap-2.5 px-3 py-2',
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!isCollapsed && <span className="truncate">Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="vx-dash h-dvh w-full overflow-hidden bg-[var(--surface-bg)] text-[var(--text-primary)] flex">
      {/* Desktop Collapsible Full-Height Left Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 border-r border-[var(--glass-border)] h-full overflow-hidden transition-[width] duration-200 ease-out',
          collapsed ? 'w-[68px]' : 'w-[272px]',
        )}
      >
        {renderSidebar(collapsed)}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[268px] max-w-[85vw] h-full border-r border-[var(--glass-border)] shadow-xl">
            {renderSidebar(false)}
          </aside>
        </div>
      )}

      {/* Right Full-Width Content Area */}
      <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden bg-[var(--surface-bg)]">
        {/* Crisp Minimal Top Bar */}
        <header className="shrink-0 z-30 h-14 w-full bg-[var(--dash-topbar-bg)] border-b border-[var(--glass-border)] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden h-9 w-9 rounded-lg flex items-center justify-center bg-[var(--pill-bg)] border border-[var(--glass-border)] text-[var(--text-primary)] cursor-pointer shrink-0"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <h1 className="text-[17px] sm:text-[18px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {topBarActions}
            <ThemeToggle
              variant="surface"
              themeOverride={theme}
              onToggleOverride={toggleTheme}
            />
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <main className="flex-1 overflow-y-auto w-full bg-[var(--surface-bg)] px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
