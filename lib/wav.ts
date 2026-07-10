/**
 * Tiny procedural audio synthesizer.
 *
 * All game sounds are generated at runtime as WAV data URIs, so the repo
 * ships with zero binary audio assets and nothing can 404. Howler plays the
 * resulting data URIs like any other audio file.
 */

const SAMPLE_RATE = 22050;

interface ToneSegment {
  /** Start frequency in Hz. */
  from: number;
  /** End frequency in Hz (linear sweep). */
  to: number;
  /** Duration in seconds. */
  duration: number;
  /** Peak amplitude 0..1. */
  volume: number;
  /** Oscillator shape. */
  shape?: "sine" | "square" | "noise";
}

/** Render a sequence of tone segments into a base64 WAV data URI. */
export function synthesize(segments: ToneSegment[]): string {
  const totalSamples = segments.reduce(
    (acc, s) => acc + Math.floor(s.duration * SAMPLE_RATE),
    0
  );
  const samples = new Float32Array(totalSamples);

  let offset = 0;
  for (const seg of segments) {
    const n = Math.floor(seg.duration * SAMPLE_RATE);
    let phase = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const freq = seg.from + (seg.to - seg.from) * t;
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;

      let value: number;
      switch (seg.shape) {
        case "square":
          value = Math.sign(Math.sin(phase));
          break;
        case "noise":
          value = Math.random() * 2 - 1;
          break;
        default:
          value = Math.sin(phase);
      }

      // Percussive envelope: fast attack, exponential-ish decay.
      const attack = Math.min(1, i / (0.01 * SAMPLE_RATE));
      const decay = 1 - t;
      samples[offset + i] = value * seg.volume * attack * decay * decay;
    }
    offset += n;
  }

  return encodeWav(samples);
}

function encodeWav(samples: Float32Array): string {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, "data");
  view.setUint32(40, samples.length * 2, true);

  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  let binary = "";
  const bytes = new Uint8Array(buffer);
  const chunk = 8192;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

function writeString(view: DataView, offset: number, str: string): void {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}
