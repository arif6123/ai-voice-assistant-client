'use client';

import { memo } from 'react';
import { Calendar, Clock, Video } from 'lucide-react';
import type { BookedMeeting } from '@/types/receptionist';

interface MeetingsListProps {
  meetings: BookedMeeting[];
}

function MeetingsListComponent({ meetings }: MeetingsListProps) {
  return (
    <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3">
      {meetings.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12">
          <div className="h-12 w-12 rounded-full bg-[var(--pill-bg)] border border-[var(--glass-border)] flex items-center justify-center mb-4">
            <Calendar className="h-5 w-5 text-[var(--text-secondary)]" />
          </div>
          <p className="text-base font-medium text-[var(--text-primary)]">
            No meetings scheduled
          </p>
          <p className="mt-1.5 text-[15px] text-[var(--text-secondary)]">
            Ask the receptionist to book a discovery call and it will appear
            here.
          </p>
        </div>
      ) : (
        meetings.map((meeting) => (
          <div
            key={meeting.id}
            className="rounded-[20px] bg-[var(--pill-bg)] border border-[var(--glass-border)] p-4 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-base font-medium text-[var(--text-primary)]">
                {meeting.title}
              </p>
              <span className="shrink-0 rounded-full bg-[#3DD6F5]/15 border border-[#3DD6F5]/30 px-2.5 py-0.5 text-[14px] text-[#0891B2] dark:text-[#3DD6F5]">
                {meeting.status}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[15px] text-[var(--text-secondary)]">
              <Clock className="h-4 w-4 text-[#7C5CFF]" />
              <span>
                {meeting.date} · {meeting.time}
                {meeting.timezone ? ` (${meeting.timezone})` : ''}
              </span>
            </div>
            {meeting.attendeeEmail && (
              <p className="text-[14px] text-[var(--text-muted)]">
                {meeting.meetingLink
                  ? `Google Calendar invite sent to ${meeting.attendeeEmail}`
                  : `Invite will be sent to ${meeting.attendeeEmail}`}
              </p>
            )}
            {meeting.meetingLink && (
              <a
                href={meeting.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 pt-1 text-[14px] font-medium text-[#7C5CFF] dark:text-[#3DD6F5] hover:underline"
              >
                <Video className="h-4 w-4" />
                <span>Join Google Meet</span>
              </a>
            )}
          </div>
        ))
      )}
    </div>
  );
}

const MeetingsList = memo(MeetingsListComponent);
export default MeetingsList;
