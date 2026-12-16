'use client';

import { motion, useReducedMotion, AnimatePresence } from 'framer-motion';
import type { OrbState } from '@/types/receptionist';

export interface OrbProps {
  state: OrbState;
  /** Normalized mic volume in [0, 1] used during 'listening' state */
  volume?: number;
  /** Optional click handler (e.g., tap orb to start or toggle mute) */
  onClick?: () => void;
}

const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1];

const WAVE_BARS = [
  { id: 0, base: 26, peak: 72, delay: 0 },
  { id: 1, base: 40, peak: 108, delay: 0.1 },
  { id: 2, base: 54, peak: 138, delay: 0.18 },
  { id: 3, base: 64, peak: 156, delay: 0.06 },
  { id: 4, base: 54, peak: 134, delay: 0.22 },
  { id: 5, base: 38, peak: 104, delay: 0.14 },
  { id: 6, base: 24, peak: 68, delay: 0.26 },
];

export default function Orb({ state, volume = 0, onClick }: OrbProps) {
  const prefersReduced = useReducedMotion();

  const isSpeaking = state === 'speaking';
  const isListening = state === 'listening';
  const isConnecting = state === 'connecting';
  const isThinking = state === 'thinking';
  const isIdle = state === 'idle';

  const listeningScale = isListening && !prefersReduced ? 1 + volume * 0.13 : 1;
  const listeningGlowOpacity = isListening ? 0.32 + volume * 0.45 : 0.28;

  return (
    <div
      className="relative flex items-center justify-center select-none w-[220px] h-[220px] sm:w-[300px] sm:h-[300px]"
      role="img"
      aria-label={`AI Receptionist orb — ${state}`}
    >
      {/* 1. Blurred Outer Halo */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-10 rounded-full blur-3xl"
        animate={{
          opacity: isSpeaking
            ? 0.48
            : isThinking
              ? 0.38
              : isConnecting
                ? 0.34
                : listeningGlowOpacity,
          scale: isListening
            ? 1 + volume * 0.2
            : isSpeaking
              ? 1.08
              : 1,
          background: isSpeaking
            ? 'radial-gradient(circle, rgba(61,214,245,0.45) 0%, rgba(124,92,255,0.22) 52%, transparent 72%)'
            : 'radial-gradient(circle, rgba(124,92,255,0.42) 0%, rgba(61,214,245,0.18) 52%, transparent 72%)',
        }}
        transition={{ duration: 0.45, ease: EASE_LUXURY }}
      />

      {/* 2. Connecting Pulsing Ring */}
      <AnimatePresence>
        {isConnecting && (
          <motion.div
            key="connecting-ring"
            aria-hidden="true"
            className="pointer-events-none absolute inset-[-10px] rounded-full border border-[#7C5CFF]/50"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={
              prefersReduced
                ? { opacity: 0.55, scale: 1 }
                : {
                    opacity: [0.65, 0.12, 0.65],
                    scale: [0.97, 1.1, 0.97],
                  }
            }
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{
              duration: 1.8,
              repeat: prefersReduced ? 0 : Infinity,
              ease: EASE_LUXURY,
            }}
          />
        )}
      </AnimatePresence>

      {/* 3. Listening Ripple Rings */}
      <AnimatePresence>
        {isListening && !prefersReduced && (
          <>
            {[0, 0.75, 1.5].map((delay) => (
              <motion.div
                key={`ripple-${delay}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border border-[#7C5CFF]/35"
                initial={{ scale: 0.98, opacity: 0 }}
                animate={{
                  scale: [1, 1.32 + volume * 0.16],
                  opacity: [0.45 + volume * 0.25, 0],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 2.25,
                  delay,
                  repeat: Infinity,
                  ease: EASE_LUXURY,
                }}
              />
            ))}
          </>
        )}
      </AnimatePresence>

      {/* 4. Thinking Rotating Arc */}
      <AnimatePresence>
        {isThinking && (
          <motion.svg
            key="thinking-arc"
            aria-hidden="true"
            viewBox="0 0 320 320"
            className={`pointer-events-none absolute -inset-4 h-[calc(100%+32px)] w-[calc(100%+32px)] ${
              prefersReduced ? '' : 'animate-orb-rotate-fast'
            }`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE_LUXURY }}
          >
            <defs>
              <linearGradient
                id="thinkingArcGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#3DD6F5" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#7C5CFF" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#7C5CFF" stopOpacity="0" />
              </linearGradient>
            </defs>
            <circle
              cx="160"
              cy="160"
              r="152"
              fill="none"
              stroke="url(#thinkingArcGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="240 720"
            />
          </motion.svg>
        )}
      </AnimatePresence>

      {/* 5. Core Layered Sphere / Fluid Waveform Container */}
      <motion.button
        type="button"
        onClick={onClick}
        aria-label={isIdle ? 'Start voice conversation' : `Orb status: ${state}`}
        className="relative h-full w-full rounded-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] focus-visible:ring-offset-4 focus-visible:ring-offset-[#07070C] cursor-pointer"
        animate={
          isIdle && !prefersReduced
            ? { scale: [1, 1.04, 1] }
            : isListening
              ? { scale: listeningScale }
              : isSpeaking
                ? { scale: 0.98 }
                : { scale: 1 }
        }
        transition={
          isIdle && !prefersReduced
            ? { duration: 6, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.35, ease: EASE_LUXURY }
        }
        whileTap={prefersReduced ? undefined : { scale: 0.97 }}
        style={{
          boxShadow: isSpeaking
            ? '0 0 60px rgba(61, 214, 245, 0.35), inset 0 0 42px rgba(61, 214, 245, 0.32)'
            : '0 0 56px rgba(124, 92, 255, 0.32), inset 0 0 42px rgba(255, 255, 255, 0.16)',
        }}
      >
        {/* Base dark obsidian sphere surface */}
        <div
          className="absolute inset-0 rounded-full transition-colors duration-500"
          style={{
            background: isSpeaking
              ? 'radial-gradient(circle at 35% 30%, rgba(61,214,245,0.42) 0%, rgba(28,48,78,0.85) 55%, rgba(7,7,12,0.96) 100%)'
              : 'radial-gradient(circle at 35% 30%, rgba(124,92,255,0.42) 0%, rgba(24,22,52,0.88) 55%, rgba(7,7,12,0.96) 100%)',
          }}
        />

        {/* Slowly rotating layered conic/radial plasma gradient */}
        <motion.div
          aria-hidden="true"
          className={`absolute -inset-6 rounded-full opacity-85 blur-xl ${
            prefersReduced ? '' : 'animate-orb-rotate'
          }`}
          animate={{
            opacity: isSpeaking ? 0.5 : isListening ? 0.8 + volume * 0.2 : 0.82,
          }}
          transition={{ duration: 0.4, ease: EASE_LUXURY }}
          style={{
            background: isSpeaking
              ? 'conic-gradient(from 0deg, rgba(61,214,245,0.85), rgba(124,92,255,0.35), rgba(61,214,245,0.12), rgba(61,214,245,0.75))'
              : 'conic-gradient(from 0deg, rgba(124,92,255,0.9), rgba(61,214,245,0.72), rgba(124,92,255,0.18), rgba(124,92,255,0.85))',
          }}
        />

        {/* Inner floating luminous core */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-[14%] rounded-full blur-2xl"
          animate={{
            scale: isListening ? 0.95 + volume * 0.3 : isSpeaking ? 1.08 : 1,
            opacity: isSpeaking ? 0.65 : isListening ? 0.55 + volume * 0.35 : 0.5,
          }}
          transition={{ duration: 0.3, ease: EASE_LUXURY }}
          style={{
            background: isSpeaking
              ? 'radial-gradient(circle, rgba(61,214,245,0.85) 0%, rgba(124,92,255,0.2) 65%, transparent 100%)'
              : 'radial-gradient(circle, rgba(124,92,255,0.82) 0%, rgba(61,214,245,0.38) 65%, transparent 100%)',
          }}
        />

        {/* Thinking shimmer sweep */}
        <AnimatePresence>
          {isThinking && !prefersReduced && (
            <motion.div
              key="shimmer"
              aria-hidden="true"
              className="absolute inset-0 rounded-full"
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0.15, 0.55, 0.15],
                x: ['-45%', '45%', '-45%'],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                background:
                  'linear-gradient(110deg, transparent 25%, rgba(255,255,255,0.28) 50%, transparent 75%)',
              }}
            />
          )}
        </AnimatePresence>

        {/* AI Speaking Fluid Waveform Morph */}
        <AnimatePresence>
          {isSpeaking && (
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
                  className="w-2 sm:w-2.5 rounded-full bg-gradient-to-t from-[#7C5CFF] via-[#3DD6F5] to-white/95 shadow-[0_0_16px_rgba(61,214,245,0.75)]"
                  animate={
                    prefersReduced
                      ? { height: bar.base }
                      : {
                          height: [bar.base, bar.peak, bar.base * 0.7, bar.peak * 0.82, bar.base],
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

        {/* Glass specular top reflection & delicate rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border border-white/[0.14]"
          style={{
            background:
              'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.04) 28%, transparent 55%)',
          }}
        />
      </motion.button>
    </div>
  );
}
