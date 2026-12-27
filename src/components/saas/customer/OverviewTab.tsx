'use client';

import { memo } from 'react';
import { Calendar, Headphones, MessageSquare, Mic } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { Card, SectionHeader, StatCard } from '@/components/ui/Card';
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

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Mic}
          label="Total Conversations"
          value={String(stats.totalConversations)}
          sub={`${voiceSessions} voice / hybrid · ${stats.chatConversations} chat`}
        />
        <StatCard
          icon={MessageSquare}
          label="Total Messages"
          value={stats.totalMessages.toLocaleString()}
          sub="Saved across voice & text"
        />
        <StatCard
          icon={Calendar}
          label="Meetings Booked"
          value={String(stats.totalMeetings)}
          sub={bookingEnabled ? 'White-label booking active' : 'Booking paused'}
        />
        <StatCard
          icon={Headphones}
          label="Active Voice"
          value={voiceName}
          sub="Gemini Live (~1s latency)"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2 space-y-4">
          <SectionHeader
            title="Top Visitor Interests"
            action={
              <button
                type="button"
                onClick={onOpenInbox}
                className="text-[13px] font-medium text-brand-accent hover:underline cursor-pointer"
              >
                Open Inbox →
              </button>
            }
          />

          {stats.topInterests.length === 0 ? (
            <div className="py-10 text-center rounded-xl border border-dashed border-[var(--glass-border)] text-[13px] text-[var(--text-muted)]">
              No visitor conversations yet. Share your hosted link or embed
              widget to see live visitor interests here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {stats.topInterests.map((row) => (
                <Card
                  key={row.topic}
                  variant="subtle"
                  padding="sm"
                  rounded="xl"
                  className="space-y-2"
                >
                  <div className="flex items-center justify-between text-[14px]">
                    <span className="font-medium truncate">{row.topic}</span>
                    <span className="text-[var(--text-secondary)] shrink-0">
                      {row.count} {row.count === 1 ? 'session' : 'sessions'}
                    </span>
                  </div>
                  <ProgressBar value={row.pct} size="md" />
                </Card>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-4">
          <SectionHeader title="Upcoming Calls" icon={Calendar} />
          {meetings.length === 0 ? (
            <div className="py-10 text-center rounded-xl border border-dashed border-[var(--glass-border)] text-[13px] text-[var(--text-muted)]">
              No meetings booked yet.
            </div>
          ) : (
            <div className="space-y-3">
              {meetings.slice(0, 3).map((m) => (
                <Card
                  key={m.id}
                  variant="subtle"
                  padding="none"
                  rounded="xl"
                  className="p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[14px] font-medium truncate">{m.topic}</p>
                    <Badge
                      tone={m.status === 'Confirmed' ? 'success' : 'warning'}
                    >
                      {m.status}
                    </Badge>
                  </div>
                  <p className="text-[12px] text-[var(--text-secondary)]">
                    {m.clientName} · {m.date} {m.time}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}

const OverviewTab = memo(OverviewTabComponent);
export default OverviewTab;
