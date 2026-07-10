"use client";

import { useEffect } from "react";
import { useSettingsStore } from "@/store/useSettingsStore";
import { sound } from "@/services/sound";

/**
 * Applies user settings to the document root as classes. Light "paper" is the
 * default theme, so the `dark` class is additive rather than the other way
 * around.
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const darkMode = useSettingsStore((s) => s.darkMode);
  const highContrast = useSettingsStore((s) => s.highContrast);
  const animationsEnabled = useSettingsStore((s) => s.animationsEnabled);
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", darkMode);
    root.classList.toggle("hc", highContrast);
    root.classList.toggle("no-anim", !animationsEnabled);
  }, [darkMode, highContrast, animationsEnabled]);

  useEffect(() => {
    sound.setMuted(!soundEnabled);
  }, [soundEnabled]);

  return <>{children}</>;
}
