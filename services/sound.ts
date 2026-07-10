import { Howl, Howler } from "howler";
import { synthesize } from "@/lib/wav";

type SoundName = "shutter" | "snap" | "click" | "victory" | "tick";

/**
 * Central sound service. Sounds are lazily synthesized on first use (browser
 * only) and played through Howler. Respects the global mute toggle in
 * settings via `setMuted`.
 */
class SoundService {
  private sounds: Partial<Record<SoundName, Howl>> = {};
  private initialized = false;

  private init(): void {
    if (this.initialized || typeof window === "undefined") return;
    this.initialized = true;

    this.sounds.click = new Howl({
      src: [synthesize([{ from: 620, to: 480, duration: 0.06, volume: 0.35 }])],
    });
    this.sounds.tick = new Howl({
      src: [synthesize([{ from: 880, to: 880, duration: 0.09, volume: 0.4 }])],
    });
    this.sounds.snap = new Howl({
      src: [
        synthesize([
          { from: 300, to: 900, duration: 0.05, volume: 0.5 },
          { from: 900, to: 900, duration: 0.04, volume: 0.3 },
        ]),
      ],
    });
    this.sounds.shutter = new Howl({
      src: [
        synthesize([
          { from: 0, to: 0, duration: 0.03, volume: 0.6, shape: "noise" },
          { from: 1400, to: 300, duration: 0.08, volume: 0.5 },
        ]),
      ],
    });
    this.sounds.victory = new Howl({
      src: [
        synthesize([
          { from: 523, to: 523, duration: 0.14, volume: 0.45 }, // C5
          { from: 659, to: 659, duration: 0.14, volume: 0.45 }, // E5
          { from: 784, to: 784, duration: 0.14, volume: 0.45 }, // G5
          { from: 1046, to: 1046, duration: 0.34, volume: 0.5 }, // C6
        ]),
      ],
    });
  }

  play(name: SoundName): void {
    this.init();
    this.sounds[name]?.play();
  }

  setMuted(muted: boolean): void {
    Howler.mute(muted);
  }
}

export const sound = new SoundService();
