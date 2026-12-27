'use client';

import { memo } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme, type ThemeMode } from '@/hooks/useTheme';
import { cn } from '@/lib/cn';

export interface ThemeToggleProps {
  variant?: 'ghost' | 'surface';
  size?: 'md' | 'lg';
  themeOverride?: ThemeMode;
  onToggleOverride?: () => void;
  className?: string;
}

function ThemeToggleComponent({
  variant = 'ghost',
  size = 'md',
  themeOverride,
  onToggleOverride,
  className,
}: ThemeToggleProps) {
  const hook = useTheme();
  const activeTheme = themeOverride ?? hook.theme;
  const handleToggle = onToggleOverride ?? hook.toggleTheme;
  const isDark = activeTheme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={label}
      className={cn(
        'flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent cursor-pointer',
        size === 'lg' ? 'h-12 w-12 rounded-full' : 'h-9 w-9',
        variant === 'surface'
          ? 'rounded-lg bg-[var(--surface-elevated)] border border-[var(--glass-border)] hover:bg-[var(--pill-bg)] hover:border-[var(--glass-border-hover)]'
          : 'rounded-full hover:bg-[var(--pill-active-bg)]',
        className,
      )}
    >
      {isDark ? (
        <Sun className={size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'} />
      ) : (
        <Moon className={size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'} />
      )}
    </button>
  );
}

const ThemeToggle = memo(ThemeToggleComponent);
export default ThemeToggle;
