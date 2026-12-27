'use client';

import { memo, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, X } from 'lucide-react';
import { EASE_LUXURY } from '@/lib/motion';
import TranscriptList from '@/components/drawer/TranscriptList';
import MeetingsList from '@/components/drawer/MeetingsList';
import type { BookingPrefill } from '@/components/drawer/InlineBookingCard';
import type { BookedMeeting, TranscriptMessage } from '@/types/receptionist';

export interface TranscriptDrawerProps {
  open: boolean;
  assistantKey?: string;
  initialTab?: 'transcript' | 'meetings';
  focusInputOnOpen?: boolean;
  messages: TranscriptMessage[];
  meetings: BookedMeeting[];
  isPending?: boolean;
  errorMessage?: string | null;
  conversationId?: string | null;
  bookingFormOpen?: boolean;
  bookingPrefill?: BookingPrefill | null;
  onClose: () => void;
  onSendText?: (text: string) => void;
  onDismissBookingForm?: () => void;
  onBookingComplete?: (meeting: BookedMeeting) => void;
  onResetSession?: () => void;
}

function TranscriptDrawerComponent({
  open,
  assistantKey,
  initialTab = 'transcript',
  focusInputOnOpen = false,
  messages,
  meetings,
  isPending = false,
  errorMessage = null,
  conversationId = null,
  bookingFormOpen = false,
  bookingPrefill = null,
  onClose,
  onSendText,
  onDismissBookingForm,
  onBookingComplete,
  onResetSession,
}: TranscriptDrawerProps) {
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<'transcript' | 'meetings'>(
    initialTab,
  );
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const drawerMotion = prefersReduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : isMobile
      ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }
      : { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Conversation transcript and meetings"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_LUXURY }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />

          <motion.aside
            {...drawerMotion}
            transition={{ duration: 0.4, ease: EASE_LUXURY }}
            style={{ background: 'var(--drawer-bg)' }}
            className="glass-surface absolute inset-x-0 bottom-0 h-[80dvh] rounded-t-[24px] sm:inset-x-auto sm:top-4 sm:right-4 sm:bottom-4 sm:h-auto sm:w-[416px] sm:rounded-[24px] flex flex-col overflow-hidden"
          >
            <div className="sm:hidden flex justify-center pt-3 pb-1">
              <span className="h-1 w-10 rounded-full bg-[var(--text-muted)]" />
            </div>

            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[var(--glass-border)]">
              <div
                role="tablist"
                aria-label="Drawer sections"
                className="flex items-center gap-1 rounded-full bg-[var(--pill-bg)] p-1 border border-[var(--glass-border)]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'transcript'}
                  onClick={() => setActiveTab('transcript')}
                  className={`min-h-[40px] px-4 rounded-full text-[14px] font-medium transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand cursor-pointer ${
                    activeTab === 'transcript'
                      ? 'bg-[var(--pill-active-bg)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Transcript
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'meetings'}
                  onClick={() => setActiveTab('meetings')}
                  className={`min-h-[40px] px-4 rounded-full text-[14px] font-medium transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand cursor-pointer flex items-center gap-2 ${
                    activeTab === 'meetings'
                      ? 'bg-[var(--pill-active-bg)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>Meetings</span>
                  {meetings.length > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-soft px-1.5 text-[13px] font-medium text-brand-accent">
                      {meetings.length}
                    </span>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-1">
                {onResetSession &&
                  (messages.length > 0 || meetings.length > 0) && (
                    <button
                      type="button"
                      onClick={onResetSession}
                      title="Start new conversation"
                      aria-label="Start new conversation"
                      className="h-10 w-10 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-active-bg)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="h-12 w-12 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-active-bg)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {activeTab === 'transcript' ? (
              <TranscriptList
                assistantKey={assistantKey}
                messages={messages}
                autoFocusInput={focusInputOnOpen}
                isPending={isPending}
                errorMessage={errorMessage}
                conversationId={conversationId}
                bookingFormOpen={bookingFormOpen}
                bookingPrefill={bookingPrefill}
                onSendText={onSendText}
                onDismissBookingForm={onDismissBookingForm}
                onBookingComplete={onBookingComplete}
              />
            ) : (
              <MeetingsList meetings={meetings} />
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

const TranscriptDrawer = memo(TranscriptDrawerComponent);
export default TranscriptDrawer;
