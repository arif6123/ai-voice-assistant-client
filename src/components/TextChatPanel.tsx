'use client';

import { useEffect, useRef, useState } from 'react';
import { CalendarCheck, Loader2, Send, Sparkles } from 'lucide-react';
import type { ChatMessage, MeetingRecord } from '@/types/assistant';

interface TextChatPanelProps {
  onMeetingBooked: (meeting: MeetingRecord) => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

const QUICK_PROMPTS = [
  'What IT services do you offer?',
  'What is your tech stack & typical timeline?',
  'I want to schedule a discovery meeting',
];

export default function TextChatPanel({ onMeetingBooked }: TextChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Hi! I'm the AI assistant for our IT agency. Ask me anything about our software development, AI solutions, pricing ranges, or let me know if you'd like to schedule a meeting with our team.",
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend?: string) => {
    const content = (textToSend ?? input).trim();
    if (!content || loading) return;

    const now = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: `${Date.now()}-user`,
      role: 'user',
      text: content,
      timestamp: now,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const history = nextMessages
        .filter((m) => m.id !== 'welcome')
        .slice(0, -1)
        .map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          text: m.text,
        }));

      const res = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content, history }),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as {
          message?: string;
        };
        throw new Error(errData.message || `Server error (${res.status})`);
      }

      const data = (await res.json()) as {
        reply: string;
        meeting?: MeetingRecord;
      };

      const aiMsg: ChatMessage = {
        id: `${Date.now()}-ai`,
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        meeting: data.meeting,
      };

      setMessages((prev) => [...prev, aiMsg]);
      if (data.meeting) {
        onMeetingBooked(data.meeting);
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not reach the NestJS backend.';
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-err`,
          role: 'assistant',
          text: `Sorry, something went wrong: ${msg}`,
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[560px]">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800/90 text-slate-100 border border-slate-700/60'
              }`}
            >
              {msg.text}
            </div>

            {msg.meeting && (
              <div className="mt-2 max-w-[85%] rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-3 text-xs text-emerald-200 flex items-start gap-2.5">
                <CalendarCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-emerald-300">
                    Meeting Booked ({msg.meeting.preferredDate} ·{' '}
                    {msg.meeting.preferredTime})
                  </p>
                  <p className="text-emerald-100/80">
                    {msg.meeting.clientName} ({msg.meeting.clientEmail}) —{' '}
                    {msg.meeting.projectTopic}
                  </p>
                </div>
              </div>
            )}

            <span className="mt-1 text-[10px] text-slate-500 px-1">
              {msg.role === 'user' ? 'You' : 'AI Assistant'} · {msg.timestamp}
            </span>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
            <span>Thinking...</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-5 pb-2 flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            onClick={() => void sendMessage(prompt)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/80 hover:bg-slate-800 px-3 py-1 text-xs text-slate-300 transition cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="h-3 w-3 text-indigo-400" />
            {prompt}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage();
        }}
        className="border-t border-slate-800 p-4 flex items-center gap-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about our services or book a meeting..."
          className="flex-1 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-4 py-2.5 text-sm font-medium text-white transition cursor-pointer"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
