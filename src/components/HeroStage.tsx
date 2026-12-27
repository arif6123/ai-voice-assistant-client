'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type MotionValue,
} from 'framer-motion';
import { EASE_LUXURY } from '@/lib/motion';
import AmbientBackdrop from '@/components/AmbientBackdrop';
import TopBar from '@/components/TopBar';
import Orb from '@/components/Orb';
import OrbStatusBadge from '@/components/OrbStatusBadge';
import CaptionLine from '@/components/CaptionLine';
import ControlBar from '@/components/ControlBar';
import SuggestionChips from '@/components/SuggestionChips';
import type { BookingPrefill } from '@/components/drawer/InlineBookingCard';
import type {
  BookedMeeting,
  OrbState,
  TranscriptMessage,
} from '@/types/receptionist';

// Lazy-load secondary overlay UI only when opened/triggered
const TranscriptDrawer = dynamic(
  () => import('@/components/TranscriptDrawer'),
  { ssr: false },
);
const MeetingToast = dynamic(() => import('@/components/MeetingToast'), {
  ssr: false,
});

export interface HeroStageProps {
  assistantKey?: string;
  brandName?: string;
  state: OrbState;
  isMuted: boolean;
  isChatPending?: boolean;
  volumeMotionValue?: MotionValue<number>;
  caption: string;
  captionSpeaker?: 'assistant' | 'user' | 'status';
  errorMessage?: string | null;
  messages: TranscriptMessage[];
  meetings: BookedMeeting[];
  toastMeeting: BookedMeeting | null;
  conversationId?: string | null;
  bookingFormOpen?: boolean;
  bookingPrefill?: BookingPrefill | null;
  onStart: () => void;
  onEnd: () => void;
  onMute: () => void;
  onSelectSuggestion: (prompt: string) => void;
  onSendText: (text: string) => void;
  onRetry: () => void;
  onDismissToast: () => void;
  onDismissBookingForm?: () => void;
  onBookingComplete?: (meeting: BookedMeeting) => void;
  onResetSession?: () => void;
}

export default function HeroStage({
  assistantKey,
  brandName = 'Velotexa IT Solution',
  state,
  isMuted,
  isChatPending = false,
  volumeMotionValue,
  caption,
  captionSpeaker = 'assistant',
  errorMessage = null,
  messages,
  meetings,
  toastMeeting,
  conversationId = null,
  bookingFormOpen = false,
  bookingPrefill = null,
  onStart,
  onEnd,
  onMute,
  onSelectSuggestion,
  onSendText,
  onRetry,
  onDismissToast,
  onDismissBookingForm,
  onBookingComplete,
  onResetSession,
}: HeroStageProps) {
  const prefersReduced = useReducedMotion();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [focusInputOnOpen, setFocusInputOnOpen] = useState(false);

  const isDrawerVisible = drawerOpen || bookingFormOpen;

  // Space key starts conversation or toggles mute (ignored when typing or drawer open)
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
      if (state === 'idle') onStart();
      else onMute();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state, drawerOpen, onStart, onMute]);

  const handleOpenDrawer = useCallback(() => {
    setFocusInputOnOpen(false);
    setDrawerOpen(true);
  }, []);

  const handleTypeInstead = useCallback(() => {
    setFocusInputOnOpen(true);
    setDrawerOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    onDismissBookingForm?.();
  }, [onDismissBookingForm]);

  const handleOrbClick = useCallback(() => {
    if (state === 'idle') onStart();
    else onMute();
  }, [state, onStart, onMute]);

  // Open chat drawer whenever a suggestion chip is clicked so the visitor reads the reply clearly
  const handleSelectSuggestion = useCallback(
    (prompt: string) => {
      setFocusInputOnOpen(false);
      setDrawerOpen(true);
      onSelectSuggestion(prompt);
    },
    [onSelectSuggestion],
  );

  return (
    <div className="relative h-dvh min-h-[680px] w-full overflow-hidden bg-[var(--surface-bg)] text-[var(--text-primary)] flex flex-col transition-colors duration-300">
      <AmbientBackdrop />

      <TopBar brandName={brandName} onOpenDrawer={handleOpenDrawer} />

      <main className="relative z-10 flex-1 w-full max-w-[720px] mx-auto px-6 py-4 sm:py-6 flex flex-col items-center justify-between text-center">
        {/* Top Copy Block */}
        <motion.div
          initial={{ opacity: 0, y: prefersReduced ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_LUXURY }}
          className="flex flex-col items-center gap-2 pt-2 sm:pt-4"
        >
          <span className="text-[14px] uppercase tracking-[0.2em] text-[var(--text-secondary)] font-medium">
            AI RECEPTIONIST
          </span>
          <h1 className="text-[32px] sm:text-[56px] font-medium tracking-[-0.03em] leading-[1.08] headline-gradient">
            Talk to us. We&apos;ll listen.
          </h1>
          <p className="text-base sm:text-[18px] text-[var(--text-secondary)] max-w-[460px] leading-relaxed">
            Ask about services, pricing, or book a meeting.
          </p>
        </motion.div>

        {/* Hero Orb + Live Status + Inline Error / Live Caption */}
        <div className="flex flex-col items-center justify-center gap-3 my-auto py-2">
          <Orb
            state={state}
            volumeMotionValue={volumeMotionValue}
            onClick={handleOrbClick}
          />

          <OrbStatusBadge state={state} isMuted={isMuted} />

          <AnimatePresence mode="wait">
            {errorMessage ? (
              <motion.div
                key="inline-error"
                role="alert"
                initial={{ opacity: 0, y: prefersReduced ? 0 : 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: prefersReduced ? 0 : -4 }}
                transition={{ duration: 0.3, ease: EASE_LUXURY }}
                className="min-h-[52px] flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[15px] text-[var(--text-secondary)] px-4"
              >
                <span>{errorMessage}</span>
                <button
                  type="button"
                  onClick={onRetry}
                  className="min-h-[48px] px-2 inline-flex items-center font-medium text-brand-accent hover:text-[var(--text-primary)] underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent rounded-lg cursor-pointer"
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
            onStart={onStart}
            onEnd={onEnd}
            onMute={onMute}
            onOpenTranscript={handleOpenDrawer}
            onTypeInstead={handleTypeInstead}
          />

          <SuggestionChips
            onSelect={handleSelectSuggestion}
            disabled={state === 'connecting' || isChatPending}
          />

          <footer className="pt-1 text-[14px] text-[var(--text-muted)] tracking-wide">
            Powered by Gemini Live
          </footer>
        </div>
      </main>

      {isDrawerVisible && (
        <TranscriptDrawer
          open={isDrawerVisible}
          assistantKey={assistantKey}
          initialTab="transcript"
          focusInputOnOpen={focusInputOnOpen}
          messages={messages}
          meetings={meetings}
          isPending={isChatPending}
          errorMessage={errorMessage}
          conversationId={conversationId}
          bookingFormOpen={bookingFormOpen}
          bookingPrefill={bookingPrefill}
          onClose={handleCloseDrawer}
          onSendText={onSendText}
          onDismissBookingForm={onDismissBookingForm}
          onBookingComplete={onBookingComplete}
          onResetSession={onResetSession}
        />
      )}

      {toastMeeting && (
        <MeetingToast meeting={toastMeeting} onDismiss={onDismissToast} />
      )}
    </div>
  );
}
