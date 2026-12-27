'use client';

import { useCallback, useSyncExternalStore } from 'react';
import type { ThemeMode } from '@/hooks/useTheme';

const DASHBOARD_STORAGE_KEY = 'velotexa-dashboard-theme';
const GLOBAL_STORAGE_KEY = 'velotexa-theme';
const listeners = new Set<() => void>();

function readStoredTheme(key: string, fallback: ThemeMode): ThemeMode {
  if (typeof window === 'undefined') return fallback;
  try {
    const saved = window.localStorage.getItem(key);
    return saved === 'light' || saved === 'dark' ? saved : fallback;
  } catch {
    return fallback;
  }
}

export function isDashboardPathname(pathname: string): boolean {
  return (
    pathname === '/dashboard' ||
    pathname.startsWith('/dashboard/') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/')
  );
}

function getSnapshot(): ThemeMode {
  return readStoredTheme(DASHBOARD_STORAGE_KEY, 'light');
}

function getServerSnapshot(): ThemeMode {
  return 'light';
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function setDocumentTheme(next: ThemeMode) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', next === 'dark');
  document.documentElement.dataset.theme = next;
}

export function syncDashboardDocumentTheme() {
  setDocumentTheme(getSnapshot());
}

export function syncPublicDocumentTheme() {
  setDocumentTheme('dark');
}

export function restoreGlobalThemeIfLeavingDashboard() {
  if (typeof window === 'undefined') return;
  window.setTimeout(() => {
    if (isDashboardPathname(window.location.pathname || '')) return;
    setDocumentTheme(readStoredTheme(GLOBAL_STORAGE_KEY, 'dark'));
  }, 0);
}

/**
 * Dashboard-scoped Light (default) / Dark theme hook backed by
 * `velotexa-dashboard-theme` in `localStorage`. Leaves non-dashboard
 * routes on their own `velotexa-theme` preference.
 */
export function useDashboardTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = getSnapshot() === 'dark' ? 'light' : 'dark';
    setDocumentTheme(next);
    try {
      window.localStorage.setItem(DASHBOARD_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in private browsing
    }
    listeners.forEach((fn) => fn());
  }, []);

  return { theme, toggleTheme };
}
