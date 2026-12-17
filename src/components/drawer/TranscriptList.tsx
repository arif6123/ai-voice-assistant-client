'use client';

import { memo, useEffect, useRef, useState } from 'react';
import { ArrowUp, MessageSquare } from 'lucide-react';
import type { TranscriptMessage } from '@/types/receptionist';

interface TranscriptListProps {
  messages: TranscriptMessage[];
  autoFocusInput?: boolean;
  onSendText?: (text: string) => void;
}

function TranscriptListComponent({
  messages,
  autoFocusInput = false,
  onSendText,
}: TranscriptListProps) {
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
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned || !onSendText) return;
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
            className="flex-1 min-h-[48px] rounded-full bg-[var(--pill-bg)] border border-[var(--glass-border)] px-5 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#7C5CFF]/70 transition-colors"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send message"
            className="h-12 w-12 shrink-0 rounded-full bg-gradient-to-r from-[#7C5CFF] to-[#3DD6F5] text-white flex items-center justify-center disabled:opacity-35 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DD6F5] cursor-pointer"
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
