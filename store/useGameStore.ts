"use client";

import { create } from "zustand";
import type { GamePhase, GridSize, Tile } from "@/types";
import { isSolved, shuffleTiles, sliceImage, swapTiles } from "@/lib/puzzle";

interface GameState {
  phase: GamePhase;
  sourceImage: string | null;
  tiles: Tile[];
  gridSize: GridSize;
  moves: number;
  startedAt: number | null;
  finishedAt: number | null;

  setPhase: (phase: GamePhase) => void;
  /** Build the puzzle from a captured photo, shuffle it, start the clock. */
  startPuzzle: (image: string, gridSize: GridSize) => Promise<void>;
  /** Swap two tiles by id; increments moves and checks the win condition. */
  moveTile: (idA: number, idB: number) => void;
  /** Re-shuffle the same photo and reset stats. */
  restart: () => void;
  /** Full reset back to the landing state. */
  reset: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  phase: "idle",
  sourceImage: null,
  tiles: [],
  gridSize: 3,
  moves: 0,
  startedAt: null,
  finishedAt: null,

  setPhase: (phase) => set({ phase }),

  startPuzzle: async (image, gridSize) => {
    set({ phase: "captured", sourceImage: image, gridSize });
    const sliced = await sliceImage(image, gridSize);
    set({
      tiles: shuffleTiles(sliced),
      moves: 0,
      startedAt: Date.now(),
      finishedAt: null,
      phase: "playing",
    });
  },

  moveTile: (idA, idB) => {
    const { tiles, moves, phase } = get();
    if (phase !== "playing" || idA === idB) return;
    const next = swapTiles(tiles, idA, idB);
    if (next === tiles) return;
    const solved = isSolved(next);
    set({
      tiles: next,
      moves: moves + 1,
      ...(solved ? { phase: "solved" as GamePhase, finishedAt: Date.now() } : {}),
    });
  },

  restart: () => {
    const { tiles } = get();
    set({
      tiles: shuffleTiles(tiles),
      moves: 0,
      startedAt: Date.now(),
      finishedAt: null,
      phase: "playing",
    });
  },

  reset: () =>
    set({
      phase: "idle",
      sourceImage: null,
      tiles: [],
      moves: 0,
      startedAt: null,
      finishedAt: null,
    }),
}));
