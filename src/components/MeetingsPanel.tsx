'use client';

import { Calendar, CheckCircle2, Clock, Mail, Mic, MessageSquare, RefreshCw } from 'lucide-react';
import type { MeetingRecord } from '@/types/assistant';

interface MeetingsPanelProps {
  meetings: MeetingRecord[];
  loading: boolean;
  onRefresh: () => void;
  onUpdateStatus: (id: string, status: MeetingRecord['status']) => void;
}

export default function MeetingsPanel({
  meetings,
  loading,
  onRefresh,
  onUpdateStatus,
}: MeetingsPanelProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-sm overflow-hidden flex flex-col h-full">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Calendar className="h-4 w-4 text-indigo-400" />
          <h2 className="text-sm font-semibold text-slate-100">
            Scheduled Meetings
          </h2>
          <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-xs font-medium text-indigo-300">
            {meetings.length}
          </span>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          title="Refresh meetings"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="p-4 space-y-3 overflow-y-auto max-h-[600px]">
        {meetings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center">
            <p className="text-xs text-slate-400">No meetings booked yet.</p>
            <p className="mt-1 text-[11px] text-slate-500">
              Ask the voice or chat assistant to schedule a call—bookings appear
              here so your team can email the meeting link.
            </p>
          </div>
        ) : (
          meetings.map((meeting) => (
            <div
              key={meeting.id}
              className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-100">
                    {meeting.clientName}
                  </p>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    <Mail className="h-3 w-3" />
                    {meeting.clientEmail}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    meeting.status === 'LINK_SENT'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : meeting.status === 'CANCELLED'
                        ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                        : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {meeting.status === 'LINK_SENT'
                    ? 'Link Sent'
                    : meeting.status === 'CANCELLED'
                      ? 'Cancelled'
                      : 'Pending Link'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-indigo-400" />
                  {meeting.preferredDate} · {meeting.preferredTime}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  {meeting.source === 'voice' ? (
                    <Mic className="h-3 w-3 text-cyan-400" />
                  ) : (
                    <MessageSquare className="h-3 w-3 text-indigo-400" />
                  )}
                  via {meeting.source}
                </span>
              </div>

              <p className="text-xs text-slate-400 bg-slate-900/80 rounded-lg px-2.5 py-1.5">
                {meeting.projectTopic}
              </p>

              {meeting.status === 'PENDING_LINK' && (
                <div className="flex items-center gap-2 pt-1">
                  <a
                    href={`mailto:${meeting.clientEmail}?subject=${encodeURIComponent(
                      `Meeting Link: ${meeting.projectTopic}`,
                    )}&body=${encodeURIComponent(
                      `Hi ${meeting.clientName},\n\nThanks for scheduling a call with us for ${meeting.preferredDate} at ${meeting.preferredTime}.\n\nHere is your meeting link:\n[PASTE GOOGLE MEET / ZOOM LINK HERE]\n\nBest regards,\nYour IT Team`,
                    )}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Email Link
                  </a>
                  <button
                    onClick={() => onUpdateStatus(meeting.id, 'LINK_SENT')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white transition cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Sent
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
