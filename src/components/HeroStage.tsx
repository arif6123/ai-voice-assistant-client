'use client';

import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { PanelRight } from 'lucide-react';
import Orb from '@/components/Orb';
import CaptionLine from '@/components/CaptionLine';
import ControlBar from '@/components/ControlBar';
import SuggestionChips from '@/components/SuggestionChips';
import TranscriptDrawer from '@/components/TranscriptDrawer';
import MeetingToast from '@/components/MeetingToast';
import { useMicVolume } from '@/hooks/useMicVolume';
import type {
  BookedMeeting,
  OrbState,
  TranscriptMessage,
} from '@/types/receptionist';

export interface HeroStageProps {
  brandName?: string;
  state: OrbState;
  isMuted: boolean;
  callSeconds: number;
  caption: string;
  captionSpeaker?: 'assistant' | 'user' | 'status';
  errorMessage?: string | null;
  messages: TranscriptMessage[];
  meetings: BookedMeeting[];
  toastMeeting: BookedMeeting | null;
  /** Optional external mic volume [0..1] from an active AudioWorklet session */
  volume?: number;
  enableRealMic?: boolean;
  onStart: () => void;
  onEnd: () => void;
  onMute: () => void;
  onSelectSuggestion: (prompt: string) => void;
  onSendText: (text: string) => void;
  onRetry: () => void;
  onDismissToast: () => void;
}

const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1];

function getOrbStatusLabel(state: OrbState, isMuted: boolean): string {
  if (state === 'listening' && isMuted) return 'Muted';
  switch (state) {
    case 'idle':
      return 'Ready';
    case 'connecting':
      return 'Connecting…';
    case 'listening':
      return 'Listening…';
    case 'speaking':
      return 'Speaking…';
    case 'thinking':
      return 'Thinking…';
  }
}

