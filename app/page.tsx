"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Settings2 } from "lucide-react";
import { HeroDiagram } from "@/components/landing/HeroDiagram";
import { Sequence } from "@/components/landing/Sequence";
import { SettingsPanel } from "@/components/ui/SettingsPanel";
import { Button } from "@/components/ui/Button";
import { useSettingsStore } from "@/store/useSettingsStore";

const rise = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.08 * i, duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export default function LandingPage() {
  const router = useRouter();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const gridSize = useSettingsStore((s) => s.gridSize);

  return (
    <main className="min-h-screen bg-paper">
      {/* Status rail — the interface introduces itself the way a camera does. */}
      <header className="sticky top-0 z-30 border-b border-rule bg-paper/85 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5 md:px-10">
          <span className="readout text-ink">puzzlify</span>
          <div className="flex items-center gap-5">
            <span className="readout hidden sm:inline">
              grid {gridSize}×{gridSize}
            </span>
            <button
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
              className="rounded p-1.5 text-graphite outline-none transition hover:bg-ink/[0.05] hover:text-ink focus-visible:ring-2 focus-visible:ring-cobalt"
            >
              <Settings2 size={17} />
            </button>
          </div>
        </div>
      </header>

      {/* Hero — asymmetric: the claim on the left, the evidence on the right. */}
      <section className="mx-auto grid max-w-6xl items-center gap-16 px-6 py-20 md:grid-cols-[1.05fr_0.95fr] md:px-10 md:py-28">
        <div>
          <motion.p custom={0} variants={rise} initial="hidden" animate="show" className="readout">
            webcam · mediapipe · no upload
          </motion.p>

          <motion.h1
            custom={1}
            variants={rise}
            initial="hidden"
            animate="show"
            className="mt-5 font-display text-[3.25rem] font-semibold leading-[0.95] tracking-[-0.045em] md:text-[4.75rem]"
          >
            Your hands
            <br />
            are the shutter.
          </motion.h1>

          <motion.p
            custom={2}
            variants={rise}
            initial="hidden"
            animate="show"
            className="mt-6 max-w-md text-[15px] leading-relaxed text-graphite"
          >
            Make a rectangle with both hands. The camera reads the gesture, fires
            on its own, and cuts the photo into tiles. Then you put yourself back
            together.
          </motion.p>

          <motion.div
            custom={3}
            variants={rise}
            initial="hidden"
            animate="show"
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <Button size="lg" onClick={() => router.push("/play")}>
              Open the camera
              <ArrowRight size={16} aria-hidden />
            </Button>
            <a
              href="#how-it-works"
              className="inline-flex h-12 items-center justify-center rounded-md border border-rule bg-surface px-6 text-[15px] font-medium text-ink outline-none transition-colors hover:border-ink/40 focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            >
              See how it works
            </a>
          </motion.div>

          <motion.dl
            custom={4}
            variants={rise}
            initial="hidden"
            animate="show"
            className="mt-14 grid max-w-md grid-cols-3 border-t border-rule pt-5"
          >
            {[
              ["21", "landmarks / hand"],
              ["2.0s", "lock window"],
              ["0", "bytes uploaded"],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-2xl font-semibold tracking-[-0.03em]">
                  {value}
                </dd>
                <p className="mt-1 font-mono text-[11px] text-graphite">{label}</p>
              </div>
            ))}
          </motion.dl>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.25, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <HeroDiagram />
        </motion.div>
      </section>

      <Sequence />

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-8 md:flex-row md:items-center md:justify-between md:px-10">
          <p className="font-mono text-[11px] text-graphite">
            Photos are processed on-device and never leave your browser.
          </p>
          <nav className="flex items-center gap-6" aria-label="Footer">
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="readout rounded outline-none transition hover:text-ink focus-visible:ring-2 focus-visible:ring-cobalt"
            >
              GitHub
            </a>
            <a
              href="https://ai.google.dev/edge/mediapipe"
              target="_blank"
              rel="noreferrer"
              className="readout rounded outline-none transition hover:text-ink focus-visible:ring-2 focus-visible:ring-cobalt"
            >
              Credits
            </a>
            <span className="readout">© {new Date().getFullYear()}</span>
          </nav>
        </div>
      </footer>

      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </main>
  );
}
