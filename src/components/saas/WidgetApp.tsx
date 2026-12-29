'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Calendar,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  RotateCcw,
  X,
} from 'lucide-react';
import CallTimer from '@/components/CallTimer';
import Orb from '@/components/Orb';
import InlineBookingCard from '@/components/drawer/InlineBookingCard';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { useVoiceSession } from '@/hooks/useVoiceSession';
import { cn } from '@/lib/cn';
import type { OrbState } from '@/types/receptionist';

interface WidgetAppProps {
  assistantKey?: string;
  brandName?: string;
}

type WidgetMode = 'voice' | 'chat';

const QUICK_PROMPTS = [
  'What services do you offer?',
  'Book a discovery call',
] as const;

const STATUS_LABEL: Record<OrbState, string> = {
  idle: 'Ready',
  connecting: 'Connecting…',
  listening: 'Listening',
  thinking: 'Thinking…',
  speaking: 'Speaking',
};

export default function WidgetApp({
  assistantKey,
  brandName = 'AI Receptionist',
}: WidgetAppProps) {
  const {
    orbState,
    isMuted,
    isChatPending,
    micVolumeMotion,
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
    resetSession,
  } = useVoiceSession(assistantKey);

  const [mode, setMode] = useState<WidgetMode>('voice');
  const [draft, setDraft] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const isCallActive = orbState !== 'idle';
  // If booking form opens during a voice call, switch seamlessly to in-frame Chat view
  const activeMode: WidgetMode = bookingFormOpen ? 'chat' : mode;

  useEffect(() => {
    if (activeMode === 'chat' || bookingFormOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeMode, messages.length, isChatPending, bookingFormOpen]);

  const handleCloseParent = () => {
    if (typeof window !== 'undefined' && window.parent !== window) {
      window.parent.postMessage({ type: 'velotexa:close' }, '*');
    }
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned || isChatPending) return;
    setDraft('');
    setMode('chat');
    sendText(cleaned);
  };

  const handleQuickPrompt = (prompt: string) => {
    setMode('chat');
    sendText(prompt);
  };

  const handleSwitchToVoice = () => {
    setMode('voice');
    if (!isCallActive) {
      startCall();
    }
  };

  return (
    <div className="h-dvh w-full overflow-hidden flex flex-col bg-[var(--surface-bg)] text-[var(--text-primary)] select-none">
      {/* Compact Widget Header (Zero Overflow) */}
      <header className="h-14 shrink-0 px-3.5 border-b border-[var(--glass-border)] bg-[var(--surface-elevated)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="h-7 w-7 rounded-full bg-brand text-white flex items-center justify-center shrink-0">
            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[13.5px] font-semibold leading-tight truncate">
              {brandName}
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] leading-tight mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="truncate">AI Receptionist</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Voice | Chat Segmented Toggle */}
          <div
            role="tablist"
            aria-label="Interaction mode"
            className="flex items-center rounded-lg bg-[var(--pill-bg)] border border-[var(--glass-border)] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'voice'}
              onClick={() => {
                if (bookingFormOpen) dismissBookingForm();
                setMode('voice');
              }}
              className={cn(
                'px-2 py-1 rounded-md text-[11.5px] font-medium transition-colors cursor-pointer flex items-center gap-1',
                activeMode === 'voice'
                  ? 'bg-brand text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              )}
            >
              <Mic className="h-3 w-3" />
              <span>Voice</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'chat'}
              onClick={() => setMode('chat')}
              className={cn(
                'px-2 py-1 rounded-md text-[11.5px] font-medium transition-colors cursor-pointer flex items-center gap-1',
                activeMode === 'chat'
                  ? 'bg-brand text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              )}
            >
              <MessageSquare className="h-3 w-3" />
              <span>Chat</span>
              {messages.length > 0 && activeMode !== 'chat' && (
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              )}
            </button>
          </div>

          <ThemeToggle className="h-8 w-8 rounded-lg" />

          {messages.length > 0 && (
            <button
              type="button"
              onClick={resetSession}
              aria-label="Start new conversation"
              title="Reset conversation"
              className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-bg)] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleCloseParent}
            aria-label="Close widget"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-bg)] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* BODY: VOICE VIEW */}
      {activeMode === 'voice' && (
        <main className="flex-1 min-h-0 flex flex-col items-center justify-between px-4 py-5 overflow-hidden">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--pill-bg)] border border-[var(--glass-border)] px-3 py-1 text-[11.5px] font-medium text-[var(--text-secondary)]">
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  orbState === 'speaking'
                    ? 'bg-amber-400'
                    : orbState === 'listening'
                      ? 'bg-emerald-500'
                      : orbState === 'connecting' || orbState === 'thinking'
                        ? 'bg-brand animate-pulse'
                        : 'bg-[var(--text-muted)]',
                )}
              />
              <span>{STATUS_LABEL[orbState]}</span>
            </span>
            {isCallActive && <CallTimer active={isCallActive} />}
          </div>

          <div className="flex flex-col items-center gap-4 w-full">
            <Orb
              size="compact"
              state={orbState}
              volumeMotionValue={micVolumeMotion}
              onClick={isCallActive ? toggleMute : startCall}
            />

            <div className="w-full min-h-[44px] flex items-center justify-center px-2 text-center">
              {errorMessage ? (
                <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2 text-[12.5px] text-red-600 dark:text-red-300 space-y-1.5">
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
                <p className="text-[13px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                  {caption}
                </p>
              ) : (
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                  Ask about services, pricing, or book a meeting.
                </p>
              )}
            </div>
          </div>

          <div className="w-full space-y-3">
            {isCallActive ? (
              <div className="flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleMute}
                  className={cn(
                    'h-11 px-4 rounded-xl border text-[13px] font-medium flex items-center gap-2 transition-colors cursor-pointer',
                    isMuted
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300'
                      : 'bg-[var(--pill-bg)] border-[var(--glass-border)] text-[var(--text-primary)] hover:bg-[var(--pill-active-bg)]',
                  )}
                >
                  {isMuted ? (
                    <>
                      <MicOff className="h-4 w-4" />
                      <span>Unmute</span>
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4" />
                      <span>Mute</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={endCall}
                  className="h-11 px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[13px] font-medium flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <PhoneOff className="h-4 w-4" />
                  <span>End Call</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={startCall}
                className="w-full h-11 rounded-xl bg-brand hover:bg-brand-hover text-white text-[13.5px] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-[var(--brand-shadow)]"
              >
                <Mic className="h-4 w-4" />
                <span>Start Voice Call</span>
              </button>
            )}

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleQuickPrompt(prompt)}
                  className="rounded-lg bg-[var(--pill-bg)] hover:bg-[var(--pill-active-bg)] border border-[var(--glass-border)] px-2.5 py-1.5 text-[11.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* BODY: CHAT & INLINE BOOKING VIEW */}
      {activeMode === 'chat' && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3.5 space-y-3 select-text">
            {messages.length === 0 && !bookingFormOpen ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 gap-3">
                <div className="h-11 w-11 rounded-xl bg-brand-soft border border-brand-border flex items-center justify-center text-brand">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                    Chat with {brandName}
                  </p>
                  <p className="text-[12.5px] text-[var(--text-secondary)]">
                    Type your question or switch to live voice anytime.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleQuickPrompt(prompt)}
                      className="rounded-lg bg-[var(--pill-bg)] hover:bg-[var(--pill-active-bg)] border border-[var(--glass-border)] px-3 py-1.5 text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex flex-col',
                      msg.role === 'user' ? 'items-end' : 'items-start',
                    )}
                  >
                    <div
                      className={cn(
                        'max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed border',
                        msg.role === 'user'
                          ? 'bg-brand text-white border-brand'
                          : 'bg-[var(--surface-elevated)] text-[var(--text-primary)] border-[var(--glass-border)]',
                      )}
                    >
                      {msg.text}
                    </div>
                    <span className="mt-1 px-1 text-[10.5px] text-[var(--text-muted)]">
                      {msg.timestamp}
                    </span>
                  </div>
                ))}

                {isChatPending && (
                  <div className="flex items-start">
                    <div className="rounded-2xl px-3.5 py-2.5 text-[12.5px] bg-[var(--surface-elevated)] border border-[var(--glass-border)] text-[var(--text-muted)]">
                      Typing…
                    </div>
                  </div>
                )}

                {meetings.length > 0 && (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[12px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{meetings[0].title}</span>
                      </span>
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                    </div>
                    <p className="text-[11.5px] text-[var(--text-secondary)]">
                      {meetings[0].date} · {meetings[0].time}
                    </p>
                    {meetings[0].meetingLink && (
                      <a
                        href={meetings[0].meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11.5px] font-medium text-brand-accent hover:underline pt-0.5"
                      >
                        <span>Join Meeting Link</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )}

                {bookingFormOpen && (
                  <InlineBookingCard
                    assistantKey={assistantKey}
                    conversationId={conversationId}
                    prefill={bookingPrefill}
                    onBooked={completeInlineBooking}
                    onDismiss={dismissBookingForm}
                  />
                )}

                {errorMessage && (
                  <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2 text-[12px] text-red-600 dark:text-red-300">
                    {errorMessage}
                  </div>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleChatSubmit}
            className="shrink-0 p-3 border-t border-[var(--glass-border)] bg-[var(--surface-elevated)] flex items-center gap-2"
          >
            <button
              type="button"
              onClick={handleSwitchToVoice}
              aria-label="Switch to live voice call"
              title="Talk instead"
              className="h-10 w-10 rounded-xl bg-[var(--pill-bg)] hover:bg-[var(--pill-active-bg)] border border-[var(--glass-border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-brand transition-colors cursor-pointer shrink-0"
            >
              <Mic className="h-4 w-4" />
            </button>
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message…"
              className="flex-1 min-w-0 h-10 rounded-xl bg-[var(--pill-bg)] border border-[var(--glass-border)] px-3 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-brand/70"
            />
            <button
              type="submit"
              disabled={!draft.trim() || isChatPending}
              aria-label="Send message"
              className="h-10 w-10 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-40 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
