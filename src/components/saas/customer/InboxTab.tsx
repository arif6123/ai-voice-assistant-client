'use client';

import { memo, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronsUpDown,
  ChevronUp,
  Globe,
  MessageSquare,
  Mic,
  Video,
} from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/Card';
import { SearchInput } from '@/components/ui/Input';
import { cn } from '@/lib/cn';
import type { DashboardConversation, DashboardMeeting } from '@/types/saas';

type InboxView = 'conversations' | 'meetings';
type ConvSortKey =
  | 'channel'
  | 'visitor'
  | 'topic'
  | 'summary'
  | 'messages'
  | 'createdAt';
type MeetingSortKey = 'topic' | 'client' | 'status' | 'date';
type SortDir = 'asc' | 'desc';

interface InboxTabProps {
  conversations: DashboardConversation[];
  meetings: DashboardMeeting[];
}

function channelLabel(channel: DashboardConversation['channel']): string {
  if (channel === 'HYBRID') return 'Hybrid';
  if (channel === 'VOICE') return 'Voice';
  return 'Chat';
}

function ChannelIcon({
  channel,
}: {
  channel: DashboardConversation['channel'];
}) {
  if (channel === 'VOICE') {
    return <Mic className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />;
  }
  if (channel === 'HYBRID') {
    return <Globe className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />;
  }
  return (
    <MessageSquare
      className="h-3.5 w-3.5 text-[var(--text-muted)]"
      aria-hidden="true"
    />
  );
}

function SortIcon({
  active,
  dir,
}: {
  active: boolean;
  dir: SortDir;
}) {
  if (!active) {
    return (
      <ChevronsUpDown
        className="h-3.5 w-3.5 text-[var(--text-muted)]/70"
        aria-hidden="true"
      />
    );
  }
  return dir === 'asc' ? (
    <ChevronUp className="h-3.5 w-3.5 text-[var(--text-primary)]" aria-hidden="true" />
  ) : (
    <ChevronDown className="h-3.5 w-3.5 text-[var(--text-primary)]" aria-hidden="true" />
  );
}

