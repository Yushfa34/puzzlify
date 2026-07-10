"use client";

/**
 * Viewfinder chrome: barely-there thirds and true crop marks in the corners.
 * Nothing here is decorative — it's the same furniture a camera shows you.
 */
export function FrameGuide() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="absolute inset-x-0 top-1/3 h-px bg-white/[0.08]" />
      <div className="absolute inset-x-0 top-2/3 h-px bg-white/[0.08]" />
      <div className="absolute inset-y-0 left-1/3 w-px bg-white/[0.08]" />
      <div className="absolute inset-y-0 left-2/3 w-px bg-white/[0.08]" />

      {[
        "left-8 top-8 border-l border-t",
        "right-8 top-8 border-r border-t",
        "left-8 bottom-8 border-l border-b",
        "right-8 bottom-8 border-r border-b",
      ].map((cls) => (
        <span key={cls} className={`absolute h-8 w-8 border-white/45 ${cls}`} />
      ))}
    </div>
  );
}
