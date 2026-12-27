'use client';

import { memo, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, MessageSquare } from 'lucide-react';
import InlineBookingCard, {
  type BookingPrefill,
} from '@/components/drawer/InlineBookingCard';
import type { BookedMeeting, TranscriptMessage } from '@/types/receptionist';

interface TranscriptListProps {
  assistantKey?: string;
  messages: TranscriptMessage[];
  autoFocusInput?: boolean;
  isPending?: boolean;
  errorMessage?: string | null;
  conversationId?: string | null;
  bookingFormOpen?: boolean;
  bookingPrefill?: BookingPrefill | null;
  onSendText?: (text: string) => void;
  onDismissBookingForm?: () => void;
  onBookingComplete?: (meeting: BookedMeeting) => void;
}

function TranscriptListComponent({
  assistantKey,
  messages,
  autoFocusInput = false,
  isPending = false,
  errorMessage = null,
  conversationId = null,
  bookingFormOpen = false,
  bookingPrefill = null,
  onSendText,
  onDismissBookingForm,
  onBookingComplete,
}: TranscriptListProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!autoFocusInput) return;
    const id = setTimeout(() => inputRef.current?.focus(), 220);
    return () => clearTimeout(id);
  }, [autoFocusInput]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isPending, bookingFormOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned || !onSendText || isPending) return;
    onSendText(cleaned);
    setDraft('');
  };

  return (
    <>
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12">
            <div className="h-12 w-12 rounded-full bg-[var(--pill-bg)] border border-[var(--glass-border)] flex items-center justify-center mb-4">
              <MessageSquare className="h-5 w-5 text-[var(--text-secondary)]" />
            </div>
            <p className="text-base font-medium text-[var(--text-primary)]">
              No messages yet
            </p>
            <p className="mt-1.5 text-[15px] text-[var(--text-secondary)]">
              Start a voice conversation or type a message below.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                style={{
                  background:
                    msg.role === 'user'
                      ? 'var(--bubble-user-bg)'
                      : 'var(--bubble-ai-bg)',
                }}
                className="max-w-[84%] rounded-[20px] px-4 py-3 text-[15px] leading-relaxed text-[var(--text-primary)] border border-[var(--glass-border)]"
              >
                {msg.text}
              </div>
              <span className="mt-1.5 px-1 text-[14px] text-[var(--text-muted)]">
                {msg.timestamp}
              </span>
            </div>
          ))
        )}
        {isPending && (
          <div
            className="flex flex-col items-start"
            role="status"
            aria-label="Assistant is thinking"
          >
            <div
              style={{ background: 'var(--bubble-ai-bg)' }}
              className="inline-flex items-center gap-2.5 rounded-[20px] px-4 py-3 border border-[var(--glass-border)]"
            >
              {/* Brand logo gently floating, breathing, and rotating while AI replies */}
              <motion.span
                aria-hidden="true"
                className="relative h-6 w-6 rounded-full bg-brand-gradient shadow-[0_0_14px_rgba(249,115,22,0.5)] flex items-center justify-center"
                animate={
                  prefersReduced
                    ? undefined
                    : {
                        y: [0, -2.5, 0],
                        scale: [0.94, 1.08, 0.94],
                        rotate: [0, 360],
                      }
                }
                transition={
                  prefersReduced
                    ? undefined
                    : {
                        y: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' },
                        scale: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' },
                        rotate: { duration: 3.2, repeat: Infinity, ease: 'linear' },
                      }
                }
              >
                <motion.span
                  className="h-2 w-2 rounded-full bg-[var(--surface-bg)]"
                  animate={
                    prefersReduced
                      ? undefined
                      : { scale: [0.85, 1.15, 0.85] }
                  }
                  transition={
                    prefersReduced
                      ? undefined
                      : { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
                  }
                />
              </motion.span>
              <span className="text-[14px] text-[var(--text-secondary)]">
                Thinking…
              </span>
            </div>
          </div>
        )}
        {bookingFormOpen && onBookingComplete && onDismissBookingForm && (
          <InlineBookingCard
            assistantKey={assistantKey}
            conversationId={conversationId}
            prefill={bookingPrefill}
            onBooked={onBookingComplete}
            onDismiss={onDismissBookingForm}
          />
        )}
        {errorMessage && (
          <div
            role="alert"
            className="rounded-[16px] border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-[14px] text-red-600 dark:text-red-400"
          >
            {errorMessage}
          </div>
        )}
        <div ref={listEndRef} />
      </div>

      {onSendText && (
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-[var(--glass-border)] flex items-center gap-2"
        >
          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 min-h-[48px] rounded-full bg-[var(--pill-bg)] border border-[var(--glass-border)] px-5 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-brand/70 focus:ring-2 focus:ring-brand/15 transition-colors"
          />
          <button
            type="submit"
            disabled={!draft.trim() || isPending}
            aria-label="Send message"
            className="h-12 w-12 shrink-0 rounded-full bg-brand-gradient text-white flex items-center justify-center disabled:opacity-35 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent cursor-pointer"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
        </form>
      )}
    </>
  );
}

const TranscriptList = memo(TranscriptListComponent);
export default TranscriptList;
