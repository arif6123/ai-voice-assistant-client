'use client';

import { memo, useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { EASE_LUXURY } from '@/lib/motion';

export interface CaptionLineProps {
  /** Text to display (1–2 lines max, fades in/out word by word) */
  text: string;
  /** Speaker indicator for subtle tone shift */
  speaker?: 'assistant' | 'user' | 'status';
}

function CaptionLineComponent({
  text,
  speaker = 'assistant',
}: CaptionLineProps) {
  const prefersReduced = useReducedMotion();
  const words = useMemo(
    () => (text.trim() ? text.trim().split(/\s+/) : []),
    [text],
  );

  return (
    <div
      className="min-h-[52px] w-full max-w-[560px] flex items-center justify-center px-2 text-center"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="wait">
        {words.length > 0 && (
          <motion.p
            key={text}
            initial={{ opacity: 0, y: prefersReduced ? 0 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: prefersReduced ? 0 : -4 }}
            transition={{ duration: 0.3, ease: EASE_LUXURY }}
            className={`text-base sm:text-[17px] leading-relaxed line-clamp-2 ${
              speaker === 'status'
                ? 'text-[var(--text-secondary)]'
                : speaker === 'user'
                  ? 'text-[var(--text-secondary)] italic'
                  : 'text-[var(--text-primary)]'
            }`}
          >
            {words.map((word, index) => (
              <motion.span
                key={`${index}-${word}`}
                className="inline-block mr-[0.3em] last:mr-0"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.32,
                  delay: prefersReduced ? 0 : Math.min(index * 0.045, 0.7),
                  ease: EASE_LUXURY,
                }}
              >
                {word}
              </motion.span>
            ))}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const CaptionLine = memo(CaptionLineComponent);
export default CaptionLine;
