'use client';

import { memo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CalendarPlus, Check, Video, X } from 'lucide-react';
import { EASE_LUXURY } from '@/lib/motion';
import { downloadMeetingIcs } from '@/lib/calendar';
import type { BookedMeeting } from '@/types/receptionist';

export interface MeetingToastProps {
  meeting: BookedMeeting | null;
  onDismiss: () => void;
  onAddToCalendar?: (meeting: BookedMeeting) => void;
}

function MeetingToastComponent({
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
      downloadMeetingIcs(meeting);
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
          <div
            style={{ background: 'var(--drawer-bg)' }}
            className="glass-surface rounded-[24px] p-4 sm:p-5 flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-br from-[#7C5CFF]/25 to-[#3DD6F5]/25 border border-[var(--glass-border)] flex items-center justify-center">
                  <Check className="h-5 w-5 text-[#7C5CFF] dark:text-[#3DD6F5]" />
                </div>
                <div>
                  <p className="text-base font-medium text-[var(--text-primary)]">
                    Meeting booked
                  </p>
                  <p className="mt-0.5 text-[15px] text-[var(--text-secondary)]">
                    {meeting.date} · {meeting.time}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss notification"
                className="h-12 w-12 -mt-2 -mr-2 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-active-bg)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DD6F5] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {meeting.meetingLink && (
                <a
                  href={meeting.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[48px] rounded-full bg-gradient-to-r from-[#7C5CFF] to-[#3DD6F5] px-5 inline-flex items-center justify-center gap-2 text-[15px] font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DD6F5]"
                >
                  <Video className="h-4 w-4" />
                  <span>Join Meet</span>
                </a>
              )}
              <button
                type="button"
                onClick={handleAddCalendar}
                className="flex-1 min-h-[48px] rounded-full bg-[var(--pill-bg)] hover:bg-[var(--pill-active-bg)] border border-[var(--glass-border)] px-5 inline-flex items-center justify-center gap-2 text-[15px] font-medium text-[var(--text-primary)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] cursor-pointer"
              >
                <CalendarPlus className="h-4 w-4 text-[#7C5CFF] dark:text-[#3DD6F5]" />
                <span>Add to calendar</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const MeetingToast = memo(MeetingToastComponent);
export default MeetingToast;
