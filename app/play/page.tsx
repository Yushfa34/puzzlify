"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { CameraStage } from "@/components/camera/CameraStage";
import { PuzzleBoard } from "@/components/puzzle/PuzzleBoard";
import { GameHUD } from "@/components/puzzle/GameHUD";
import { VictoryScreen } from "@/components/puzzle/VictoryScreen";
import { useGameStore } from "@/store/useGameStore";
import { useSettingsStore } from "@/store/useSettingsStore";

/**
 * The whole loop lives here: camera → countdown → capture → puzzle → result.
 * Phases come from the game store; this route only decides what to show.
 */
export default function PlayPage() {
  const router = useRouter();
  const phase = useGameStore((s) => s.phase);
  const setPhase = useGameStore((s) => s.setPhase);
  const startPuzzle = useGameStore((s) => s.startPuzzle);
  const reset = useGameStore((s) => s.reset);
  const gridSize = useSettingsStore((s) => s.gridSize);

  useEffect(() => {
    setPhase("camera");
    return () => reset();
  }, [setPhase, reset]);

  const handleCapture = useCallback(
    async (image: string) => {
      try {
        await startPuzzle(image, gridSize);
      } catch {
        toast.error("Couldn't cut that photo into tiles. Try another shot.");
        setPhase("camera");
      }
    },
    [startPuzzle, gridSize, setPhase]
  );

  const backToCamera = useCallback(() => setPhase("camera"), [setPhase]);
  const exit = useCallback(() => {
    reset();
    router.push("/");
  }, [reset, router]);

  return (
    <main className="h-screen w-screen overflow-hidden bg-paper">
      <AnimatePresence mode="wait">
        {(phase === "camera" || phase === "countdown") && (
          <motion.div
            key="camera"
            className="h-full w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <CameraStage onCapture={handleCapture} onExit={exit} />
          </motion.div>
        )}

        {phase === "captured" && (
          <motion.div
            key="building"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex h-full w-full flex-col items-center justify-center gap-5"
          >
            <div className="h-px w-40 overflow-hidden bg-rule">
              <motion.div
                className="h-full w-1/3 bg-ink"
                animate={{ x: ["-100%", "300%"] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
            <p className="readout" role="status">
              cutting tiles
            </p>
          </motion.div>
        )}

        {phase === "playing" && (
          <motion.div
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex h-full w-full flex-col items-center justify-center gap-6 p-6"
          >
            <GameHUD onCaptureAgain={backToCamera} onExit={exit} />
            <PuzzleBoard />
            <p className="readout normal-case tracking-normal">
              Drag a piece onto another to swap · Tab to a piece, Enter to pick and place
            </p>
          </motion.div>
        )}

        {phase === "solved" && (
          <motion.div
            key="solved"
            className="h-full w-full overflow-y-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <VictoryScreen onPlayAgain={backToCamera} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
