'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionValue } from 'framer-motion';
import { PcmAudioPlayer } from '@/lib/audio';
import { MicStreamController } from '@/lib/mic-stream';
import {
  formatTimeLabel,
  parseServerWsMessage,
  VOICE_WS_URL,
} from '@/lib/voice-protocol';
import type {
  BookedMeeting,
  OrbState,
  TranscriptMessage,
} from '@/types/receptionist';

export function useVoiceSession() {
  const [orbState, setOrbState] = useState<OrbState>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [caption, setCaption] = useState('');
  const [captionSpeaker, setCaptionSpeaker] = useState<
    'assistant' | 'user' | 'status'
  >('status');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [messages, setMessages] = useState<TranscriptMessage[]>([]);
  const [meetings] = useState<BookedMeeting[]>([]);
  const [toastMeeting, setToastMeeting] = useState<BookedMeeting | null>(null);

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

  const appendTranscript = useCallback(
    (role: 'user' | 'assistant', text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;

      setCaption(cleaned);
      setCaptionSpeaker(role);

      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.role === role) {
          const updated = [...prev];
          const separator =
            last.text.endsWith(' ') || cleaned.startsWith(' ') ? '' : ' ';
          updated[updated.length - 1] = {
            ...last,
            text: `${last.text}${separator}${cleaned}`,
          };
          return updated;
        }
        return [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            role,
            text: cleaned,
            timestamp: formatTimeLabel(),
          },
        ];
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
    return () => {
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

      // 3. Open WebSocket to NestJS VoiceGateway
      const ws = new WebSocket(VOICE_WS_URL);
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
    [appendTranscript, cleanupResources, micVolumeMotion],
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

  const sendText = useCallback(
    (text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;

      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN && readyRef.current) {
        appendTranscript('user', cleaned);
        setOrbState('thinking');
        setCaption('Thinking…');
        setCaptionSpeaker('status');
        ws.send(JSON.stringify({ type: 'text', text: cleaned }));
      } else {
        void startSession(cleaned);
      }
    },
    [appendTranscript, startSession],
  );

  const dismissToast = useCallback(() => {
    setToastMeeting(null);
  }, []);

  return {
    orbState,
    isMuted,
    micVolumeMotion,
    caption,
    captionSpeaker,
    errorMessage,
    messages,
    meetings,
    toastMeeting,
    startCall,
    endCall,
    toggleMute,
    sendText,
    retry: startCall,
    dismissToast,
  };
}
