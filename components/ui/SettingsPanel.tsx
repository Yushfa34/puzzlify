"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";
import {
  RESOLUTIONS,
  useSettingsStore,
  type CameraResolution,
} from "@/store/useSettingsStore";
import { sound } from "@/services/sound";
import type { GridSize } from "@/types";

const settingsSchema = z.object({
  gridSize: z.union([z.literal(3), z.literal(4), z.literal(5), z.literal(6)]),
  cameraResolution: z.enum(["sd", "hd", "fhd"]),
  soundEnabled: z.boolean(),
  mirrorCamera: z.boolean(),
  darkMode: z.boolean(),
  animationsEnabled: z.boolean(),
  highContrast: z.boolean(),
});

type SettingsForm = z.infer<typeof settingsSchema>;

const GRIDS: { value: GridSize; label: string }[] = [
  { value: 3, label: "3×3" },
  { value: 4, label: "4×4" },
  { value: 5, label: "5×5" },
  { value: 6, label: "6×6" },
];

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

/** Settings as a spec sheet: hairline rows, mono labels, no chrome. */
export function SettingsPanel({ open, onClose }: SettingsPanelProps) {
  const store = useSettingsStore();

  const defaults = (): SettingsForm => ({
    gridSize: store.gridSize,
    cameraResolution: store.cameraResolution,
    soundEnabled: store.soundEnabled,
    mirrorCamera: store.mirrorCamera,
    darkMode: store.darkMode,
    animationsEnabled: store.animationsEnabled,
    highContrast: store.highContrast,
  });

  const { register, handleSubmit, setValue, watch, reset } = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    defaultValues: defaults(),
  });

  useEffect(() => {
    if (open) reset(defaults());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const values = watch();

  const onSubmit = (data: SettingsForm) => {
    store.setGridSize(data.gridSize);
    store.setCameraResolution(data.cameraResolution);
    store.setSoundEnabled(data.soundEnabled);
    store.setMirrorCamera(data.mirrorCamera);
    store.setDarkMode(data.darkMode);
    store.setAnimationsEnabled(data.animationsEnabled);
    store.setHighContrast(data.highContrast);
    sound.setMuted(!data.soundEnabled);
    toast.success("Settings saved");
    onClose();
  };

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-ink/20"
            aria-hidden
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[380px] flex-col border-l border-rule bg-surface"
            role="dialog"
            aria-modal="true"
            aria-label="Settings"
          >
            <div className="flex items-center justify-between border-b border-rule px-6 py-4">
              <h2 className="readout text-ink">settings</h2>
              <button
                onClick={onClose}
                aria-label="Close settings"
                className="rounded p-1.5 text-graphite outline-none transition hover:bg-ink/[0.05] hover:text-ink focus-visible:ring-2 focus-visible:ring-cobalt"
              >
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-1 flex-col overflow-y-auto"
            >
              <fieldset className="border-b border-rule px-6 py-6">
                <legend className="readout mb-4">difficulty</legend>
                <div className="grid grid-cols-4 gap-px border border-rule bg-rule">
                  {GRIDS.map((g) => (
                    <button
                      type="button"
                      key={g.value}
                      onClick={() => setValue("gridSize", g.value)}
                      aria-pressed={values.gridSize === g.value}
                      className={`bg-surface py-2.5 font-mono text-[12px] outline-none transition focus-visible:ring-2 focus-visible:ring-cobalt ${
                        values.gridSize === g.value
                          ? "bg-ink text-paper"
                          : "text-graphite hover:text-ink"
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="border-b border-rule px-6 py-6">
                <legend className="readout mb-4">camera resolution</legend>
                <select
                  {...register("cameraResolution")}
                  className="w-full border border-rule bg-surface px-3 py-2.5 font-mono text-[12px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
                >
                  {(Object.keys(RESOLUTIONS) as CameraResolution[]).map((key) => (
                    <option key={key} value={key}>
                      {RESOLUTIONS[key].label}
                    </option>
                  ))}
                </select>
              </fieldset>

              <fieldset className="divide-y divide-rule px-6 py-2">
                <legend className="readout pt-4">experience</legend>
                <div className="pt-2">
                  <Toggle
                    id="sound"
                    label="Sound effects"
                    checked={values.soundEnabled}
                    onChange={(v) => setValue("soundEnabled", v)}
                  />
                </div>
                <Toggle
                  id="mirror"
                  label="Mirror camera"
                  checked={values.mirrorCamera}
                  onChange={(v) => setValue("mirrorCamera", v)}
                />
                <Toggle
                  id="animations"
                  label="Animations"
                  checked={values.animationsEnabled}
                  onChange={(v) => setValue("animationsEnabled", v)}
                />
                <Toggle
                  id="contrast"
                  label="High contrast"
                  checked={values.highContrast}
                  onChange={(v) => setValue("highContrast", v)}
                />
                <Toggle
                  id="dark"
                  label="Dark mode"
                  checked={values.darkMode}
                  onChange={(v) => setValue("darkMode", v)}
                />
              </fieldset>

              <div className="mt-auto border-t border-rule p-6">
                <Button type="submit" className="w-full">
                  Save changes
                </Button>
              </div>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
