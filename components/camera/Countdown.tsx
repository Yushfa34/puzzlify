"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { sound } from "@/services/sound";

interface CountdownProps {
  /** Fires after 3..2..1 completes and the flash begins. */
  onComplete: () => void;
}

/**
 * 3–2–1 in the readout typeface, thin and enormous. The old version glowed;
 * this one just counts, because a camera counting down does not celebrate.
 */
export function Countdown({ onComplete }: CountdownProps) {
  const [count, setCount] = useState(3);
  const [flash, setFlash] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    if (count > 0) sound.play("tick");
    if (count === 0) {
      if (!completedRef.current) {
        completedRef.current = true;
        setFlash(true);
        sound.play("shutter");
        const t = setTimeout(onComplete, 120);
        return () => clearTimeout(t);
      }
      return;
    }
    const t = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [count, onComplete]);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      <AnimatePresence mode="popLayout">
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ opacity: 0, scale: 1.25 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="font-mono text-[10rem] font-normal leading-none text-white tabular-nums"
            aria-live="assertive"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>

      {flash && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          className="absolute inset-0 bg-white"
          aria-hidden
        />
      )}
    </div>
  );
}
