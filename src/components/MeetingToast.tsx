'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CalendarPlus, Check, X } from 'lucide-react';
import type { BookedMeeting } from '@/types/receptionist';

export interface MeetingToastProps {
  meeting: BookedMeeting | null;
  onDismiss: () => void;
  onAddToCalendar?: (meeting: BookedMeeting) => void;
}

const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1];

function downloadIcsFile(meeting: BookedMeeting) {
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AI Voice Receptionist//EN',
    'BEGIN:VEVENT',
    `SUMMARY:${meeting.title}`,
    `DESCRIPTION:Booked via AI Voice Receptionist (${meeting.date} at ${meeting.time}).`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'discovery-meeting.ics';
  link.click();
  URL.revokeObjectURL(url);
}

export default function MeetingToast({
  meeting,
  onDismiss,
  onAddToCalendar,
}: MeetingToastProps) {
  const prefersReduced = useReducedMotion();

  const handleAddCalendar = () => {
    if (!meeting) return;
    if (onAddToCalendar) {
      onAddToCalendar(meeting);
    } else {
      downloadIcsFile(meeting);
    }
  };

  return (
    <AnimatePresence>
      {meeting && (
        <motion.div
          key={meeting.id}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: prefersReduced ? 0 : 28, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: prefersReduced ? 0 : 20, scale: 0.96 }}
          transition={{ duration: 0.4, ease: EASE_LUXURY }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-32px)] max-w-[440px]"
        >
          <div className="glass-surface rounded-[24px] p-4 sm:p-5 bg-[#10101C]/88 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-br from-[#7C5CFF]/30 to-[#3DD6F5]/30 border border-white/15 flex items-center justify-center">
                  <Check className="h-5 w-5 text-[#3DD6F5]" />
                </div>
                <div>
                  <p className="text-base font-medium text-white/[0.92]">
                    Meeting booked
                  </p>
                  <p className="mt-0.5 text-[15px] text-white/60">
                    {meeting.date} · {meeting.time}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss notification"
                className="h-12 w-12 -mt-2 -mr-2 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/[0.08] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DD6F5] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddCalendar}
              className="w-full min-h-[48px] rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.12] px-5 inline-flex items-center justify-center gap-2 text-[15px] font-medium text-white/[0.92] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] cursor-pointer"
            >
              <CalendarPlus className="h-4 w-4 text-[#3DD6F5]" />
              <span>Add to calendar</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
