"use client";

import { motion } from "framer-motion";

/**
 * A contact sheet. The three frames are numbered because they genuinely are
 * a sequence — you cannot solve before you capture — and the numbering is the
 * only decoration allowed to survive.
 */

const FRAMES = [
  {
    n: "01",
    title: "Frame the shot",
    body: "Both hands up. Thumbs and index fingers describe a rectangle, the way a director sizes up a scene.",
    art: (
      <g>
        <rect
          x="30"
          y="34"
          width="60"
          height="34"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <path
          d="M18 82 L24 60 L32 42 M24 60 L44 56"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M102 82 L96 60 L88 42 M96 60 L76 56"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    ),
  },
  {
    n: "02",
    title: "Hold for two seconds",
    body: "The brackets turn green when the model locks on. Stay still through 3–2–1 and the shutter fires itself.",
    art: (
      <g>
        {[
          [34, 30, 1, 1],
          [86, 30, -1, 1],
          [34, 72, 1, -1],
          [86, 72, -1, -1],
        ].map(([x, y, dx, dy], i) => (
          <path
            key={i}
            d={`M ${x + dx * 11} ${y} H ${x} V ${y + dy * 10}`}
            stroke="currentColor"
            strokeWidth="2.5"
            fill="none"
          />
        ))}
        <text
          x="60"
          y="59"
          textAnchor="middle"
          className="fill-current font-mono"
          fontSize="26"
        >
          3
        </text>
      </g>
    ),
  },
  {
    n: "03",
    title: "Pull yourself into focus",
    body: "Your photo is cut into tiles and shuffled. Misplaced pieces sit flat and grey. Every correct swap sharpens the picture.",
    art: (
      <g stroke="currentColor" strokeWidth="1.5" fill="none">
        {Array.from({ length: 9 }).map((_, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const solved = [0, 1, 3, 4].includes(i);
          return (
            <rect
              key={i}
              x={34 + col * 18}
              y={28 + row * 18}
              width="15"
              height="15"
              fillOpacity={solved ? 0.16 : 0}
              className={solved ? "fill-current" : undefined}
              strokeOpacity={solved ? 1 : 0.35}
            />
          );
        })}
      </g>
    ),
  },
];

export function Sequence() {
  return (
    <section
      id="how-it-works"
      className="mx-auto w-full max-w-6xl border-t border-rule px-6 py-20 md:px-10"
      aria-labelledby="sequence-heading"
    >
      <div className="mb-12 flex flex-wrap items-baseline justify-between gap-4">
        <h2
          id="sequence-heading"
          className="font-display text-3xl font-semibold tracking-[-0.03em] md:text-4xl"
        >
          Three moves, no buttons
        </h2>
        <p className="readout">how it works</p>
      </div>

      <ol className="grid gap-px border border-rule bg-rule md:grid-cols-3">
        {FRAMES.map((frame, i) => (
          <motion.li
            key={frame.n}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ delay: i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="bg-surface p-7"
          >
            <span className="readout">{frame.n}</span>
            <div className="my-6 flex h-28 items-center justify-center text-ink">
              <svg viewBox="0 0 120 100" className="h-full">
                {frame.art}
              </svg>
            </div>
            <h3 className="font-display text-lg font-semibold tracking-[-0.02em]">
              {frame.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-graphite">
              {frame.body}
            </p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
