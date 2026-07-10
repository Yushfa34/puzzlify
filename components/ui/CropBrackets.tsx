"use client";

import { motion } from "framer-motion";
import { cn } from "@/utils/cn";

interface CropBracketsProps {
  /** Bracket arm length in px. */
  size?: number;
  /** Draw closed (locked) or slightly open. */
  locked?: boolean;
  className?: string;
  /** Animate the arms inward on mount. */
  animate?: boolean;
}

/**
 * The app's recurring motif: four corner brackets, exactly like the crop
 * marks a camera draws around a focus target. Used on the hero, the captured
 * photo, and the viewfinder itself, so the same shape means "this is the
 * frame" everywhere it appears.
 */
export function CropBrackets({
  size = 22,
  locked = false,
  className,
  animate = false,
}: CropBracketsProps) {
  const corners = [
    { pos: "left-0 top-0", border: "border-l border-t", from: { x: -6, y: -6 } },
    { pos: "right-0 top-0", border: "border-r border-t", from: { x: 6, y: -6 } },
    { pos: "left-0 bottom-0", border: "border-l border-b", from: { x: -6, y: 6 } },
    { pos: "right-0 bottom-0", border: "border-r border-b", from: { x: 6, y: 6 } },
  ];

  return (
    <div className={cn("pointer-events-none absolute inset-0", className)} aria-hidden>
      {corners.map((c) => (
        <motion.span
          key={c.pos}
          initial={animate ? { opacity: 0, ...c.from } : false}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          style={{ width: size, height: size }}
          className={cn(
            "absolute transition-colors duration-300",
            c.pos,
            c.border,
            locked ? "border-lock" : "border-current"
          )}
        />
      ))}
    </div>
  );
}
