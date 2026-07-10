"use client";

import { motion } from "framer-motion";
import { cn } from "@/utils/cn";
import { sound } from "@/services/sound";

type ButtonProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
> & {
  /** primary: ink fill · outline: hairline · quiet: text only · inverse: for the dark viewfinder */
  variant?: "primary" | "outline" | "quiet" | "inverse";
  size?: "sm" | "md" | "lg";
};

/**
 * The only button in the app. No gradients, no glow — weight and a single
 * hairline do the work. Cobalt is reserved for focus rings, since focus is
 * the one state the interface must never hide.
 */
export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  onClick,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ y: 0, scale: 0.985 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      onClick={(e) => {
        sound.play("click");
        onClick?.(e);
      }}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md font-medium outline-none transition-colors",
        "focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
        "disabled:pointer-events-none disabled:opacity-40",
        size === "lg" && "h-12 px-6 text-[15px]",
        size === "md" && "h-10 px-4 text-sm",
        size === "sm" && "h-8 px-3 text-[13px]",
        variant === "primary" && "bg-ink text-paper hover:bg-ink/90",
        variant === "outline" &&
          "border border-rule bg-surface text-ink hover:border-ink/40",
        variant === "quiet" && "text-graphite hover:bg-ink/[0.04] hover:text-ink",
        variant === "inverse" &&
          "border border-white/20 bg-white/5 text-white backdrop-blur-sm hover:bg-white/10 focus-visible:ring-offset-viewfinder",
        className
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}
