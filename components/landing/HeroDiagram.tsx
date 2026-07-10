"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

/**
 * The hero's thesis object: a looping, schematic replay of the actual
 * mechanic. Two hands enter, the rectangle between them resolves, the
 * brackets snap to green, and the readout locks — the same sequence the
 * player will perform in front of the camera thirty seconds from now.
 */

type Stage = 0 | 1 | 2 | 3; // 0 idle · 1 one hand · 2 two hands · 3 locked

const READOUTS: Record<Stage, { hands: string; rect: string; state: string }> = {
  0: { hands: "0", rect: "0.00", state: "waiting" },
  1: { hands: "1", rect: "0.00", state: "waiting" },
  2: { hands: "2", rect: "0.61", state: "tracking" },
  3: { hands: "2", rect: "0.94", state: "locked" },
};

/** A schematic hand: wrist, thumb, index — enough to read as a hand. */
function HandGlyph({ mirrored }: { mirrored?: boolean }) {
  return (
    <g transform={mirrored ? "scale(-1,1) translate(-220,0)" : undefined}>
      <path
        d="M28 118 L34 84 L46 56"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M34 84 L64 78"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="46" cy="56" r="3.5" fill="currentColor" />
      <circle cx="64" cy="78" r="3.5" fill="currentColor" />
      <circle cx="28" cy="118" r="3" fill="currentColor" opacity="0.4" />
    </g>
  );
}

export function HeroDiagram() {
  const [stage, setStage] = useState<Stage>(0);

  useEffect(() => {
    const timeline: [Stage, number][] = [
      [1, 900],
      [2, 900],
      [3, 1400],
      [0, 1600],
    ];
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    const advance = () => {
      const [next, wait] = timeline[i % timeline.length];
      setStage(next);
      i++;
      timer = setTimeout(advance, wait);
    };
    timer = setTimeout(advance, 700);
    return () => clearTimeout(timer);
  }, []);

  const locked = stage === 3;
  const readout = READOUTS[stage];

  return (
    <figure className="w-full">
      <div className="relative aspect-[4/3] w-full border border-rule bg-surface">
        <svg
          viewBox="0 0 220 165"
          className="h-full w-full"
          role="img"
          aria-label="Animation: two hands form a rectangle and the camera locks focus"
        >
          {/* Rule-of-thirds, barely there */}
          <g stroke="currentColor" className="text-rule" strokeWidth="1">
            <line x1="0" y1="55" x2="220" y2="55" />
            <line x1="0" y1="110" x2="220" y2="110" />
            <line x1="73" y1="0" x2="73" y2="165" />
            <line x1="147" y1="0" x2="147" y2="165" />
          </g>

          {/* Left hand */}
          <motion.g
            className="text-ink"
            animate={{ opacity: stage >= 1 ? 1 : 0, x: stage >= 1 ? 0 : -14 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <HandGlyph />
          </motion.g>

          {/* Right hand (mirrored) */}
          <motion.g
            className="text-ink"
            animate={{ opacity: stage >= 2 ? 1 : 0, x: stage >= 2 ? 0 : 14 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <HandGlyph mirrored />
          </motion.g>

          {/* The rectangle the fingertips describe */}
          <motion.rect
            x="46"
            y="56"
            width="128"
            height="22"
            fill="none"
            strokeWidth="2"
            className={locked ? "text-lock" : "text-cobalt"}
            stroke="currentColor"
            strokeDasharray={locked ? "0" : "5 4"}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{
              pathLength: stage >= 2 ? 1 : 0,
              opacity: stage >= 2 ? 1 : 0,
            }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
          />

          {/* Focus-lock corner ticks */}
          {locked &&
            [
              [46, 56, 1, 1],
              [174, 56, -1, 1],
              [46, 78, 1, -1],
              [174, 78, -1, -1],
            ].map(([x, y, dx, dy], i) => (
              <motion.path
                key={i}
                d={`M ${x + dx * 9} ${y} H ${x} V ${y + dy * 8}`}
                stroke="currentColor"
                className="text-lock"
                strokeWidth="2.5"
                fill="none"
                initial={{ opacity: 0, scale: 1.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
              />
            ))}
        </svg>

        {/* Shutter flash on lock */}
        {locked && (
          <motion.div
            initial={{ opacity: 0.55 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="pointer-events-none absolute inset-0 bg-ink"
            aria-hidden
          />
        )}
      </div>

      <figcaption className="mt-3 flex items-center justify-between border-t border-rule pt-3">
        <span className="readout">
          hands {readout.hands} · rect {readout.rect}
        </span>
        <span
          className={`readout transition-colors ${locked ? "text-lock" : ""}`}
        >
          {readout.state}
        </span>
      </figcaption>
    </figure>
  );
}
