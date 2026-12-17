import { arrayBufferToBase64 } from '@/lib/audio';

export interface MicStreamCallbacks {
  onAudioChunk: (base64Pcm: string) => void;
  onVolume: (normalizedRms: number) => void;
}

/**
 * Encapsulates browser microphone capture via Web Audio AudioWorklet
 * (`/pcm-processor.js`) outputting 16kHz 16-bit PCM mono chunks.
 */
export class MicStreamController {
  private stream: MediaStream | null = null;
  private audioCtx: AudioContext | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  async requestPermission(): Promise<MediaStream> {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1,
      },
    });
    return this.stream;
  }

  async startProcessing(callbacks: MicStreamCallbacks): Promise<void> {
    if (!this.stream) {
      throw new Error('Microphone stream not initialized.');
    }

    const audioCtx = new AudioContext();
    this.audioCtx = audioCtx;
    await audioCtx.audioWorklet.addModule('/pcm-processor.js');

    const source = audioCtx.createMediaStreamSource(this.stream);
    const workletNode = new AudioWorkletNode(
      audioCtx,
      'pcm-capture-processor',
      { processorOptions: { targetSampleRate: 16000 } },
    );
    this.workletNode = workletNode;

    workletNode.port.onmessage = (event) => {
      const { pcm, rms } = event.data as {
        pcm: ArrayBuffer | null;
        rms: number;
      };
      if (this.muted) {
        callbacks.onVolume(0);
        return;
      }
      callbacks.onVolume(Math.min(1, rms * 6));
      if (pcm) {
        callbacks.onAudioChunk(arrayBufferToBase64(pcm));
      }
    };

    source.connect(workletNode);

    // Route through a muted gain node so the worklet stays active without echoing mic audio
    const silentGain = audioCtx.createGain();
    silentGain.gain.value = 0;
    workletNode.connect(silentGain);
    silentGain.connect(audioCtx.destination);
  }

  async stop(): Promise<void> {
    this.muted = false;

    if (this.workletNode) {
      this.workletNode.disconnect();
      this.workletNode = null;
    }

    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      await this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }

    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
  }
}
