'use client';

import { motion, useReducedMotion } from 'framer-motion';

export interface SuggestionChipsProps {
  suggestions?: string[];
  onSelect: (suggestion: string) => void;
  disabled?: boolean;
}

const DEFAULT_SUGGESTIONS = ['Our services', 'Pricing', 'Book a meeting'];
const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function SuggestionChips({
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
            className="glass-surface shrink-0 min-h-[48px] px-5 rounded-full text-[15px] text-white/75 hover:text-white hover:bg-white/[0.09] hover:border-white/[0.15] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] disabled:opacity-45 cursor-pointer"
          >
            {item}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
