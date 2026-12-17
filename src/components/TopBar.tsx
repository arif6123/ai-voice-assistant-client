'use client';

import { memo } from 'react';
import { Moon, PanelRight, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

interface TopBarProps {
  brandName: string;
  onOpenDrawer: () => void;
}

function TopBarComponent({ brandName, onOpenDrawer }: TopBarProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <header className="relative z-20 w-full px-4 pt-4 sm:px-6">
      <div className="glass-surface mx-auto max-w-[720px] h-14 rounded-full px-3 sm:px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 pl-1">
          <span
            aria-hidden="true"
            className="h-7 w-7 rounded-full bg-gradient-to-br from-[#7C5CFF] to-[#3DD6F5] shadow-[0_0_16px_rgba(124,92,255,0.45)] flex items-center justify-center"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--surface-bg)]" />
          </span>
          <span className="text-[15px] font-medium tracking-[-0.01em] text-[var(--text-primary)]">
            {brandName}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">


          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="h-12 w-12 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-active-bg)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DD6F5] cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Open transcript and meetings drawer"
            className="h-12 w-12 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-active-bg)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DD6F5] cursor-pointer"
          >
            <PanelRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}

const TopBar = memo(TopBarComponent);
export default TopBar;
