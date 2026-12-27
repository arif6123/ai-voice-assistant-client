'use client';

import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_LUXURY } from '@/lib/motion';

interface OrbWaveformProps {
  visible: boolean;
  prefersReduced: boolean;
}

const WAVE_BARS = [
  { id: 0, base: 26, peak: 72, delay: 0 },
  { id: 1, base: 40, peak: 108, delay: 0.1 },
  { id: 2, base: 54, peak: 138, delay: 0.18 },
  { id: 3, base: 64, peak: 156, delay: 0.06 },
  { id: 4, base: 54, peak: 134, delay: 0.22 },
  { id: 5, base: 38, peak: 104, delay: 0.14 },
  { id: 6, base: 24, peak: 68, delay: 0.26 },
] as const;

function OrbWaveformComponent({ visible, prefersReduced }: OrbWaveformProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="speaking-waveform"
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center gap-2 sm:gap-2.5 px-8"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.85 }}
          transition={{ duration: 0.4, ease: EASE_LUXURY }}
        >
          {WAVE_BARS.map((bar) => (
            <motion.span
              key={bar.id}
              className="w-2 sm:w-2.5 rounded-full bg-gradient-to-t from-brand via-brand-speaking to-white/95 shadow-[0_0_16px_rgba(251,191,36,0.75)]"
              animate={
                prefersReduced
                  ? { height: bar.base }
                  : {
                      height: [
                        bar.base,
                        bar.peak,
                        bar.base * 0.7,
                        bar.peak * 0.82,
                        bar.base,
                      ],
                    }
              }
              transition={{
                duration: 1.35,
                delay: bar.delay,
                repeat: prefersReduced ? 0 : Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const OrbWaveform = memo(OrbWaveformComponent);
export default OrbWaveform;
