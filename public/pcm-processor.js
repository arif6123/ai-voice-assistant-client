/**
 * AudioWorkletProcessor that downsamples incoming microphone Float32 audio
 * to 16kHz 16-bit signed PCM (little-endian), applies a lightweight noise gate
 * so background mic hiss becomes clean digital silence for fast VAD detection,
 * and posts ~40ms chunks to the main thread.
 */
class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.targetSampleRate =
      (options.processorOptions && options.processorOptions.targetSampleRate) ||
      16000;
    this.buffer = [];
    this.chunkSamples = 640; // ~40ms at 16kHz for low-latency streaming

    // Noise gate settings: suppresses quiet room/mic hiss while keeping natural word endings
    this.noiseFloorRms = 0.012;
    this.hangoverChunks = 6; // Keep gate open ~240ms after voice drops so endings aren't clipped
    this.remainingHangover = 0;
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
      } else if (this.remainingHangover > 0) {
        this.remainingHangover--;
      }

      const gateOpen = this.remainingHangover > 0;
      const int16 = new Int16Array(slice.length);

      if (gateOpen) {
        for (let i = 0; i < slice.length; i++) {
          const s = Math.max(-1, Math.min(1, slice[i]));
          int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
      }
      // When gateOpen is false, int16 stays all zeros (clean silence for fast VAD commit)

      this.port.postMessage(
        { pcm: int16.buffer, rms: gateOpen ? rms : 0 },
        [int16.buffer],
      );
    }

    return true;
  }
}

registerProcessor('pcm-capture-processor', PcmCaptureProcessor);
