'use client';

import { memo } from 'react';
import { PanelRight } from 'lucide-react';
import BrandMark from '@/components/ui/BrandMark';
import ThemeToggle from '@/components/ui/ThemeToggle';

interface TopBarProps {
  brandName: string;
  onOpenDrawer: () => void;
}

function TopBarComponent({ brandName, onOpenDrawer }: TopBarProps) {
  return (
    <header className="relative z-20 w-full px-4 pt-4 sm:px-6">
      <div className="glass-surface mx-auto max-w-[720px] h-14 rounded-full px-3 sm:px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 pl-1">
          <BrandMark size="md" variant="gradient" glow />
          <span className="text-[15px] font-medium tracking-[-0.01em] text-[var(--text-primary)]">
            {brandName}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle size="lg" />

          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Open transcript and meetings drawer"
            className="h-12 w-12 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-active-bg)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent cursor-pointer"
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
