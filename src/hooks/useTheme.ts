'use client';

import { useCallback, useSyncExternalStore } from 'react';

export type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'velotexa-theme';
const listeners = new Set<() => void>();

function getSnapshot(): ThemeMode {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function getServerSnapshot(): ThemeMode {
  return 'dark';
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function applyTheme(next: ThemeMode) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', next === 'dark');
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage errors in private browsing
  }
  listeners.forEach((fn) => fn());
}

/**
 * Hydration-safe Light / Dark theme hook backed by `localStorage` and `<html>` class.
 */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = getSnapshot() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  }, []);

  return { theme, toggleTheme };
}
