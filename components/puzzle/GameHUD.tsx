"use client";

import { Camera, DoorOpen, RotateCcw } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { useGameTimer } from "@/hooks/useGameTimer";
import { formatTime } from "@/utils/format";
import { solvedRatio } from "@/lib/puzzle";

interface GameHUDProps {
  onCaptureAgain: () => void;
  onExit: () => void;
}

/**
 * A camera's status strip, not a game HUD. Every value is monospaced and
 * left-aligned on a hairline rail; the actions sit quietly at the far right.
 */
export function GameHUD({ onCaptureAgain, onExit }: GameHUDProps) {
  const moves = useGameStore((s) => s.moves);
  const gridSize = useGameStore((s) => s.gridSize);
  const tiles = useGameStore((s) => s.tiles);
  const restart = useGameStore((s) => s.restart);
  const elapsed = useGameTimer();

  const focus = Math.round(solvedRatio(tiles) * 100);

  const readout = "font-mono text-[11px] uppercase tracking-readout";
  const action = `${readout} flex items-center gap-1.5 rounded px-2 py-1 text-graphite outline-none transition hover:bg-ink/[0.05] hover:text-ink focus-visible:ring-2 focus-visible:ring-cobalt`;

  return (
    <div className="flex w-full max-w-[min(72vh,600px)] flex-wrap items-center justify-between gap-y-2 border-b border-rule pb-3">
      <div className={`${readout} flex items-center gap-4 text-graphite`}>
        <span className="tabular-nums text-ink">{formatTime(elapsed)}</span>
        <span className="tabular-nums">{moves} mv</span>
        <span>
          {gridSize}×{gridSize}
        </span>
        <span className="tabular-nums">focus {focus}%</span>
      </div>

      <div className="flex items-center gap-1">
        <button onClick={restart} className={action}>
          <RotateCcw size={13} aria-hidden /> shuffle
        </button>
        <button onClick={onCaptureAgain} className={action}>
          <Camera size={13} aria-hidden /> new photo
        </button>
        <button onClick={onExit} className={action}>
          <DoorOpen size={13} aria-hidden /> exit
        </button>
      </div>
    </div>
  );
}
