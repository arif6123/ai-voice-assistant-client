import type { BookedMeeting } from '@/types/receptionist';

export function downloadMeetingIcs(meeting: BookedMeeting): void {
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Velotexa AI Voice Receptionist//EN',
    'BEGIN:VEVENT',
    `SUMMARY:${meeting.title}`,
    `DESCRIPTION:Booked via Velotexa AI Voice Receptionist (${meeting.date} at ${meeting.time}).`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'velotexa-discovery-meeting.ics';
  link.click();
  URL.revokeObjectURL(url);
}
