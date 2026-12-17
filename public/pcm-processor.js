/**
 * AudioWorkletProcessor that downsamples incoming microphone Float32 audio
 * to 16kHz 16-bit signed PCM (little-endian), applies a lightweight noise gate,
 * sends ~600ms of clean silence after speech ends so Gemini's 400ms VAD commits,
 * and stops sending PCM packets completely while idle to save billing & bandwidth.
 */
class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.targetSampleRate =
      (options.processorOptions && options.processorOptions.targetSampleRate) ||
      16000;
    this.buffer = [];
    this.chunkSamples = 640; // ~40ms at 16kHz for low-latency streaming

    // Noise gate: suppresses quiet room/mic hiss while keeping natural word endings
    this.noiseFloorRms = 0.012;
    this.hangoverChunks = 6; // ~240ms hangover
    this.remainingHangover = 0;

    // Post-speech silence tail: ~600ms of clean digital silence so Gemini commits end-of-speech
    this.silenceTailLimit = 15; // 15 * 40ms = 600ms
    this.remainingSilenceTail = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;

    const channelData = input[0];
    const ratio = sampleRate / this.targetSampleRate;

    if (Math.abs(ratio - 1) < 0.01) {
      for (let i = 0; i < channelData.length; i++) {
        this.buffer.push(channelData[i]);
      }
    } else {
      const outLength = Math.floor(channelData.length / ratio);
      for (let i = 0; i < outLength; i++) {
        const srcIndex = Math.floor(i * ratio);
        this.buffer.push(channelData[srcIndex]);
      }
    }

    while (this.buffer.length >= this.chunkSamples) {
      const slice = this.buffer.splice(0, this.chunkSamples);
      let sumSq = 0;
      for (let i = 0; i < slice.length; i++) {
        const s = Math.max(-1, Math.min(1, slice[i]));
        sumSq += s * s;
      }
      const rms = Math.sqrt(sumSq / slice.length);

      if (rms >= this.noiseFloorRms) {
        this.remainingHangover = this.hangoverChunks;
        this.remainingSilenceTail = this.silenceTailLimit;
      } else if (this.remainingHangover > 0) {
        this.remainingHangover--;
      }

      const gateOpen = this.remainingHangover > 0;

      if (gateOpen) {
        const int16 = new Int16Array(slice.length);
        for (let i = 0; i < slice.length; i++) {
          const s = Math.max(-1, Math.min(1, slice[i]));
          int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
        this.port.postMessage({ pcm: int16.buffer, rms }, [int16.buffer]);
      } else if (this.remainingSilenceTail > 0) {
        this.remainingSilenceTail--;
        const silence = new Int16Array(slice.length);
        this.port.postMessage({ pcm: silence.buffer, rms: 0 }, [
          silence.buffer,
        ]);
      } else {
        // Totally idle: send no PCM audio buffer to avoid unnecessary billing
        this.port.postMessage({ pcm: null, rms: 0 });
      }
    }

    return true;
  }
}

registerProcessor('pcm-capture-processor', PcmCaptureProcessor);
