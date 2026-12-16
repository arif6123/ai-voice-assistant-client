'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, Calendar, Clock, MessageSquare, X } from 'lucide-react';
import type { BookedMeeting, TranscriptMessage } from '@/types/receptionist';

export interface TranscriptDrawerProps {
  open: boolean;
  initialTab?: 'transcript' | 'meetings';
  focusInputOnOpen?: boolean;
  messages: TranscriptMessage[];
  meetings: BookedMeeting[];
  onClose: () => void;
  onSendText?: (text: string) => void;
}

const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function TranscriptDrawer({
  open,
  initialTab = 'transcript',
  focusInputOnOpen = false,
  messages,
  meetings,
  onClose,
  onSendText,
}: TranscriptDrawerProps) {
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<'transcript' | 'meetings'>(
    initialTab,
  );
  const [draft, setDraft] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (open && focusInputOnOpen && activeTab === 'transcript') {
      const id = setTimeout(() => inputRef.current?.focus(), 220);
      return () => clearTimeout(id);
    }
  }, [open, focusInputOnOpen, activeTab]);

  useEffect(() => {
    if (open && activeTab === 'transcript') {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, activeTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned || !onSendText) return;
    onSendText(cleaned);
    setDraft('');
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Conversation transcript and meetings"
        >
          {/* Dimmed backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_LUXURY }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />

          {/* Drawer (right panel on desktop, bottom sheet on mobile) */}
          <motion.aside
            initial={
              prefersReduced
                ? { opacity: 0 }
                : isMobile
                  ? { y: '100%' }
                  : { x: '100%' }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : isMobile
                  ? { y: 0 }
                  : { x: 0 }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : isMobile
                  ? { y: '100%' }
                  : { x: '100%' }
            }
            transition={{ duration: 0.4, ease: EASE_LUXURY }}
            className="glass-surface absolute inset-x-0 bottom-0 h-[80dvh] rounded-t-[24px] sm:inset-x-auto sm:top-4 sm:right-4 sm:bottom-4 sm:h-auto sm:w-[416px] sm:rounded-[24px] flex flex-col overflow-hidden bg-[#0D0D16]/85"
          >
            {/* Mobile grab handle */}
            <div className="sm:hidden flex justify-center pt-3 pb-1">
              <span className="h-1 w-10 rounded-full bg-white/20" />
            </div>

            {/* Drawer Header + Tabs */}
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/[0.08]">
              <div
                role="tablist"
                aria-label="Drawer sections"
                className="flex items-center gap-1 rounded-full bg-white/[0.05] p-1 border border-white/[0.08]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'transcript'}
                  onClick={() => setActiveTab('transcript')}
                  className={`min-h-[40px] px-4 rounded-full text-[14px] font-medium transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] cursor-pointer ${
                    activeTab === 'transcript'
                      ? 'bg-white/[0.12] text-white'
                      : 'text-white/60 hover:text-white/85'
                  }`}
                >
                  Transcript
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'meetings'}
                  onClick={() => setActiveTab('meetings')}
                  className={`min-h-[40px] px-4 rounded-full text-[14px] font-medium transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] cursor-pointer flex items-center gap-2 ${
                    activeTab === 'meetings'
                      ? 'bg-white/[0.12] text-white'
                      : 'text-white/60 hover:text-white/85'
                  }`}
                >
                  <span>Meetings</span>
                  {meetings.length > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#7C5CFF]/30 px-1.5 text-[14px] text-white/90">
                      {meetings.length}
                    </span>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="h-12 w-12 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/[0.08] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DD6F5] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            {activeTab === 'transcript' ? (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12">
                      <div className="h-12 w-12 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center mb-4">
                        <MessageSquare className="h-5 w-5 text-white/50" />
                      </div>
                      <p className="text-base font-medium text-white/85">
                        No messages yet
                      </p>
                      <p className="mt-1.5 text-[15px] text-white/55">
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
                          className={`max-w-[84%] rounded-[20px] px-4 py-3 text-[15px] leading-relaxed ${
                            msg.role === 'user'
                              ? 'bg-gradient-to-br from-[#7C5CFF]/30 to-[#3DD6F5]/18 text-white/[0.95] border border-white/[0.12]'
                              : 'bg-white/[0.06] text-white/[0.88] border border-white/[0.08]'
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="mt-1.5 px-1 text-[14px] text-white/40">
                          {msg.timestamp}
                        </span>
                      </div>
                    ))
                  )}
                  <div ref={listEndRef} />
                </div>

                {/* Quick text input for "Type instead" */}
                {onSendText && (
                  <form
                    onSubmit={handleSubmit}
                    className="p-4 border-t border-white/[0.08] flex items-center gap-2"
                  >
                    <input
                      ref={inputRef}
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 min-h-[48px] rounded-full bg-white/[0.05] border border-white/[0.1] px-5 text-[15px] text-white placeholder:text-white/40 focus:outline-none focus:border-[#7C5CFF]/70 transition-colors"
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
            ) : (
              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3">
                {meetings.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12">
                    <div className="h-12 w-12 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center mb-4">
                      <Calendar className="h-5 w-5 text-white/50" />
                    </div>
                    <p className="text-base font-medium text-white/85">
                      No meetings scheduled
                    </p>
                    <p className="mt-1.5 text-[15px] text-white/55">
                      Ask the receptionist to book a discovery call and it will
                      appear here.
                    </p>
                  </div>
                ) : (
                  meetings.map((meeting) => (
                    <div
                      key={meeting.id}
                      className="rounded-[20px] bg-white/[0.05] border border-white/[0.08] p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-base font-medium text-white/[0.92]">
                          {meeting.title}
                        </p>
                        <span className="shrink-0 rounded-full bg-[#3DD6F5]/15 border border-[#3DD6F5]/30 px-2.5 py-0.5 text-[14px] text-[#3DD6F5]">
                          {meeting.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[15px] text-white/60">
                        <Clock className="h-4 w-4 text-[#7C5CFF]" />
                        <span>
                          {meeting.date} · {meeting.time}
                          {meeting.timezone ? ` (${meeting.timezone})` : ''}
                        </span>
                      </div>
                      {meeting.attendeeEmail && (
                        <p className="text-[14px] text-white/50">
                          Invite will be sent to {meeting.attendeeEmail}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