function InboxTabComponent({ conversations, meetings }: InboxTabProps) {
  const [view, setView] = useState<InboxView>('conversations');
  const [query, setQuery] = useState('');
  const [convSort, setConvSort] = useState<{ key: ConvSortKey; dir: SortDir }>({
    key: 'createdAt',
    dir: 'asc',
  });
  const [mtgSort, setMtgSort] = useState<{ key: MeetingSortKey; dir: SortDir }>({
    key: 'date',
    dir: 'asc',
  });

  const stats = useMemo(() => {
    const voiceHybridCount = conversations.filter(
      (c) => c.channel === 'VOICE' || c.channel === 'HYBRID',
    ).length;
    const voicePct =
      conversations.length > 0
        ? Math.round((voiceHybridCount / conversations.length) * 100)
        : 0;
    const confirmedCount = meetings.filter(
      (m) => m.status === 'Confirmed',
    ).length;
    return { voiceHybridCount, voicePct, confirmedCount };
  }, [conversations, meetings]);

  const toggleConvSort = (key: ConvSortKey) => {
    setConvSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' },
    );
  };

  const toggleMtgSort = (key: MeetingSortKey) => {
    setMtgSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' },
    );
  };

  const filteredConversations = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? conversations.filter((c) => {
          return (
            (c.visitorName ?? 'anonymous visitor').toLowerCase().includes(q) ||
            (c.visitorEmail ?? '').toLowerCase().includes(q) ||
            c.interestedTopic.toLowerCase().includes(q) ||
            c.summary.toLowerCase().includes(q) ||
            c.channel.toLowerCase().includes(q)
          );
        })
      : [...conversations];

    const factor = convSort.dir === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      switch (convSort.key) {
        case 'channel':
          return a.channel.localeCompare(b.channel) * factor;
        case 'visitor':
          return (
            (a.visitorName ?? 'Anonymous Visitor').localeCompare(
              b.visitorName ?? 'Anonymous Visitor',
            ) * factor
          );
        case 'topic':
          return a.interestedTopic.localeCompare(b.interestedTopic) * factor;
        case 'summary':
          return a.summary.localeCompare(b.summary) * factor;
        case 'messages':
          return (a.messageCount - b.messageCount) * factor;
        case 'createdAt':
          return a.createdAt.localeCompare(b.createdAt) * factor;
      }
    });
  }, [conversations, query, convSort]);

  const filteredMeetings = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? meetings.filter((m) => {
          return (
            m.topic.toLowerCase().includes(q) ||
            m.clientName.toLowerCase().includes(q) ||
            m.clientEmail.toLowerCase().includes(q) ||
            m.status.toLowerCase().includes(q) ||
            m.date.toLowerCase().includes(q)
          );
        })
      : [...meetings];

    const factor = mtgSort.dir === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      switch (mtgSort.key) {
        case 'topic':
          return a.topic.localeCompare(b.topic) * factor;
        case 'client':
          return a.clientName.localeCompare(b.clientName) * factor;
        case 'status':
          return a.status.localeCompare(b.status) * factor;
        case 'date':
          return a.date.localeCompare(b.date) * factor;
      }
    });
  }, [meetings, query, mtgSort]);

  return (
    <div className="space-y-6">
      {/* Real Derived KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={MessageSquare}
          label="Total Sessions"
          value={String(conversations.length)}
          sub="Recorded visitor conversations"
        />
        <StatCard
          icon={Mic}
          label="Voice & Hybrid"
          value={String(stats.voiceHybridCount)}
          pill={`${stats.voicePct}%`}
          sub="Calls using live voice audio"
        />
        <StatCard
          icon={Calendar}
          label="Booked Calls"
          value={String(meetings.length)}
          sub="Discovery calls scheduled"
        />
        <StatCard
          icon={CheckCircle2}
          label="Confirmed Calls"
          value={String(stats.confirmedCount)}
          pill="Ready"
          pillTone="success"
          sub="Meetings with confirmed slots"
        />
      </div>

      {/* Vocalyn Rounded Table Card */}
      <section className="rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SearchInput
            inputSize="sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              view === 'conversations'
                ? 'Search conversations...'
                : 'Search meetings...'
            }
            containerClassName="w-full sm:w-72"
          />

          <div
            role="tablist"
            aria-label="Inbox view"
            className="inline-flex items-center rounded-xl bg-[var(--pill-bg)] p-1 border border-[var(--glass-border)] self-start sm:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === 'conversations'}
              onClick={() => {
                setView('conversations');
                setQuery('');
              }}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap',
                view === 'conversations'
                  ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(17,17,19,0.06)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              )}
            >
              <span>Conversations</span>
              <span className="rounded-md bg-[var(--pill-bg)] px-1.5 py-0.5 text-[11px] tabular-nums text-[var(--text-muted)]">
                {conversations.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={view === 'meetings'}
              onClick={() => {
                setView('meetings');
                setQuery('');
              }}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap',
                view === 'meetings'
                  ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(17,17,19,0.06)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              )}
            >
              <span>Meetings</span>
              <span className="rounded-md bg-[var(--pill-bg)] px-1.5 py-0.5 text-[11px] tabular-nums text-[var(--text-muted)]">
                {meetings.length}
              </span>
            </button>
          </div>
        </div>

        {/* Table Content */}
        {view === 'conversations' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-[var(--dash-table-head)] border-y border-[var(--glass-border)] text-[12px] font-medium text-[var(--text-muted)]">
                  <th className="py-3 pl-5 pr-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleConvSort('channel')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <span>Channel</span>
                      <SortIcon
                        active={convSort.key === 'channel'}
                        dir={convSort.dir}
                      />
                    </button>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleConvSort('visitor')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <span>Visitor</span>
                      <SortIcon
                        active={convSort.key === 'visitor'}
                        dir={convSort.dir}
                      />
                    </button>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleConvSort('topic')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <span>Topic</span>
                      <SortIcon
                        active={convSort.key === 'topic'}
                        dir={convSort.dir}
                      />
                    </button>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleConvSort('summary')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <span>Summary</span>
                      <SortIcon
                        active={convSort.key === 'summary'}
                        dir={convSort.dir}
                      />
                    </button>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleConvSort('messages')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <span>Messages</span>
                      <SortIcon
                        active={convSort.key === 'messages'}
                        dir={convSort.dir}
                      />
                    </button>
                  </th>
                  <th className="py-3 pl-3 pr-5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleConvSort('createdAt')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <span>Time &amp; Date</span>
                      <SortIcon
                        active={convSort.key === 'createdAt'}
                        dir={convSort.dir}
                      />
                    </button>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--dash-divider)] text-[13.5px]">
                {filteredConversations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 px-5 text-center text-[13px] text-[var(--text-muted)]"
                    >
                      No conversations match &ldquo;{query}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  filteredConversations.map((conv) => (
                    <tr
                      key={conv.id}
                      className="hover:bg-[var(--glass-bg-hover)] transition-colors"
                    >
                      <td className="py-4 pl-5 pr-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2 font-medium text-[var(--text-primary)]">
                          <ChannelIcon channel={conv.channel} />
                          <span>{channelLabel(conv.channel)}</span>
                        </span>
                      </td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <p className="font-medium text-[var(--text-primary)]">
                          {conv.visitorName || 'Anonymous Visitor'}
                        </p>
                        {conv.visitorEmail && (
                          <p className="text-[12px] text-[var(--text-muted)]">
                            {conv.visitorEmail}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <Badge variant="soft" tone="brand">
                          {conv.interestedTopic}
                        </Badge>
                      </td>
                      <td className="py-4 px-3 max-w-[360px]">
                        <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                          {conv.summary}
                        </p>
                      </td>
                      <td className="py-4 px-3 tabular-nums text-[var(--text-primary)] font-medium whitespace-nowrap">
                        {conv.messageCount}
                      </td>
                      <td className="py-4 pl-3 pr-5 tabular-nums text-[12.5px] text-[var(--text-secondary)] whitespace-nowrap">
                        {conv.createdAt}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="bg-[var(--dash-table-head)] border-y border-[var(--glass-border)] text-[12px] font-medium text-[var(--text-muted)]">
                  <th className="py-3 pl-5 pr-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleMtgSort('topic')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <span>Meeting Topic</span>
                      <SortIcon
                        active={mtgSort.key === 'topic'}
                        dir={mtgSort.dir}
                      />
                    </button>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleMtgSort('client')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <span>Client</span>
                      <SortIcon
                        active={mtgSort.key === 'client'}
                        dir={mtgSort.dir}
                      />
                    </button>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleMtgSort('status')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <span>Status</span>
                      <SortIcon
                        active={mtgSort.key === 'status'}
                        dir={mtgSort.dir}
                      />
                    </button>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleMtgSort('date')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <span>Schedule</span>
                      <SortIcon
                        active={mtgSort.key === 'date'}
                        dir={mtgSort.dir}
                      />
                    </button>
                  </th>
                  <th className="py-3 pl-3 pr-5 whitespace-nowrap text-right">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--dash-divider)] text-[13.5px]">
                {filteredMeetings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 px-5 text-center text-[13px] text-[var(--text-muted)]"
                    >
                      No meetings match &ldquo;{query}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  filteredMeetings.map((m) => (
                    <tr
                      key={m.id}
                      className="hover:bg-[var(--glass-bg-hover)] transition-colors"
                    >
                      <td className="py-4 pl-5 pr-3 font-medium text-[var(--text-primary)] whitespace-nowrap">
                        {m.topic}
                      </td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <p className="font-medium text-[var(--text-primary)]">
                          {m.clientName}
                        </p>
                        <p className="text-[12px] text-[var(--text-muted)]">
                          {m.clientEmail}
                        </p>
                      </td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <Badge
                          variant="soft"
                          tone={m.status === 'Confirmed' ? 'success' : 'warning'}
                        >
                          {m.status}
                        </Badge>
                      </td>
                      <td className="py-4 px-3 tabular-nums whitespace-nowrap">
                        <p className="text-[var(--text-primary)]">{m.time}</p>
                        <p className="text-[12px] text-[var(--text-muted)]">
                          {m.date} · {m.timezone}
                        </p>
                      </td>
                      <td className="py-4 pl-3 pr-5 text-right whitespace-nowrap">
                        {m.meetingLink ? (
                          <a
                            href={m.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--glass-border)] bg-[var(--surface-elevated)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--text-primary)] hover:border-brand/50 hover:text-brand-accent transition-colors"
                          >
                            <Video className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Join Google Meet</span>
                          </a>
                        ) : (
                          <span className="text-[12.5px] text-[var(--text-muted)]">
                            Pending link
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

const InboxTab = memo(InboxTabComponent);
export default InboxTab;
