'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { arrayBufferToBase64, PcmAudioPlayer } from '@/lib/audio';
import type {
  BookedMeeting,
  OrbState,
  TranscriptMessage,
} from '@/types/receptionist';

const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000/ws/voice';

interface ServerWsMessage {
  type:
    | 'ready'
    | 'audio'
    | 'transcript'
    | 'interrupted'
    | 'turn_complete'
    | 'error';
  data?: string;
  mimeType?: string;
  role?: 'user' | 'assistant';
  text?: string;
  code?: string;
  message?: string;
}

function nowLabel(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function useVoiceSession() {
  const [orbState, setOrbState] = useState<OrbState>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [micVolume, setMicVolume] = useState(0);
  const [callSeconds, setCallSeconds] = useState(0);
  const [caption, setCaption] = useState('');
  const [captionSpeaker, setCaptionSpeaker] = useState<
    'assistant' | 'user' | 'status'
  >('status');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [messages, setMessages] = useState<TranscriptMessage[]>([]);
  const [meetings] = useState<BookedMeeting[]>([]);
  const [toastMeeting, setToastMeeting] = useState<BookedMeeting | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const playerRef = useRef<PcmAudioPlayer | null>(null);
  const mutedRef = useRef(false);
  const readyRef = useRef(false);
  const intentionalEndRef = useRef(false);
  const errorReceivedRef = useRef(false);
  const pendingTextRef = useRef<string | null>(null);

  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  // Call duration timer while connected/active
  useEffect(() => {
    if (orbState === 'idle') {
      setCallSeconds(0);
      return;
    }
    const interval = setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [orbState]);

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
            timestamp: nowLabel(),
          },
        ];
      });
    },
    [],
  );

  const cleanupResources = useCallback(async () => {
    readyRef.current = false;
    pendingTextRef.current = null;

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

    if (workletNodeRef.current) {
      workletNodeRef.current.disconnect();
      workletNodeRef.current = null;
    }

    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      await audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (playerRef.current) {
      await playerRef.current.close().catch(() => {});
      playerRef.current = null;
    }

    setMicVolume(0);
    setIsMuted(false);
  }, []);

  useEffect(() => {
    return () => {
      intentionalEndRef.current = true;
      void cleanupResources();
    };
  }, [cleanupResources]);

  const startCall = useCallback(
    async (initialText?: string) => {
      await cleanupResources();

      intentionalEndRef.current = false;
      errorReceivedRef.current = false;
      pendingTextRef.current = initialText?.trim() || null;

      setErrorMessage(null);
      setCaption('Connecting…');
      setCaptionSpeaker('status');
      setOrbState('connecting');

      // 1. Request microphone permission first so we fail fast with a clear message
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            channelCount: 1,
          },
        });
        streamRef.current = stream;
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
        return;
      }

      // 2. Initialize 24kHz PCM playback queue for Gemini's native audio output
      const player = new PcmAudioPlayer(24000, (speaking) => {
        setOrbState((current) => {
          if (current === 'idle' || current === 'connecting') return current;
          return speaking ? 'speaking' : 'listening';
        });
      });
      playerRef.current = player;

      // 3. Connect WebSocket to NestJS VoiceGateway
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = async () => {
        try {
          const audioCtx = new AudioContext();
          audioCtxRef.current = audioCtx;
          await audioCtx.audioWorklet.addModule('/pcm-processor.js');

          const source = audioCtx.createMediaStreamSource(stream);
          const workletNode = new AudioWorkletNode(
            audioCtx,
            'pcm-capture-processor',
            { processorOptions: { targetSampleRate: 16000 } },
          );
          workletNodeRef.current = workletNode;

          workletNode.port.onmessage = (event) => {
            const { pcm, rms } = event.data as {
              pcm: ArrayBuffer;
              rms: number;
            };

            if (mutedRef.current) {
              setMicVolume(0);
              return;
            }

            setMicVolume(Math.min(1, rms * 6));

            if (readyRef.current && ws.readyState === WebSocket.OPEN) {
              ws.send(
                JSON.stringify({
                  type: 'audio',
                  data: arrayBufferToBase64(pcm),
                }),
              );
            }
          };

          source.connect(workletNode);
          // Connect through a muted gain node so the worklet runs without mic echo
          const silentGain = audioCtx.createGain();
          silentGain.gain.value = 0;
          workletNode.connect(silentGain);
          silentGain.connect(audioCtx.destination);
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
        let msg: ServerWsMessage;
        try {
          msg = JSON.parse(event.data as string) as ServerWsMessage;
        } catch {
          return;
        }

        if (msg.type === 'ready') {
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
        } else if (msg.type === 'audio' && msg.data) {
          setOrbState('speaking');
          playerRef.current?.enqueueBase64Pcm(msg.data);
        } else if (msg.type === 'transcript' && msg.text && msg.role) {
          appendTranscript(msg.role, msg.text);
        } else if (msg.type === 'interrupted') {
          playerRef.current?.interrupt();
          setOrbState('listening');
          setCaption('Listening…');
          setCaptionSpeaker('status');
        } else if (msg.type === 'turn_complete') {
          // Return to listening if audio playback has already finished
          setOrbState((prev) => (prev === 'thinking' ? 'listening' : prev));
        } else if (msg.type === 'error') {
          errorReceivedRef.current = true;
          setErrorMessage(
            msg.message || 'Voice session error occurred. Please try again.',
          );
          setOrbState('idle');
          setCaption('');
          void cleanupResources();
        }
      };

      ws.onerror = () => {
        if (!errorReceivedRef.current) {
          errorReceivedRef.current = true;
          setErrorMessage(
            'Could not connect to the voice server. Make sure the NestJS backend is running on port 4000.',
          );
          setOrbState('idle');
          setCaption('');
        }
      };

      ws.onclose = () => {
        if (!intentionalEndRef.current && !errorReceivedRef.current) {
          setErrorMessage('Voice connection closed unexpectedly.');
        }
        setOrbState('idle');
        setCaption('');
        void cleanupResources();
      };
    },
    [appendTranscript, cleanupResources],
  );

  const endCall = useCallback(() => {
    intentionalEndRef.current = true;
    setOrbState('idle');
    setCaption('');
    setCaptionSpeaker('status');
    setErrorMessage(null);
    void cleanupResources();
  }, [cleanupResources]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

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
        void startCall(cleaned);
      }
    },
    [appendTranscript, startCall],
  );

  return {
    orbState,
    isMuted,
    micVolume,
    callSeconds,
    caption,
    captionSpeaker,
    errorMessage,
    messages,
    meetings,
    toastMeeting,
    startCall: () => void startCall(),
    endCall,
    toggleMute,
    sendText,
    retry: () => void startCall(),
    dismissToast: () => setToastMeeting(null),
  };
}
