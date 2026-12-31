'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Bot,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Mic,
  MicOff,
  Paperclip,
  Phone,
  Send,
  Smile,
  X,
} from 'lucide-react';
import '@/app/widget.css';
import CallTimer from '@/components/CallTimer';
import InlineBookingCard from '@/components/drawer/InlineBookingCard';
import { useVoiceSession } from '@/hooks/useVoiceSession';
import { cn } from '@/lib/cn';
import type { OrbState } from '@/types/receptionist';

interface WidgetAppProps {
  assistantKey?: string;
  brandName?: string;
  showCloseButton?: boolean;
  onClose?: () => void;
  className?: string;
}

const QUICK_REPLIES = [
  'Our Services',
  'Pricing',
  'Book a Meeting',
] as const;

const VOICE_STATUS_TEXT: Record<OrbState, string> = {
  idle: 'Ready',
  connecting: 'Connecting...',
  listening: 'Listening...',
  thinking: 'Thinking...',
  speaking: 'Speaking...',
};

export default function WidgetApp({
  assistantKey,
  brandName = 'AI Receptionist',
  showCloseButton = true,
  onClose,
  className,
}: WidgetAppProps) {
  const {
    orbState,
    isMuted,
    isChatPending,
    caption,
    errorMessage,
    messages,
    meetings,
    conversationId,
    bookingFormOpen,
    bookingPrefill,
    startCall,
    endCall,
    toggleMute,
    sendText,
    retry,
    dismissBookingForm,
    completeInlineBooking,
  } = useVoiceSession(assistantKey);

  const [voiceOverlayOpen, setVoiceOverlayOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const isCallActive = orbState !== 'idle';
  // Automatically show chat body whenever booking form opens so InlineBookingCard is never hidden behind the voice overlay
  const showVoiceOverlay = voiceOverlayOpen && !bookingFormOpen;
  const isWaveActive =
    !isMuted && (orbState === 'listening' || orbState === 'speaking');

  useEffect(() => {
    if (!showVoiceOverlay) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [showVoiceOverlay, messages.length, isChatPending, bookingFormOpen]);

  const handleOpenVoice = useCallback(() => {
    if (bookingFormOpen) dismissBookingForm();
    setVoiceOverlayOpen(true);
    if (!isCallActive) {
      startCall();
    }
  }, [bookingFormOpen, dismissBookingForm, isCallActive, startCall]);

  const handleEndVoice = useCallback(() => {
    endCall();
    setVoiceOverlayOpen(false);
  }, [endCall]);

  const handleCloseWidget = useCallback(() => {
    if (onClose) {
      onClose();
      return;
    }
    if (typeof window !== 'undefined' && window.parent !== window) {
      window.parent.postMessage({ type: 'velotexa:close' }, '*');
    }
  }, [onClose]);

  const handleSend = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const cleaned = draft.trim();
      if (!cleaned || isChatPending) return;
      setDraft('');
      setVoiceOverlayOpen(false);
      sendText(cleaned);
    },
    [draft, isChatPending, sendText],
  );

  const handleQuickReply = useCallback(
    (text: string) => {
      setVoiceOverlayOpen(false);
      sendText(text);
    },
    [sendText],
  );

  return (
    <div
      className={cn(
        'vx-widget relative h-dvh w-full overflow-hidden flex flex-col bg-[var(--w-widget-bg)] text-[var(--w-text-main)]',
        className,
      )}
    >
      {/* Header — Exact sample.html orange bar */}
      <header className="h-[72px] shrink-0 bg-[var(--w-primary)] text-white px-[18px] py-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-white text-[var(--w-primary)] flex items-center justify-center shrink-0">
            <Bot className="w-[22px] h-[22px]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[16px] font-semibold leading-[1.2] truncate">
              {brandName}
            </h1>
            <div className="flex items-center gap-1.5 text-[12px] opacity-95 mt-0.5 leading-none">
              <span className="w-2 h-2 rounded-full bg-[#4ADE80] shrink-0" />
              <span>Online Now</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleOpenVoice}
            title="Start voice call"
            aria-label="Start voice call"
            className="w-[34px] h-[34px] rounded-full bg-white/16 hover:bg-white/28 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <Phone className="w-[17px] h-[17px]" aria-hidden="true" />
          </button>

          {showCloseButton && (
            <button
              type="button"
              onClick={handleCloseWidget}
              title="Close"
              aria-label="Close widget"
              className="w-[34px] h-[34px] rounded-full bg-white/16 hover:bg-white/28 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {/* Messages Area — Exact sample.html chat-body */}
      <main className="vx-chat-body flex-1 min-h-0 px-4 py-[18px] bg-[var(--w-body-bg)] overflow-y-auto flex flex-col gap-3.5 transition-colors">
        {/* Default Greeting + Quick-Reply Pills */}
        {messages.length === 0 && (
          <div className="flex flex-col items-start gap-1.5">
            <span className="text-[11px] font-semibold text-[var(--w-text-muted)] ml-[38px]">
              {brandName}
            </span>
            <div className="flex items-end gap-2 max-w-[88%]">
              <div className="w-7 h-7 rounded-full bg-[var(--w-primary)] text-white flex items-center justify-center shrink-0">
                <Bot className="w-[15px] h-[15px]" aria-hidden="true" />
              </div>
              <div className="px-3.5 py-[11px] rounded-[16px] rounded-bl-[4px] bg-[var(--w-bot-bubble)] text-[var(--w-bot-text)] text-[14px] leading-[1.45]">
                Hi! Welcome to {brandName}.
              </div>
            </div>
            <div className="flex items-end gap-2 max-w-[88%] ml-9">
              <div className="px-3.5 py-[11px] rounded-[16px] rounded-bl-[4px] bg-[var(--w-bot-bubble)] text-[var(--w-bot-text)] text-[14px] leading-[1.45]">
                How can I help you today?
              </div>
            </div>
            <div className="flex flex-wrap gap-2 ml-9 mt-0.5">
              {QUICK_REPLIES.map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => handleQuickReply(pill)}
                  className="px-4 py-2 rounded-full border-[1.5px] border-[var(--w-primary)] bg-[var(--w-surface)] text-[var(--w-primary)] hover:bg-[var(--w-primary)] hover:text-white text-[13px] font-semibold transition-all cursor-pointer"
                >
                  {pill}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Live Transcript Messages */}
        {messages.map((msg, index) => {
          const prev = messages[index - 1];
          const isContinuation = prev && prev.role === msg.role;

          if (msg.role === 'user') {
            return (
              <div key={msg.id} className="flex flex-col items-end gap-1">
                <div className="flex items-end max-w-[88%]">
                  <div className="px-3.5 py-[11px] rounded-[16px] rounded-br-[4px] bg-[var(--w-primary)] text-white text-[14px] leading-[1.45] whitespace-pre-wrap break-words">
                    {msg.text}
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex flex-col items-start gap-1.5">
              {!isContinuation && (
                <span className="text-[11px] font-semibold text-[var(--w-text-muted)] ml-[38px]">
                  {brandName}
                </span>
              )}
              <div
                className={cn(
                  'flex items-end gap-2 max-w-[88%]',
                  isContinuation && 'ml-9',
                )}
              >
                {!isContinuation && (
                  <div className="w-7 h-7 rounded-full bg-[var(--w-primary)] text-white flex items-center justify-center shrink-0">
                    <Bot className="w-[15px] h-[15px]" aria-hidden="true" />
                  </div>
                )}
                <div className="px-3.5 py-[11px] rounded-[16px] rounded-bl-[4px] bg-[var(--w-bot-bubble)] text-[var(--w-bot-text)] text-[14px] leading-[1.45] whitespace-pre-wrap break-words">
                  {msg.text}
                </div>
              </div>
            </div>
          );
        })}

        {/* Typing Indicator */}
        {isChatPending && (
          <div className="flex flex-col items-start gap-1.5">
            <span className="text-[11px] font-semibold text-[var(--w-text-muted)] ml-[38px]">
              {brandName}
            </span>
            <div className="flex items-end gap-2 max-w-[88%]">
              <div className="w-7 h-7 rounded-full bg-[var(--w-primary)] text-white flex items-center justify-center shrink-0">
                <Bot className="w-[15px] h-[15px]" aria-hidden="true" />
              </div>
              <div className="px-3.5 py-[11px] rounded-[16px] rounded-bl-[4px] bg-[var(--w-bot-bubble)] text-[var(--w-text-muted)] text-[14px] leading-[1.45]">
                Typing...
              </div>
            </div>
          </div>
        )}

        {/* Confirmed Meetings Card(s) */}
        {meetings.map((meeting) => (
          <div
            key={meeting.id}
            className="ml-9 max-w-[88%] rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-3 space-y-1"
          >
            <div className="flex items-center justify-between gap-2 text-[12.5px] font-semibold text-emerald-700 dark:text-emerald-300">
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{meeting.title}</span>
              </span>
              <Calendar className="w-3.5 h-3.5 shrink-0" />
            </div>
            <p className="text-[12px] text-[var(--w-text-muted)]">
              {meeting.date} · {meeting.time}
            </p>
            {meeting.meetingLink && (
              <a
                href={meeting.meetingLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--w-primary)] hover:underline pt-0.5"
              >
                <span>Join Meeting Link</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        ))}

        {/* Preserved White-Label Inline Booking Form */}
        {bookingFormOpen && (
          <div className="w-full pt-1">
            <InlineBookingCard
              assistantKey={assistantKey}
              conversationId={conversationId}
              prefill={bookingPrefill}
              onBooked={completeInlineBooking}
              onDismiss={dismissBookingForm}
            />
          </div>
        )}

        {/* Inline Error Message (when not inside Voice overlay) */}
        {errorMessage && !showVoiceOverlay && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-[12.5px] text-red-600 dark:text-red-300">
            {errorMessage}
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* Voice Call Overlay — Exact sample.html design */}
      {showVoiceOverlay && (
        <div
          className="absolute inset-x-0 top-[72px] bottom-[34px] z-10 bg-[var(--w-widget-bg)] flex flex-col items-center justify-center gap-5 p-6"
          role="dialog"
          aria-label="Live voice call"
        >
          <div
            className={cn(
              'vx-voice-ring w-[110px] h-[110px] rounded-full bg-[var(--w-primary-soft)] flex items-center justify-center',
              (!isCallActive || isMuted) && 'vx-voice-ring--paused',
            )}
          >
            <div className="w-[74px] h-[74px] rounded-full bg-[var(--w-primary)] text-white flex items-center justify-center">
              <Mic className="w-[30px] h-[30px]" aria-hidden="true" />
            </div>
          </div>

          <div className="flex flex-col items-center gap-1.5 text-center">
            <p className="text-[16px] font-semibold text-[var(--w-text-main)]">
              {isMuted ? 'Muted' : VOICE_STATUS_TEXT[orbState]}
            </p>
            <CallTimer active={isCallActive} />
          </div>

          <div
            className={cn(
              'vx-waveform flex items-center gap-[5px] h-7',
              isWaveActive && 'vx-waveform--active',
            )}
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>

          {errorMessage ? (
            <div className="w-full max-w-[280px] rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2 text-center text-[12.5px] text-red-600 dark:text-red-300 space-y-1.5">
              <p>{errorMessage}</p>
              <button
                type="button"
                onClick={retry}
                className="text-[12px] font-semibold underline cursor-pointer"
              >
                Try again
              </button>
            </div>
          ) : caption ? (
            <p className="max-w-[280px] text-center text-[12.5px] text-[var(--w-text-muted)] line-clamp-2 leading-relaxed">
              {caption}
            </p>
          ) : null}

          <div className="flex items-center gap-4 mt-2">
            <button
              type="button"
              onClick={toggleMute}
              title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
              aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
              className={cn(
                'w-[50px] h-[50px] rounded-full border flex items-center justify-center transition-colors cursor-pointer',
                isMuted
                  ? 'border-[var(--w-primary)] bg-[var(--w-primary-soft)] text-[var(--w-primary)]'
                  : 'border-[var(--w-border)] bg-[var(--w-surface)] text-[var(--w-text-main)] hover:bg-[var(--w-input-bg)]',
              )}
            >
              {isMuted ? (
                <MicOff className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Mic className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={handleEndVoice}
              title="End call"
              aria-label="End voice call"
              className="w-[50px] h-[50px] rounded-full border border-[#EF4444] bg-[#EF4444] hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Footer & Input — Exact sample.html layout with disabled Emoji & File Attach */}
      <footer className="shrink-0 border-t border-[var(--w-border)] bg-[var(--w-widget-bg)] px-3.5 pt-2.5 pb-2">
        <form
          onSubmit={handleSend}
          className="flex items-center gap-1.5 rounded-full bg-[var(--w-input-bg)] py-1.5 pl-3.5 pr-1.5"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Reply to ${brandName}...`}
            className="flex-1 min-w-0 border-0 bg-transparent text-[var(--w-text-main)] placeholder:text-[var(--w-text-muted)] text-[14px] outline-none"
          />

          <button
            type="button"
            disabled
            aria-disabled="true"
            title="Emoji picker coming soon"
            aria-label="Emoji picker (coming soon)"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--w-text-muted)] opacity-40 cursor-not-allowed shrink-0"
          >
            <Smile className="w-[17px] h-[17px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled
            aria-disabled="true"
            title="File attachments coming soon"
            aria-label="Attach file (coming soon)"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--w-text-muted)] opacity-40 cursor-not-allowed shrink-0"
          >
            <Paperclip className="w-[17px] h-[17px]" aria-hidden="true" />
          </button>

          <button
            type="submit"
            disabled={!draft.trim() || isChatPending}
            title="Send"
            aria-label="Send message"
            className="w-[34px] h-[34px] rounded-full bg-[var(--w-primary)] hover:bg-[var(--w-primary-hover)] disabled:opacity-45 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>

        <p className="text-center text-[11px] text-[var(--w-text-muted)] mt-2">
          Powered by <strong className="text-[var(--w-primary)] font-bold">velotexa</strong>
        </p>
      </footer>
    </div>
  );
}
