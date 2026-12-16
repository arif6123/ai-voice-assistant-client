'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MessageSquareText, Mic, MicOff, PhoneOff } from 'lucide-react';
import type { OrbState } from '@/types/receptionist';

export interface ControlBarProps {
  state: OrbState;
  isMuted: boolean;
  callSeconds: number;
  onStart: () => void;
  onEnd: () => void;
  onMute: () => void;
  onOpenTranscript: () => void;
  onTypeInstead: () => void;
}

const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1];

function formatCallTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = (totalSeconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function ControlBar({
  state,
  isMuted,
  callSeconds,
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
            {/* Primary Pill Button with Gradient Border & Hover Glow */}
            <motion.button
              type="button"
              onClick={onStart}
              whileHover={prefersReduced ? undefined : { scale: 1.015 }}
              whileTap={prefersReduced ? undefined : { scale: 0.975 }}
              transition={{ duration: 0.25, ease: EASE_LUXURY }}
              className="group relative w-full sm:w-auto min-h-[56px] rounded-full p-[1.5px] bg-gradient-to-r from-[#7C5CFF] to-[#3DD6F5] shadow-[0_0_28px_rgba(124,92,255,0.28)] hover:shadow-[0_0_40px_rgba(61,214,245,0.38)] transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DD6F5] focus-visible:ring-offset-4 focus-visible:ring-offset-[#07070C] cursor-pointer"
            >
              <span className="flex h-full w-full min-h-[53px] items-center justify-center gap-3 rounded-full bg-[#0E0E17]/95 group-hover:bg-[#131322]/90 px-8 text-base font-medium tracking-[-0.01em] text-white/[0.95] transition-colors duration-300">
                <Mic className="h-5 w-5 text-[#3DD6F5] transition-transform duration-300 group-hover:scale-110" />
                <span>Start Conversation</span>
              </span>
            </motion.button>

            {/* Secondary "Type instead" link */}
            <button
              type="button"
              onClick={onTypeInstead}
              className="min-h-[48px] px-4 inline-flex items-center justify-center rounded-full text-[15px] text-white/60 hover:text-white/90 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] cursor-pointer"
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
            {/* Call Timer */}
            <div
              className="flex items-center gap-2 text-[14px] font-mono tabular-nums tracking-wider text-white/60"
              aria-label={`Call duration ${formatCallTime(callSeconds)}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#3DD6F5]" />
              <span>{formatCallTime(callSeconds)}</span>
            </div>

            {/* Floating Glass Control Bar — three 56px round buttons */}
            <div
              role="toolbar"
              aria-label="Call controls"
              className="glass-surface inline-flex items-center gap-4 rounded-full px-3 py-2.5"
            >
              {/* Mute Button (56px) */}
              <motion.button
                type="button"
                onClick={onMute}
                aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                aria-pressed={isMuted}
                whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                className={`h-14 w-14 rounded-full flex items-center justify-center transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DD6F5] cursor-pointer ${
                  isMuted
                    ? 'bg-white/15 text-white border border-white/25'
                    : 'bg-white/[0.06] hover:bg-white/[0.12] text-white/90 border border-white/[0.08]'
                }`}
                title="Mute / Unmute (Space)"
              >
                {isMuted ? (
                  <MicOff className="h-5 w-5" />
                ) : (
                  <Mic className="h-5 w-5" />
                )}
              </motion.button>

              {/* End Call Button (56px, #FF4D5E) */}
              <motion.button
                type="button"
                onClick={onEnd}
                aria-label="End conversation"
                whileHover={prefersReduced ? undefined : { scale: 1.04 }}
                whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                className="h-14 w-14 rounded-full flex items-center justify-center bg-[#FF4D5E] hover:bg-[#ff5f6e] text-white shadow-[0_0_24px_rgba(255,77,94,0.4)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070C] cursor-pointer"
                title="End call"
              >
                <PhoneOff className="h-5 w-5" />
              </motion.button>

              {/* Transcript Button (56px) */}
              <motion.button
                type="button"
                onClick={onOpenTranscript}
                aria-label="Open transcript and meetings"
                whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                className="h-14 w-14 rounded-full flex items-center justify-center bg-white/[0.06] hover:bg-white/[0.12] text-white/90 border border-white/[0.08] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DD6F5] cursor-pointer"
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
