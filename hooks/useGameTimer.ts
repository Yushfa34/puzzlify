"use client";

import { useEffect, useState } from "react";
import { useGameStore } from "@/store/useGameStore";

/**
 * Elapsed game time in milliseconds, ticking while the phase is "playing"
 * and frozen at the final value once solved.
 */
export function useGameTimer(): number {
  const phase = useGameStore((s) => s.phase);
  const startedAt = useGameStore((s) => s.startedAt);
  const finishedAt = useGameStore((s) => s.finishedAt);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!startedAt) {
      setElapsed(0);
      return;
    }
    if (phase === "solved" && finishedAt) {
      setElapsed(finishedAt - startedAt);
      return;
    }
    if (phase !== "playing") return;

    const id = setInterval(() => setElapsed(Date.now() - startedAt), 250);
    return () => clearInterval(id);
  }, [phase, startedAt, finishedAt]);

  return elapsed;
}
