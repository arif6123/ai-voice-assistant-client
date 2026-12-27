'use client';

import { memo } from 'react';
import { Calendar, Headphones, MessageSquare, Mic } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/Card';
import ProgressBar from '@/components/ui/ProgressBar';
import type { AssistantStats } from '@/lib/saas-api';
import type { DashboardMeeting, GeminiVoiceName } from '@/types/saas';

interface OverviewTabProps {
  voiceName: GeminiVoiceName;
  bookingEnabled: boolean;
  stats: AssistantStats;
  meetings: DashboardMeeting[];
  onOpenInbox: () => void;
}

function OverviewTabComponent({
  voiceName,
  bookingEnabled,
  stats,
  meetings,
  onOpenInbox,
}: OverviewTabProps) {
  const voiceSessions = stats.voiceConversations + stats.hybridConversations;
  const msgPct = Math.min(100, Math.round((stats.totalMessages / 5000) * 100));

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Mic}
          label="Total Conversations"
          value={String(stats.totalConversations)}
          pill={`${voiceSessions} voice`}
          sub={`${voiceSessions} voice / hybrid · ${stats.chatConversations} chat`}
        />
        <StatCard
          icon={MessageSquare}
          label="Total Messages"
          value={stats.totalMessages.toLocaleString()}
          pill={`${msgPct}%`}
          sub="Saved across voice & text"
        />
        <StatCard
          icon={Calendar}
          label="Meetings Booked"
          value={String(stats.totalMeetings)}
          pill={bookingEnabled ? 'Active' : 'Paused'}
          pillTone={bookingEnabled ? 'success' : 'neutral'}
          sub={bookingEnabled ? 'White-label booking active' : 'Booking paused'}
        />
        <StatCard
          icon={Headphones}
          label="Active Voice"
          value={voiceName}
          pill="~1s live"
          pillTone="brand"
          sub="Gemini Live neural voice"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <section className="xl:col-span-2 rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--glass-border)] flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
              Top Visitor Interests
            </h2>
            <button
              type="button"
              onClick={onOpenInbox}
              className="text-[13px] font-medium text-brand-accent hover:underline cursor-pointer whitespace-nowrap"
            >
              Open Inbox →
            </button>
          </div>

          {stats.topInterests.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-[var(--text-muted)]">
              No visitor conversations yet. Share your hosted link or embed
              widget to see live visitor interests here.
            </div>
          ) : (
            <div className="divide-y divide-[var(--dash-divider)]">
              {stats.topInterests.map((row) => (
                <div
                  key={row.topic}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 hover:bg-[var(--glass-bg-hover)] transition-colors"
                >
                  <div className="sm:w-44 shrink-0">
                    <p className="text-[14px] font-medium text-[var(--text-primary)] truncate">
                      {row.topic}
                    </p>
                  </div>

                  <div className="flex-1 min-w-0">
                    <ProgressBar value={row.pct} size="md" />
                  </div>

                  <div className="sm:w-32 shrink-0 flex items-center sm:justify-end gap-3 text-[13px] tabular-nums">
                    <span className="text-[var(--text-secondary)]">
                      {row.count} {row.count === 1 ? 'session' : 'sessions'}
                    </span>
                    <span className="w-9 text-right text-[var(--text-muted)]">
                      {row.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--glass-border)] flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
              Upcoming Calls
            </h2>
            <Calendar
              className="h-4 w-4 text-[var(--text-muted)] shrink-0"
              aria-hidden="true"
            />
          </div>

          {meetings.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-[var(--text-muted)]">
              No meetings booked yet.
            </div>
          ) : (
            <div className="divide-y divide-[var(--dash-divider)]">
              {meetings.slice(0, 3).map((m) => (
                <div
                  key={m.id}
                  className="px-5 py-4 space-y-1.5 hover:bg-[var(--glass-bg-hover)] transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[14px] font-medium text-[var(--text-primary)] leading-snug">
                      {m.topic}
                    </p>
                    <Badge
                      variant="soft"
                      tone={m.status === 'Confirmed' ? 'success' : 'warning'}
                    >
                      {m.status}
                    </Badge>
                  </div>
                  <p className="text-[12.5px] text-[var(--text-secondary)] tabular-nums">
                    {m.clientName} · {m.date} · {m.time}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

const OverviewTab = memo(OverviewTabComponent);
export default OverviewTab;
