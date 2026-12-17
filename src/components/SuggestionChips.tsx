'use client';

import { memo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_LUXURY } from '@/lib/motion';

export interface SuggestionChipsProps {
  suggestions?: readonly string[];
  onSelect: (suggestion: string) => void;
  disabled?: boolean;
}

const DEFAULT_SUGGESTIONS = ['Our services', 'Pricing', 'Book a meeting'] as const;

function SuggestionChipsComponent({
  suggestions = DEFAULT_SUGGESTIONS,
  onSelect,
  disabled = false,
}: SuggestionChipsProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      className="w-full max-w-full overflow-x-auto no-scrollbar py-1"
      aria-label="Suggested topics"
    >
      <div className="flex flex-nowrap sm:flex-wrap items-center justify-start sm:justify-center gap-3 px-2 w-max sm:w-full mx-auto">
        {suggestions.map((item) => (
          <motion.button
            key={item}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(item)}
            whileHover={prefersReduced ? undefined : { y: -1 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.25, ease: EASE_LUXURY }}
            className="glass-surface shrink-0 min-h-[48px] px-5 rounded-full text-[15px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--glass-bg-hover)] hover:border-[var(--glass-border-hover)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] disabled:opacity-45 cursor-pointer"
          >
            {item}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

const SuggestionChips = memo(SuggestionChipsComponent);
export default SuggestionChips;
