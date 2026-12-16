'use client';

import { useEffect, useRef, useState } from 'react';

interface UseMicVolumeOptions {
  /** Whether the orb is actively listening for user speech */
  active: boolean;
  /** Whether the microphone is muted */
  muted: boolean;
  /** Attempt to read real microphone input via Web Audio AnalyserNode; falls back to mocked wave if unavailable */
  enableRealMic?: boolean;
}

/**
 * Returns a normalized volume level in [0, 1].
 * Uses Web Audio API AnalyserNode when available and permitted,
 * with a smooth organic mocked fallback so the UI always feels alive.
 */
export function useMicVolume({
  active,
  muted,
  enableRealMic = true,
}: UseMicVolumeOptions): number {
  const [volume, setVolume] = useState(0);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!active || muted) {
      setVolume(0);
      return;
    }

    let cancelled = false;
    let analyser: AnalyserNode | null = null;
    let dataArray: Uint8Array<ArrayBuffer> | null = null;
    let usingMock = true;

    const startMockOrAnalyserLoop = () => {
      const startTime = performance.now();

      const tick = (now: number) => {
        if (cancelled) return;

        if (!usingMock && analyser && dataArray) {
          analyser.getByteTimeDomainData(dataArray);
          let sumSq = 0;
          for (let i = 0; i < dataArray.length; i++) {
            const normalized = (dataArray[i] - 128) / 128;
            sumSq += normalized * normalized;
          }
          const rms = Math.sqrt(sumSq / dataArray.length);
          const boosted = Math.min(1, rms * 4.5);
          setVolume((prev) => prev * 0.65 + boosted * 0.35);
        } else {
          // Smooth organic mocked mic wave
          const t = (now - startTime) / 1000;
          const wave =
            0.22 +
            0.18 * Math.sin(t * 2.8) +
            0.14 * Math.sin(t * 6.1 + 1.2) +
            0.1 * Math.cos(t * 9.3);
          const clamped = Math.max(0.05, Math.min(0.85, wave));
          setVolume((prev) => prev * 0.7 + clamped * 0.3);
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    const init = async () => {
      if (
        enableRealMic &&
        typeof navigator !== 'undefined' &&
        navigator.mediaDevices?.getUserMedia
      ) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          streamRef.current = stream;
          const ctx = new AudioContext();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.75;
          source.connect(analyser);
          dataArray = new Uint8Array(
            new ArrayBuffer(analyser.frequencyBinCount),
          );
          usingMock = false;
        } catch {
          // Fall back silently to mocked volume in preview mode
          usingMock = true;
        }
      }

      if (!cancelled) {
        startMockOrAnalyserLoop();
      }
    };

    void init();

    return () => {
      cancelled = true;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [active, muted, enableRealMic]);

  return volume;
}
