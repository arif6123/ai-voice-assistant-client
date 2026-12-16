'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CalendarCheck,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Radio,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { arrayBufferToBase64, PcmAudioPlayer } from '@/lib/audio';
import type { MeetingRecord, VoiceCallStatus } from '@/types/assistant';

interface TranscriptEntry {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  time: string;
}

interface VoiceCallPanelProps {
  onMeetingBooked: (meeting: MeetingRecord) => void;
}

const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000/ws/voice';

export default function VoiceCallPanel({
  onMeetingBooked,
}: VoiceCallPanelProps) {
  const [status, setStatus] = useState<VoiceCallStatus>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [callSeconds, setCallSeconds] = useState(0);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [latestMeeting, setLatestMeeting] = useState<MeetingRecord | null>(
    null,
  );

  const wsRef = useRef<WebSocket | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const playerRef = useRef<PcmAudioPlayer | null>(null);
  const mutedRef = useRef(false);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts]);

  useEffect(() => {
    if (status !== 'connected') {
      setCallSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  const appendTranscript = useCallback(
    (role: TranscriptEntry['role'], text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      const time = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      setTranscripts((prev) => {
        const last = prev[prev.length - 1];
        // Merge consecutive streaming chunks from the same speaker
        if (last && last.role === role && role !== 'system') {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...last,
            text: `${last.text}${last.text.endsWith(' ') || cleaned.startsWith(' ') ? '' : ' '}${cleaned}`,
          };
          return updated;
        }
        return [
          ...prev,
          { id: `${Date.now()}-${Math.random()}`, role, text: cleaned, time },
        ];
      });
    },
    [],
  );

  const cleanup = useCallback(async () => {
    if (wsRef.current) {
      try {
        if (wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: 'end' }));
        }
        wsRef.current.close();
      } catch {
        // Ignore close errors
      }
      wsRef.current = null;
    }

    if (workletNodeRef.current) {
      workletNodeRef.current.disconnect();
      workletNodeRef.current = null;
    }

    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      await audioCtxRef.current.close();
      audioCtxRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    if (playerRef.current) {
      await playerRef.current.close();
      playerRef.current = null;
    }

    setAiSpeaking(false);
    setMicLevel(0);
    setIsMuted(false);
  }, []);

  useEffect(() => {
    return () => {
      void cleanup();
    };
  }, [cleanup]);

  const startCall = async () => {
    setErrorMsg(null);
    setStatus('connecting');
    setLatestMeeting(null);
    setTranscripts([]);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      });
      streamRef.current = stream;

      const player = new PcmAudioPlayer(24000, setAiSpeaking);
      playerRef.current = player;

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
              setMicLevel(0);
              return;
            }
            setMicLevel(Math.min(1, rms * 8));
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(
                JSON.stringify({
                  type: 'audio',
                  data: arrayBufferToBase64(pcm),
                }),
              );
            }
          };

          source.connect(workletNode);
          // Connect to a muted gain node so the worklet stays active without echoing mic to speaker
          const silentGain = audioCtx.createGain();
          silentGain.gain.value = 0;
          workletNode.connect(silentGain);
          silentGain.connect(audioCtx.destination);
        } catch (err) {
          console.error('Audio setup failed:', err);
          setErrorMsg('Failed to initialize microphone audio processing.');
          setStatus('error');
          await cleanup();
        }
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            type: string;
            data?: string;
            role?: 'user' | 'assistant';
            text?: string;
            message?: string;
            meeting?: MeetingRecord;
          };

          if (msg.type === 'ready') {
            setStatus('connected');
            appendTranscript(
              'system',
              'Connected! Start speaking naturally—ask anything about our IT services or schedule a meeting.',
            );
          } else if (msg.type === 'audio' && msg.data) {
            playerRef.current?.enqueueBase64Pcm(msg.data);
          } else if (msg.type === 'interrupted') {
            playerRef.current?.interrupt();
          } else if (msg.type === 'transcript' && msg.text && msg.role) {
            appendTranscript(msg.role, msg.text);
          } else if (msg.type === 'meeting_booked' && msg.meeting) {
            setLatestMeeting(msg.meeting);
            onMeetingBooked(msg.meeting);
            appendTranscript(
              'system',
              `Meeting scheduled for ${msg.meeting.clientName} on ${msg.meeting.preferredDate} at ${msg.meeting.preferredTime}.`,
            );
          } else if (msg.type === 'error') {
            setErrorMsg(msg.message || 'Voice session error occurred.');
            setStatus('error');
          }
        } catch (err) {
          console.error('Failed to parse server WS message:', err);
        }
      };

      ws.onerror = () => {
        setErrorMsg(
          'Could not connect to the NestJS voice server. Make sure it is running on port 4000.',
        );
        setStatus('error');
      };

      ws.onclose = () => {
        setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
        void cleanup();
      };
    } catch (err) {
      console.error('Microphone error:', err);
      setErrorMsg(
        'Microphone access was denied or unavailable. Please allow microphone permission in your browser.',
      );
      setStatus('error');
      await cleanup();
    }
  };

  const endCall = async () => {
    await cleanup();
    setStatus('idle');
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const orbScale =
    status === 'connected'
      ? aiSpeaking
        ? 1.16
        : 1 + micLevel * 0.25
      : 1;

  return (
    <div className="flex flex-col h-full">
      {/* Voice Stage */}
      <div className="flex flex-col items-center justify-center py-8 px-6 border-b border-slate-800/80 bg-gradient-to-b from-slate-900/70 to-slate-950/40">
        {/* Status pill */}
        <div className="mb-6 flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/80 px-3.5 py-1.5 text-xs font-medium text-slate-300">
          {status === 'connected' ? (
            <>
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live Call · {formatTimer(callSeconds)}</span>
            </>
          ) : status === 'connecting' ? (
            <>
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
              <span>Connecting to Gemini Live...</span>
            </>
          ) : status === 'error' ? (
            <>
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              <span>Connection Error</span>
            </>
          ) : (
            <>
              <Radio className="h-3.5 w-3.5 text-indigo-400" />
              <span>Ready for Real-Time Voice Call</span>
            </>
          )}
        </div>

        {/* Animated Orb */}
        <div className="relative flex items-center justify-center my-3">
          {status === 'connected' && (
            <div
              className={`absolute h-40 w-40 rounded-full blur-2xl transition-all duration-150 ${
                aiSpeaking ? 'bg-cyan-500/35' : 'bg-indigo-500/25'
              }`}
              style={{ transform: `scale(${orbScale})` }}
            />
          )}
          <div
            className={`relative flex h-32 w-32 items-center justify-center rounded-full border transition-all duration-150 shadow-2xl ${
              status === 'connected'
                ? aiSpeaking
                  ? 'border-cyan-400/70 bg-gradient-to-br from-cyan-500/30 to-indigo-600/40'
                  : 'border-indigo-400/60 bg-gradient-to-br from-indigo-500/30 to-purple-600/30'
                : 'border-slate-700 bg-slate-900'
            }`}
            style={{ transform: `scale(${orbScale})` }}
          >
            {aiSpeaking ? (
              <Volume2 className="h-11 w-11 text-cyan-300 animate-pulse" />
            ) : status === 'connected' ? (
              <Mic className="h-11 w-11 text-indigo-300" />
            ) : (
              <Sparkles className="h-11 w-11 text-slate-400" />
            )}
          </div>
        </div>

        <p className="mt-4 text-sm text-slate-400 text-center max-w-md">
          {status === 'connected'
            ? aiSpeaking
              ? 'Assistant is speaking — feel free to interrupt anytime.'
              : isMuted
                ? 'Microphone is muted.'
                : 'Listening... speak naturally like a phone call.'
            : 'Click Start Call to talk directly with our AI receptionist. Ask about services, pricing, or book a meeting.'}
        </p>

        {/* Controls */}
        <div className="mt-6 flex items-center gap-3">
          {status === 'idle' || status === 'error' ? (
            <button
              onClick={startCall}
              className="inline-flex items-center gap-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 active:scale-95 transition px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 cursor-pointer"
            >
              <Phone className="h-4 w-4" />
              Start Voice Call
            </button>
          ) : (
            <>
              <button
                onClick={() => setIsMuted((m) => !m)}
                disabled={status !== 'connected'}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition cursor-pointer disabled:opacity-50 ${
                  isMuted
                    ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                    : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-800'
                }`}
              >
                {isMuted ? (
                  <>
                    <MicOff className="h-4 w-4" /> Unmute
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" /> Mute
                  </>
                )}
              </button>
              <button
                onClick={endCall}
                className="inline-flex items-center gap-2 rounded-full bg-rose-600 hover:bg-rose-500 active:scale-95 transition px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-600/25 cursor-pointer"
              >
                <PhoneOff className="h-4 w-4" />
                End Call
              </button>
            </>
          )}
        </div>

        {errorMsg && (
          <div className="mt-4 w-full max-w-lg rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-2.5 text-xs text-rose-200 text-center">
            {errorMsg}
          </div>
        )}

        {latestMeeting && (
          <div className="mt-4 w-full max-w-lg rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-3.5 text-xs text-emerald-200 flex items-start gap-3">
            <CalendarCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-emerald-300">
                Meeting Request Confirmed
              </p>
              <p className="mt-0.5 text-emerald-100/90">
                {latestMeeting.clientName} ({latestMeeting.clientEmail}) ·{' '}
                {latestMeeting.preferredDate} at {latestMeeting.preferredTime}
              </p>
              <p className="mt-0.5 text-emerald-200/75">
                Our team will email the meeting link shortly.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Live Transcript */}
      <div className="flex-1 overflow-y-auto p-5 space-y-3 min-h-[200px] max-h-[320px]">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Live Call Transcript
        </div>
        {transcripts.length === 0 ? (
          <p className="text-xs text-slate-500 italic">
            Your conversation transcript will appear here during the call.
          </p>
        ) : (
          transcripts.map((item) => (
            <div
              key={item.id}
              className={`flex flex-col ${
                item.role === 'user'
                  ? 'items-end'
                  : item.role === 'assistant'
                    ? 'items-start'
                    : 'items-center'
              }`}
            >
              {item.role === 'system' ? (
                <span className="rounded-full bg-slate-800/80 px-3 py-1 text-[11px] text-slate-400">
                  {item.text}
                </span>
              ) : (
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    item.role === 'user'
                      ? 'bg-indigo-600/80 text-white'
                      : 'bg-slate-800/90 text-slate-100 border border-slate-700/60'
                  }`}
                >
                  <p>{item.text}</p>
                  <span className="mt-1 block text-[10px] opacity-60">
                    {item.role === 'user' ? 'You' : 'AI Assistant'} ·{' '}
                    {item.time}
                  </span>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={transcriptEndRef} />
      </div>
    </div>
  );
}
