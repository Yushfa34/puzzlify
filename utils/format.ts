/** Format milliseconds as m:ss for the HUD and results screen. */
export function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/** Star rating based on moves relative to the minimum possible. */
export function computeStars(moves: number, tileCount: number): 1 | 2 | 3 {
  // A swap puzzle of n tiles is solvable in at most n-1 swaps.
  const optimal = tileCount - 1;
  if (moves <= optimal * 1.5) return 3;
  if (moves <= optimal * 2.5) return 2;
  return 1;
}
