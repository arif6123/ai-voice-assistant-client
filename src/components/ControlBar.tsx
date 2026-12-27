'use client';

import { memo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MessageSquareText, Mic, MicOff, PhoneOff } from 'lucide-react';
import { EASE_LUXURY } from '@/lib/motion';
import CallTimer from '@/components/CallTimer';
import type { OrbState } from '@/types/receptionist';

export interface ControlBarProps {
  state: OrbState;
  isMuted: boolean;
  onStart: () => void;
  onEnd: () => void;
  onMute: () => void;
  onOpenTranscript: () => void;
  onTypeInstead: () => void;
}

function ControlBarComponent({
  state,
  isMuted,
  onStart,
  onEnd,
  onMute,
  onOpenTranscript,
  onTypeInstead,
}: ControlBarProps) {
  const prefersReduced = useReducedMotion();
  const isInCall = state !== 'idle';

  return (
    <div className="w-full flex flex-col items-center justify-center">
      <AnimatePresence mode="wait">
        {!isInCall ? (
          <motion.div
            key="idle-controls"
            initial={{ opacity: 0, y: prefersReduced ? 0 : 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: prefersReduced ? 0 : -8, scale: 0.96 }}
            transition={{ duration: 0.38, ease: EASE_LUXURY }}
            className="w-full flex flex-col items-center gap-2"
          >
            <motion.button
              type="button"
              onClick={onStart}
              whileHover={prefersReduced ? undefined : { scale: 1.015 }}
              whileTap={prefersReduced ? undefined : { scale: 0.975 }}
              transition={{ duration: 0.25, ease: EASE_LUXURY }}
              className="group relative w-full sm:w-auto min-h-[56px] rounded-full p-[1.5px] bg-brand-gradient shadow-[var(--brand-shadow)] hover:shadow-[var(--brand-shadow-hover)] transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--surface-bg)] cursor-pointer"
            >
              <span className="flex h-full w-full min-h-[53px] items-center justify-center gap-3 rounded-full bg-[var(--btn-inner-bg)] group-hover:bg-[var(--btn-inner-hover)] px-8 text-base font-medium tracking-[-0.01em] text-[var(--text-primary)] transition-colors duration-300">
                <Mic className="h-5 w-5 text-brand-accent transition-transform duration-300 group-hover:scale-110" />
                <span>Start Conversation</span>
              </span>
            </motion.button>

            <button
              type="button"
              onClick={onTypeInstead}
              className="min-h-[48px] px-4 inline-flex items-center justify-center rounded-full text-[15px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand cursor-pointer"
            >
              Type instead
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="active-controls"
            initial={{ opacity: 0, y: prefersReduced ? 0 : 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: prefersReduced ? 0 : 8, scale: 0.94 }}
            transition={{ duration: 0.4, ease: EASE_LUXURY }}
            className="flex flex-col items-center gap-3"
          >
            <CallTimer active={isInCall} />

            <div
              role="toolbar"
              aria-label="Call controls"
              className="glass-surface inline-flex items-center gap-4 rounded-full px-3 py-2.5"
            >
              <motion.button
                type="button"
                onClick={onMute}
                aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                aria-pressed={isMuted}
                whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                className={`h-14 w-14 rounded-full flex items-center justify-center transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent cursor-pointer ${
                  isMuted
                    ? 'bg-[var(--pill-active-bg)] text-[var(--text-primary)] border border-[var(--glass-border-hover)]'
                    : 'bg-[var(--pill-bg)] hover:bg-[var(--pill-active-bg)] text-[var(--text-primary)] border border-[var(--glass-border)]'
                }`}
                title="Mute / Unmute (Space)"
              >
                {isMuted ? (
                  <MicOff className="h-5 w-5" />
                ) : (
                  <Mic className="h-5 w-5" />
                )}
              </motion.button>

              <motion.button
                type="button"
                onClick={onEnd}
                aria-label="End conversation"
                whileHover={prefersReduced ? undefined : { scale: 1.04 }}
                whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                className="h-14 w-14 rounded-full flex items-center justify-center bg-[#FF4D5E] hover:bg-[#ff5f6e] text-white shadow-[0_0_24px_rgba(255,77,94,0.4)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-bg)] cursor-pointer"
                title="End call"
              >
                <PhoneOff className="h-5 w-5" />
              </motion.button>

              <motion.button
                type="button"
                onClick={onOpenTranscript}
                aria-label="Open transcript and meetings"
                whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                className="h-14 w-14 rounded-full flex items-center justify-center bg-[var(--pill-bg)] hover:bg-[var(--pill-active-bg)] text-[var(--text-primary)] border border-[var(--glass-border)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent cursor-pointer"
                title="Transcript & Meetings"
              >
                <MessageSquareText className="h-5 w-5" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const ControlBar = memo(ControlBarComponent);
export default ControlBar;
