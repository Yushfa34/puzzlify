"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { GridSize } from "@/types";

export type CameraResolution = "sd" | "hd" | "fhd";

interface SettingsState {
  gridSize: GridSize;
  soundEnabled: boolean;
  mirrorCamera: boolean;
  darkMode: boolean;
  animationsEnabled: boolean;
  highContrast: boolean;
  cameraResolution: CameraResolution;

  setGridSize: (size: GridSize) => void;
  setSoundEnabled: (v: boolean) => void;
  setMirrorCamera: (v: boolean) => void;
  setDarkMode: (v: boolean) => void;
  setAnimationsEnabled: (v: boolean) => void;
  setHighContrast: (v: boolean) => void;
  setCameraResolution: (r: CameraResolution) => void;
}

export const RESOLUTIONS: Record<CameraResolution, { width: number; height: number; label: string }> = {
  sd: { width: 640, height: 480, label: "SD · 640×480" },
  hd: { width: 1280, height: 720, label: "HD · 1280×720" },
  fhd: { width: 1920, height: 1080, label: "Full HD · 1920×1080" },
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      gridSize: 3,
      soundEnabled: true,
      mirrorCamera: true,
      darkMode: false,
      animationsEnabled: true,
      highContrast: false,
      cameraResolution: "hd",

      setGridSize: (gridSize) => set({ gridSize }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setMirrorCamera: (mirrorCamera) => set({ mirrorCamera }),
      setDarkMode: (darkMode) => set({ darkMode }),
      setAnimationsEnabled: (animationsEnabled) => set({ animationsEnabled }),
      setHighContrast: (highContrast) => set({ highContrast }),
      setCameraResolution: (cameraResolution) => set({ cameraResolution }),
    }),
    { name: "puzzlify-settings-v2" }
  )
);
