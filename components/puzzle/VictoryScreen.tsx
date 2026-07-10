"use client";

import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Download, RotateCcw, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { CropBrackets } from "@/components/ui/CropBrackets";
import { Confetti } from "@/components/puzzle/Confetti";
import { useGameStore } from "@/store/useGameStore";
import { formatTime, computeStars } from "@/utils/format";
import { downloadDataUrl } from "@/lib/capture";
import { sound } from "@/services/sound";

interface VictoryScreenProps {
  onPlayAgain: () => void;
}

/**
 * The result reads as a photograph's data sheet: the print, then its exposure
 * details. Stars are drawn as filled squares — a rating in the interface's own
 * vocabulary rather than a borrowed icon.
 */
export function VictoryScreen({ onPlayAgain }: VictoryScreenProps) {
  const sourceImage = useGameStore((s) => s.sourceImage);
  const moves = useGameStore((s) => s.moves);
  const tiles = useGameStore((s) => s.tiles);
  const startedAt = useGameStore((s) => s.startedAt);
  const finishedAt = useGameStore((s) => s.finishedAt);

  const timeMs = startedAt && finishedAt ? finishedAt - startedAt : 0;
  const stars = useMemo(() => computeStars(moves, tiles.length), [moves, tiles.length]);
  const efficiency = useMemo(() => {
    const optimal = Math.max(1, tiles.length - 1);
    return Math.min(100, Math.round((optimal / Math.max(optimal, moves)) * 100));
  }, [moves, tiles.length]);

  useEffect(() => {
    sound.play("victory");
  }, []);

  const share = async () => {
    const text = `Solved my Puzzlify puzzle in ${formatTime(timeMs)} and ${moves} moves.`;
    try {
      if (navigator.share) await navigator.share({ title: "Puzzlify", text });
      else {
        await navigator.clipboard.writeText(text);
        toast.success("Result copied to clipboard");
      }
    } catch {
      /* share sheet dismissed */
    }
  };

  const stats: [string, string][] = [
    ["time", formatTime(timeMs)],
    ["moves", String(moves)],
    ["efficiency", `${efficiency}%`],
  ];

  return (
    <div className="flex min-h-full w-full items-center justify-center bg-paper px-6 py-16">
      <Confetti />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-xl"
      >
        <div className="flex items-baseline justify-between">
          <p className="readout text-lock">in focus</p>
          <div className="flex gap-1" aria-label={`${stars} of 3 stars`}>
            {[1, 2, 3].map((s) => (
              <motion.span
                key={s}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.25 + s * 0.1, duration: 0.3 }}
                className={`h-2 w-2 ${s <= stars ? "bg-ink" : "border border-rule"}`}
                aria-hidden
              />
            ))}
          </div>
        </div>

        <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.04em] md:text-5xl">
          You resolved.
        </h1>

        {sourceImage && (
          <div className="relative mt-8 border border-rule bg-surface p-3">
            <CropBrackets size={16} locked animate className="m-1 text-lock" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sourceImage}
              alt="The photo you captured, now fully solved"
              className="mx-auto max-h-[46vh] w-auto"
            />
          </div>
        )}

        <dl className="mt-px grid grid-cols-3 gap-px border border-rule bg-rule">
          {stats.map(([label, value]) => (
            <div key={label} className="bg-surface px-4 py-5">
              <dt className="readout">{label}</dt>
              <dd className="mt-2 font-display text-2xl font-semibold tabular-nums tracking-[-0.03em]">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" onClick={onPlayAgain}>
            <RotateCcw size={15} aria-hidden />
            Take another photo
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => sourceImage && downloadDataUrl(sourceImage, "puzzlify-photo.jpg")}
          >
            <Download size={15} aria-hidden />
            Download
          </Button>
          <Button size="lg" variant="outline" onClick={share}>
            <Share2 size={15} aria-hidden />
            Share
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
