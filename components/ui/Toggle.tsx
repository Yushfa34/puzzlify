"use client";

import { cn } from "@/utils/cn";

interface ToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  id: string;
}

/** A switch built from the same hairline vocabulary as everything else. */
export function Toggle({ checked, onChange, label, id }: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <label htmlFor={id} className="cursor-pointer text-sm text-ink">
        {label}
      </label>
      <button
        id={id}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full border transition-colors outline-none",
          "focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
          checked ? "border-ink bg-ink" : "border-rule bg-transparent"
        )}
      >
        <span
          className={cn(
            "absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full transition-transform",
            checked ? "translate-x-[18px] bg-paper" : "translate-x-[3px] bg-graphite"
          )}
        />
      </button>
    </div>
  );
}