export default function HeroStage({
  brandName = 'Aether Studio',
  state,
  isMuted,
  callSeconds,
  caption,
  captionSpeaker = 'assistant',
  errorMessage = null,
  messages,
  meetings,
  toastMeeting,
  volume,
  enableRealMic = true,
  onStart,
  onEnd,
  onMute,
  onSelectSuggestion,
  onSendText,
  onRetry,
  onDismissToast,
}: HeroStageProps) {
  const prefersReduced = useReducedMotion();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'transcript' | 'meetings'>(
    'transcript',
  );
  const [focusInputOnOpen, setFocusInputOnOpen] = useState(false);

  // Use caller-provided live mic volume if available; otherwise read via Web Audio AnalyserNode
  const fallbackMicVolume = useMicVolume({
    active: volume === undefined && state === 'listening',
    muted: isMuted,
    enableRealMic,
  });
  const micVolume = volume ?? fallbackMicVolume;

  // Faint cursor-following parallax glow
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 60, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 60, damping: 24, mass: 0.6 });
  const cursorGlow = useMotionTemplate`radial-gradient(520px circle at ${smoothX}px ${smoothY}px, rgba(124, 92, 255, 0.08), rgba(61, 214, 245, 0.03) 45%, transparent 72%)`;

  useEffect(() => {
    if (prefersReduced) return;
    mouseX.set(window.innerWidth / 2);
    mouseY.set(window.innerHeight / 2);

    const onPointerMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [mouseX, mouseY, prefersReduced]);

  // Space key starts conversation or toggles mute (when not typing)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || drawerOpen) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'BUTTON' ||
        target?.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      if (state === 'idle') {
        onStart();
      } else {
        onMute();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state, drawerOpen, onStart, onMute]);

  const openTranscript = (focusInput = false) => {
    setDrawerTab('transcript');
    setFocusInputOnOpen(focusInput);
    setDrawerOpen(true);
  };

  return (
    <div className="relative h-dvh min-h-[680px] w-full overflow-hidden bg-[#07070C] text-white/[0.92] flex flex-col">
      {/* Ambient Radial Violet-to-Blue Glow Behind Orb (15–20% opacity) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(640px circle at 50% 48%, rgba(124, 92, 255, 0.18) 0%, rgba(61, 214, 245, 0.08) 38%, transparent 70%)',
        }}
      />

      {/* Cursor-following Faint Parallax Glow */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: cursorGlow }}
        />
      )}

      {/* Subtle Film-Grain Noise Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 film-grain opacity-[0.04]"
      />

      {/* Top Bar (Thin Glass) */}
      <header className="relative z-20 w-full px-4 pt-4 sm:px-6">
        <div className="glass-surface mx-auto max-w-[720px] h-14 rounded-full px-3 sm:px-4 flex items-center justify-between">
          {/* Left: Brand Logo + Name */}
          <div className="flex items-center gap-2.5 pl-1">
            <span
              aria-hidden="true"
              className="h-7 w-7 rounded-full bg-gradient-to-br from-[#7C5CFF] to-[#3DD6F5] shadow-[0_0_16px_rgba(124,92,255,0.45)] flex items-center justify-center"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#07070C]" />
            </span>
            <span className="text-[15px] font-medium tracking-[-0.01em] text-white/[0.92]">
              {brandName}
            </span>
          </div>

          {/* Right: Status Pill + Transcript/Menu Icon */}
          <div className="flex items-center gap-2">
            <div
              className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] border border-white/[0.08] px-3 py-1 text-[14px] text-white/70"
              aria-label="Assistant status: Online"
            >
              <span className="h-2 w-2 rounded-full bg-[#3DD6F5] shadow-[0_0_8px_#3DD6F5]" />
              <span>Online</span>
            </div>

            <button
              type="button"
              onClick={() => openTranscript(false)}
              aria-label="Open transcript and meetings drawer"
              className="h-12 w-12 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/[0.08] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DD6F5] cursor-pointer"
            >
              <PanelRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Viewport Centered Single Stage */}
      <main className="relative z-10 flex-1 w-full max-w-[720px] mx-auto px-6 py-4 sm:py-6 flex flex-col items-center justify-between text-center">
        {/* Top Copy Block */}
        <motion.div
          initial={{ opacity: 0, y: prefersReduced ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_LUXURY }}
          className="flex flex-col items-center gap-2 pt-2 sm:pt-4"
        >
          <span className="text-[14px] uppercase tracking-[0.2em] text-white/60 font-medium">
            AI RECEPTIONIST
          </span>
          <h1 className="text-[32px] sm:text-[56px] font-medium tracking-[-0.03em] leading-[1.08] bg-gradient-to-b from-white/[0.95] via-white/[0.9] to-white/55 bg-clip-text text-transparent">
            Talk to us. We&apos;ll listen.
          </h1>
          <p className="text-base sm:text-[18px] text-white/60 max-w-[460px] leading-relaxed">
            Ask about services, pricing, or book a meeting.
          </p>
        </motion.div>

        {/* Hero Orb + Live Status + Calm Inline Error / Live Caption */}
        <div className="flex flex-col items-center justify-center gap-3 my-auto py-2">
          <Orb
            state={state}
            volume={micVolume}
            onClick={() => {
              if (state === 'idle') onStart();
              else onMute();
            }}
          />

          {/* Live Status Indicator Below Circle */}
          <div className="h-7 flex items-center justify-center" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${state}-${isMuted}`}
                initial={{ opacity: 0, y: prefersReduced ? 0 : 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: prefersReduced ? 0 : -4 }}
                transition={{ duration: 0.28, ease: EASE_LUXURY }}
                className="inline-flex items-center gap-2 text-[14px] font-medium tracking-[0.08em] uppercase text-white/60"
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                    state === 'speaking'
                      ? 'bg-[#3DD6F5] shadow-[0_0_8px_#3DD6F5]'
                      : state === 'listening' && !isMuted
                        ? 'bg-[#7C5CFF] shadow-[0_0_8px_#7C5CFF]'
                        : state === 'connecting' || state === 'thinking'
                          ? 'bg-[#7C5CFF] animate-pulse'
                          : 'bg-white/35'
                  }`}
                />
                <span>{getOrbStatusLabel(state, isMuted)}</span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Calm Inline Error Message (no alert popups) */}
          <AnimatePresence mode="wait">
            {errorMessage ? (
              <motion.div
                key="inline-error"
                role="alert"
                initial={{ opacity: 0, y: prefersReduced ? 0 : 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: prefersReduced ? 0 : -4 }}
                transition={{ duration: 0.3, ease: EASE_LUXURY }}
                className="min-h-[52px] flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[15px] text-white/75 px-4"
              >
                <span>{errorMessage}</span>
                <button
                  type="button"
                  onClick={onRetry}
                  className="min-h-[48px] px-2 inline-flex items-center font-medium text-[#3DD6F5] hover:text-white underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DD6F5] rounded-lg cursor-pointer"
                >
                  Try again
                </button>
              </motion.div>
            ) : (
              <CaptionLine
                key="caption"
                text={caption}
                speaker={captionSpeaker}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Controls + Suggestion Chips + Footer */}
        <div className="w-full flex flex-col items-center gap-4 pb-2">
          <ControlBar
            state={state}
            isMuted={isMuted}
            callSeconds={callSeconds}
            onStart={onStart}
            onEnd={onEnd}
            onMute={onMute}
            onOpenTranscript={() => openTranscript(false)}
            onTypeInstead={() => openTranscript(true)}
          />

          <SuggestionChips
            onSelect={onSelectSuggestion}
            disabled={state === 'connecting'}
          />

          <footer className="pt-1 text-[14px] text-white/40 tracking-wide">
            Powered by Gemini Live
          </footer>
        </div>
      </main>

      {/* Transcript & Meetings Glass Drawer (Bottom Sheet on Mobile) */}
      <TranscriptDrawer
        open={drawerOpen}
        initialTab={drawerTab}
        focusInputOnOpen={focusInputOnOpen}
        messages={messages}
        meetings={meetings}
        onClose={() => setDrawerOpen(false)}
        onSendText={onSendText}
      />

      {/* Meeting Confirmation Slide-Up Glass Toast */}
      <MeetingToast meeting={toastMeeting} onDismiss={onDismissToast} />
    </div>
  );
}
