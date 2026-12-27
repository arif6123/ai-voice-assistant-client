'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { useMotionValue } from 'framer-motion';
import { PcmAudioPlayer } from '@/lib/audio';
import { MicStreamController } from '@/lib/mic-stream';
import {
  clearPersistedSession,
  getPersistedSessionSnapshot,
  getServerSessionSnapshot,
  subscribePersistedSession,
  updatePersistedSession,
} from '@/lib/session-storage';
import {
  API_BASE_URL,
  buildVoiceWsUrl,
  formatTimeLabel,
  parseServerWsMessage,
} from '@/lib/voice-protocol';
import type { BookingPrefill } from '@/components/drawer/InlineBookingCard';
import type { BookedMeeting, OrbState } from '@/types/receptionist';

export function useVoiceSession(assistantKey?: string) {
  const [orbState, setOrbState] = useState<OrbState>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [isChatPending, setIsChatPending] = useState(false);
  const [caption, setCaption] = useState('');
  const [captionSpeaker, setCaptionSpeaker] = useState<
    'assistant' | 'user' | 'status'
  >('status');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const persisted = useSyncExternalStore(
    subscribePersistedSession,
    getPersistedSessionSnapshot,
    getServerSessionSnapshot,
  );
  const { conversationId, messages, meetings } = persisted;

  const [toastMeeting, setToastMeeting] = useState<BookedMeeting | null>(null);
  const [bookingFormOpen, setBookingFormOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(
    null,
  );

  const handleMeetingBooked = useCallback((meeting: BookedMeeting) => {
    updatePersistedSession((prev) =>
      prev.meetings.some((m) => m.id === meeting.id)
        ? prev
        : { ...prev, meetings: [meeting, ...prev.meetings] },
    );
    setToastMeeting(meeting);
  }, []);

  // GPU-driven MotionValue: updates 25x/sec with ZERO React re-renders
  const micVolumeMotion = useMotionValue(0);

  const wsRef = useRef<WebSocket | null>(null);
  const micRef = useRef<MicStreamController | null>(null);
  const playerRef = useRef<PcmAudioPlayer | null>(null);
  const readyRef = useRef(false);
  const intentionalEndRef = useRef(false);
  const errorReceivedRef = useRef(false);
  const pendingTextRef = useRef<string | null>(null);
  const callEndTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Shared PostgreSQL Conversation ID used across both Text Chat and Live Voice
  const conversationIdRef = useRef<string | null>(null);

  const setConversationId = useCallback((nextId: string | null) => {
    conversationIdRef.current = nextId;
    updatePersistedSession((prev) =>
      prev.conversationId === nextId
        ? prev
        : { ...prev, conversationId: nextId },
    );
  }, []);

  // Keep ref aligned with persisted localStorage conversationId across page reloads
  useEffect(() => {
    conversationIdRef.current = conversationId;
  }, [conversationId]);

  const appendTranscript = useCallback(
    (role: 'user' | 'assistant', text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;

      setCaption(cleaned);
      setCaptionSpeaker(role);

      updatePersistedSession((prev) => {
        const last = prev.messages[prev.messages.length - 1];
        if (last && last.role === role) {
          const updated = [...prev.messages];
          const separator =
            last.text.endsWith(' ') || cleaned.startsWith(' ') ? '' : ' ';
          updated[updated.length - 1] = {
            ...last,
            text: `${last.text}${separator}${cleaned}`,
          };
          return { ...prev, messages: updated };
        }
        return {
          ...prev,
          messages: [
            ...prev.messages,
            {
              id: `${Date.now()}-${Math.random()}`,
              role,
              text: cleaned,
              timestamp: formatTimeLabel(),
            },
          ],
        };
      });
    },
    [],
  );

  const cleanupResources = useCallback(async () => {
    if (callEndTimerRef.current) {
      clearTimeout(callEndTimerRef.current);
      callEndTimerRef.current = null;
    }
    readyRef.current = false;
    pendingTextRef.current = null;
    micVolumeMotion.set(0);

    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      try {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'end' }));
        }
        ws.close();
      } catch {
        // Ignore close errors
      }
    }

    if (micRef.current) {
      await micRef.current.stop();
      micRef.current = null;
    }

    if (playerRef.current) {
      await playerRef.current.close().catch(() => {});
      playerRef.current = null;
    }

    setIsMuted(false);
  }, [micVolumeMotion]);

  useEffect(() => {
    // Notify backend to mark conversation ENDED if visitor leaves after text chatting
    const handlePageHide = () => {
      const convId = conversationIdRef.current;
      if (!convId || typeof navigator === 'undefined' || !navigator.sendBeacon) {
        return;
      }
      const blob = new Blob([JSON.stringify({ conversationId: convId })], {
        type: 'application/json',
      });
      navigator.sendBeacon(`${API_BASE_URL}/api/chat/end`, blob);
    };

    window.addEventListener('pagehide', handlePageHide);
    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      intentionalEndRef.current = true;
      void cleanupResources();
    };
  }, [cleanupResources]);

  const startSession = useCallback(
    async (initialText?: string) => {
      await cleanupResources();

      intentionalEndRef.current = false;
      errorReceivedRef.current = false;
      pendingTextRef.current = initialText?.trim() || null;

      setErrorMessage(null);
      setCaption('Connecting…');
      setCaptionSpeaker('status');
      setOrbState('connecting');

      // 1. Request microphone access first
      const mic = new MicStreamController();
      micRef.current = mic;
      try {
        await mic.requestPermission();
      } catch (err) {
        const isDenied =
          err instanceof DOMException &&
          (err.name === 'NotAllowedError' ||
            err.name === 'PermissionDeniedError');
        setErrorMessage(
          isDenied
            ? 'Microphone permission was denied. Please allow mic access in your browser.'
            : 'No microphone was found or audio capture failed.',
        );
        setOrbState('idle');
        setCaption('');
        micRef.current = null;
        return;
      }

      // 2. Prepare 24kHz PCM player for Gemini audio output
      const player = new PcmAudioPlayer(24000, (speaking) => {
        setOrbState((current) => {
          if (current === 'idle' || current === 'connecting') return current;
          return speaking ? 'speaking' : 'listening';
        });
      });
      playerRef.current = player;

      // 3. Open WebSocket to NestJS VoiceGateway (passing conversationId + assistantKey)
      const ws = new WebSocket(
        buildVoiceWsUrl(conversationIdRef.current, assistantKey),
      );
      wsRef.current = ws;

      ws.onopen = async () => {
        try {
          await mic.startProcessing({
            onVolume: (rms) => micVolumeMotion.set(rms),
            onAudioChunk: (data) => {
              if (readyRef.current && ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ type: 'audio', data }));
              }
            },
          });
        } catch (err) {
          errorReceivedRef.current = true;
          setErrorMessage(
            err instanceof Error
              ? `Microphone audio setup failed: ${err.message}`
              : 'Microphone audio setup failed.',
          );
          setOrbState('idle');
          setCaption('');
          await cleanupResources();
        }
      };

      ws.onmessage = (event) => {
        const msg = parseServerWsMessage(event.data as string);
        if (!msg) return;

        switch (msg.type) {
          case 'ready': {
            readyRef.current = true;
            if (msg.conversationId) {
              conversationIdRef.current = msg.conversationId;
              setConversationId(msg.conversationId);
            }
            if (pendingTextRef.current && ws.readyState === WebSocket.OPEN) {
              const text = pendingTextRef.current;
              pendingTextRef.current = null;
              appendTranscript('user', text);
              setOrbState('thinking');
              setCaption('Thinking…');
              setCaptionSpeaker('status');
              ws.send(JSON.stringify({ type: 'text', text }));
            } else {
              setOrbState('listening');
              setCaption('Listening…');
              setCaptionSpeaker('status');
            }
            break;
          }
          case 'audio': {
            if (msg.data) {
              setOrbState('speaking');
              playerRef.current?.enqueueBase64Pcm(msg.data);
            }
            break;
          }
          case 'transcript': {
            if (msg.text && msg.role) {
              appendTranscript(msg.role, msg.text);
            }
            break;
          }
          case 'interrupted': {
            playerRef.current?.interrupt();
            setOrbState('listening');
            setCaption('Listening…');
            setCaptionSpeaker('status');
            break;
          }
          case 'turn_complete': {
            setOrbState((prev) => (prev === 'thinking' ? 'listening' : prev));
            break;
          }
          case 'ui_action': {
            if (msg.action === 'SHOW_BOOKING_FORM') {
              setBookingPrefill(msg.prefill ?? null);
              setBookingFormOpen(true);
            }
            break;
          }
          case 'meeting_booked': {
            if (msg.meeting) {
              handleMeetingBooked(msg.meeting);
            }
            break;
          }
          case 'call_ended': {
            intentionalEndRef.current = true;
            readyRef.current = false;
            const remainingMs =
              playerRef.current?.getRemainingPlaybackMs() ?? 0;
            const waitMs = Math.ceil(remainingMs) + 150;
            if (callEndTimerRef.current) {
              clearTimeout(callEndTimerRef.current);
            }
            callEndTimerRef.current = setTimeout(() => {
              callEndTimerRef.current = null;
              setOrbState('idle');
              setCaption('');
              setCaptionSpeaker('status');
              void cleanupResources();
            }, waitMs);
            break;
          }
          case 'error': {
            errorReceivedRef.current = true;
            setErrorMessage(
              msg.message || 'Voice session error occurred. Please try again.',
            );
            setOrbState('idle');
            setCaption('');
            void cleanupResources();
            break;
          }
        }
      };

      ws.onerror = () => {
        if (!errorReceivedRef.current) {
          errorReceivedRef.current = true;
          setErrorMessage(
            'Could not connect to the voice server. Please check your connection and try again.',
          );
          setOrbState('idle');
          setCaption('');
        }
      };

      ws.onclose = (event) => {
        if (event.code === 1000 && event.reason === 'call_ended') {
          return;
        }
        if (!intentionalEndRef.current && !errorReceivedRef.current) {
          setErrorMessage('Voice connection closed unexpectedly.');
        }
        setOrbState('idle');
        setCaption('');
        void cleanupResources();
      };
    },
    [
      appendTranscript,
      assistantKey,
      cleanupResources,
      handleMeetingBooked,
      micVolumeMotion,
      setConversationId,
    ],
  );

  const startCall = useCallback(() => {
    void startSession();
  }, [startSession]);

  const endCall = useCallback(() => {
    intentionalEndRef.current = true;
    setOrbState('idle');
    setCaption('');
    setCaptionSpeaker('status');
    setErrorMessage(null);
    void cleanupResources();
  }, [cleanupResources]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      micRef.current?.setMuted(next);
      if (next) micVolumeMotion.set(0);
      return next;
    });
  }, [micVolumeMotion]);

  /**
   * Hybrid text handler:
   * - If a voice call is active, cleanly closes voice first so the assistant switches
   *   back to pure text chatbot mode (preserving the same conversationId & history).
   * - Sends the message to POST /api/chat without requiring a microphone.
   */
  const sendText = useCallback(
    (text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;

      const hadActiveVoice = wsRef.current !== null;

      // Step 1: Show the user's message immediately and mark chat pending
      setErrorMessage(null);
      setIsChatPending(true);
      appendTranscript('user', cleaned);
      setCaption('Thinking…');
      setCaptionSpeaker('status');

      void (async () => {
        try {
          // Step 2: If switching back from Voice -> Chat, close voice cleanly first
          if (hadActiveVoice) {
            intentionalEndRef.current = true;
            setOrbState('idle');
            await cleanupResources();
            // Brief pause so backend flushes the last spoken voice turn to Postgres
            await new Promise((resolve) => setTimeout(resolve, 150));
          }

          // Step 3: Call POST /api/chat with the shared conversationId & assistantKey
          const res = await fetch(`${API_BASE_URL}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              assistantKey: assistantKey || undefined,
              conversationId: conversationIdRef.current ?? undefined,
              message: cleaned,
            }),
          });

          if (!res.ok) {
            const errBody = (await res.json().catch(() => null)) as {
              message?: string;
            } | null;
            throw new Error(
              errBody?.message || `Chat request failed (${res.status})`,
            );
          }

          const data = (await res.json()) as {
            conversationId?: string | null;
            reply?: string;
            bookedMeeting?: BookedMeeting;
            uiAction?: {
              type: 'SHOW_BOOKING_FORM';
              prefill?: BookingPrefill;
            };
          };

          // Step 4: Save conversationId for future Voice/Chat turns and render AI reply
          if (data.conversationId) {
            conversationIdRef.current = data.conversationId;
            setConversationId(data.conversationId);
          }
          if (data.bookedMeeting) {
            handleMeetingBooked(data.bookedMeeting);
          }
          if (data.reply) {
            appendTranscript('assistant', data.reply);
          }
          if (data.uiAction?.type === 'SHOW_BOOKING_FORM') {
            setBookingPrefill(data.uiAction.prefill ?? null);
            setBookingFormOpen(true);
          }
        } catch (err) {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : 'Could not reach the chat assistant. Please try again.',
          );
          setCaption('');
          setCaptionSpeaker('status');
        } finally {
          setIsChatPending(false);
        }
      })();
    },
    [
      appendTranscript,
      assistantKey,
      cleanupResources,
      handleMeetingBooked,
      setConversationId,
    ],
  );

  const dismissToast = useCallback(() => {
    setToastMeeting(null);
  }, []);

  const dismissBookingForm = useCallback(() => {
    setBookingFormOpen(false);
  }, []);

  const resetSession = useCallback(() => {
    intentionalEndRef.current = true;
    conversationIdRef.current = null;
    setOrbState('idle');
    setCaption('');
    setCaptionSpeaker('status');
    setErrorMessage(null);
    setBookingFormOpen(false);
    setBookingPrefill(null);
    setToastMeeting(null);
    clearPersistedSession();
    void cleanupResources();
  }, [cleanupResources]);

  const completeInlineBooking = useCallback(
    (meeting: BookedMeeting) => {
      setBookingFormOpen(false);
      handleMeetingBooked(meeting);
      appendTranscript(
        'assistant',
        meeting.meetingLink
          ? `Your meeting "${meeting.title}" is confirmed for ${meeting.date} at ${meeting.time}. A Google Meet invite has been sent to ${meeting.attendeeEmail}.`
          : `Your meeting "${meeting.title}" is scheduled for ${meeting.date} at ${meeting.time}. We'll send the link to ${meeting.attendeeEmail}.`,
      );
    },
    [appendTranscript, handleMeetingBooked],
  );

  return {
    orbState,
    isMuted,
    isChatPending,
    micVolumeMotion,
    caption,
    captionSpeaker,
    errorMessage,
    messages,
    meetings,
    toastMeeting,
    conversationId,
    bookingFormOpen,
    bookingPrefill,
    startCall,
    endCall,
    toggleMute,
    sendText,
    retry: startCall,
    dismissToast,
    dismissBookingForm,
    completeInlineBooking,
    resetSession,
  };
}
