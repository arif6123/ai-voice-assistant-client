'use client';

import { memo, useEffect, useState } from 'react';
import { Calendar, Check, Clock, Loader2, X } from 'lucide-react';
import { API_BASE_URL } from '@/lib/voice-protocol';
import type { BookedMeeting } from '@/types/receptionist';

export interface BookingPrefill {
  topic?: string;
  name?: string;
  email?: string;
}

interface AvailableSlot {
  startIso: string;
  label: string;
}

interface InlineBookingCardProps {
  conversationId?: string | null;
  prefill?: BookingPrefill | null;
  onBooked: (meeting: BookedMeeting) => void;
  onDismiss: () => void;
}

function getLocalIsoDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getBrowserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Dhaka';
  } catch {
    return 'Asia/Dhaka';
  }
}

/**
 * Compact inline booking form shown inside the chat drawer (all fields at once).
 * Fetches real available time slots from Cal.com via GET /api/meetings/slots
 * and submits bookings to POST /api/meetings.
 */
function InlineBookingCardComponent({
  conversationId,
  prefill,
  onBooked,
  onDismiss,
}: InlineBookingCardProps) {
  const minDate = getLocalIsoDate(0);
  const [date, setDate] = useState(() => getLocalIsoDate(1));
  const [timeZone] = useState(() => getBrowserTimeZone());
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [loadedDate, setLoadedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
  const slotsLoading = loadedDate !== date;

  const [name, setName] = useState(prefill?.name ?? '');
  const [email, setEmail] = useState(prefill?.email ?? '');
  const [topic, setTopic] = useState(prefill?.topic ?? 'Discovery Call');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch available Cal.com time slots whenever the selected date changes
  useEffect(() => {
    let cancelled = false;

    const url = new URL(`${API_BASE_URL}/api/meetings/slots`);
    url.searchParams.set('date', date);
    url.searchParams.set('timeZone', timeZone);

    void fetch(url.toString())
      .then((r) => r.json())
      .then((data: { slots?: AvailableSlot[] }) => {
        if (cancelled) return;
        const list = Array.isArray(data.slots) ? data.slots : [];
        setSlots(list);
        setSelectedSlot(list[0] ?? null);
        setLoadedDate(date);
      })
      .catch(() => {
        if (!cancelled) {
          setSlots([]);
          setSelectedSlot(null);
          setLoadedDate(date);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [date, timeZone]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanTopic = topic.trim() || 'Discovery Call';

    if (!selectedSlot) {
      setError('Please pick an available time slot.');
      return;
    }
    if (!cleanName) {
      setError('Please enter your name.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/meetings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: conversationId ?? undefined,
          clientName: cleanName,
          clientEmail: cleanEmail,
          preferredDate: date,
          preferredTime: selectedSlot.label,
          startIso: selectedSlot.startIso,
          timezone: timeZone,
          topic: cleanTopic,
        }),
      });

      const body = (await res.json().catch(() => null)) as {
        meeting?: BookedMeeting;
        message?: string;
      } | null;

      if (!res.ok || !body?.meeting) {
        throw new Error(
          body?.message || 'Could not confirm booking. Please try another slot.',
        );
      }

      onBooked(body.meeting);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not confirm booking. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ background: 'var(--bubble-ai-bg)' }}
      className="rounded-[20px] border border-[#7C5CFF]/35 p-4 space-y-3 text-left"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[#7C5CFF] dark:text-[#3DD6F5]" />
          <span className="text-[14px] font-medium text-[var(--text-primary)]">
            Book a Discovery Call
          </span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close booking form"
          className="h-7 w-7 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--pill-active-bg)] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Date Picker */}
      <div className="space-y-1">
        <label className="block text-[12px] font-medium text-[var(--text-secondary)]">
          Date ({timeZone})
        </label>
        <input
          type="date"
          min={minDate}
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setSelectedSlot(null);
            setError(null);
          }}
          required
          className="w-full h-10 rounded-xl bg-[var(--pill-bg)] border border-[var(--glass-border)] px-3 text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[#7C5CFF]/70"
        />
      </div>

      {/* Available Time Slots from Cal.com */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--text-secondary)]">
          <Clock className="h-3.5 w-3.5 text-[#7C5CFF] dark:text-[#3DD6F5]" />
          <span>Available Times</span>
        </div>
        {slotsLoading ? (
          <div className="flex items-center gap-2 py-2 text-[13px] text-[var(--text-muted)]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>Loading available slots…</span>
          </div>
        ) : slots.length === 0 ? (
          <p className="text-[13px] text-[var(--text-muted)] py-1">
            No free slots on this date. Pick another day above.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5 max-h-[96px] overflow-y-auto pr-1">
            {slots.map((slot) => {
              const active = selectedSlot?.startIso === slot.startIso;
              return (
                <button
                  key={slot.startIso}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`px-2.5 py-1.5 rounded-lg text-[13px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#7C5CFF] text-white border-[#7C5CFF]'
                      : 'bg-[var(--pill-bg)] text-[var(--text-primary)] border-[var(--glass-border)] hover:border-[#7C5CFF]/60'
                  }`}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Name, Email, Topic */}
      <div className="grid grid-cols-1 gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your full name"
          required
          className="w-full h-10 rounded-xl bg-[var(--pill-bg)] border border-[var(--glass-border)] px-3 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#7C5CFF]/70"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address (for Google Meet link)"
          required
          className="w-full h-10 rounded-xl bg-[var(--pill-bg)] border border-[var(--glass-border)] px-3 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#7C5CFF]/70"
        />
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Project topic (e.g. Website, Mobile App)"
          className="w-full h-10 rounded-xl bg-[var(--pill-bg)] border border-[var(--glass-border)] px-3 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#7C5CFF]/70"
        />
      </div>

      {error && (
        <p role="alert" className="text-[13px] text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || !selectedSlot}
        className="w-full h-11 rounded-full bg-gradient-to-r from-[#7C5CFF] to-[#3DD6F5] text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 disabled:opacity-45 transition-opacity cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Booking…</span>
          </>
        ) : (
          <>
            <Check className="h-4 w-4" />
            <span>Confirm Booking</span>
          </>
        )}
      </button>
    </form>
  );
}

const InlineBookingCard = memo(InlineBookingCardComponent);
export default InlineBookingCard;
