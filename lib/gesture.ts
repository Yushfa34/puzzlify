import type { HandFrame, Landmark, RectangleDetection } from "@/types";

/**
 * MediaPipe Hands landmark indices we care about.
 * https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker
 */
export const LM = {
  WRIST: 0,
  THUMB_TIP: 4,
  INDEX_MCP: 5,
  INDEX_TIP: 8,
  MIDDLE_TIP: 12,
  RING_TIP: 16,
  PINKY_TIP: 20,
} as const;

const MIN_CONFIDENCE = 0.6;

function dist(a: Landmark, b: Landmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Thumb tip close to index tip → pinch. Scale by hand size for robustness. */
export function isPinching(hand: Landmark[]): boolean {
  const handScale = dist(hand[LM.WRIST], hand[LM.INDEX_MCP]);
  if (handScale === 0) return false;
  return dist(hand[LM.THUMB_TIP], hand[LM.INDEX_TIP]) / handScale < 0.35;
}

/** All four finger tips far from the wrist → open palm. */
export function isOpenPalm(hand: Landmark[]): boolean {
  const handScale = dist(hand[LM.WRIST], hand[LM.INDEX_MCP]);
  if (handScale === 0) return false;
  const tips = [LM.INDEX_TIP, LM.MIDDLE_TIP, LM.RING_TIP, LM.PINKY_TIP];
  return tips.every((t) => dist(hand[LM.WRIST], hand[t]) / handScale > 1.5);
}

/**
 * Detect the "photo frame" gesture: two hands forming a rectangle with
 * thumbs and index fingers (the classic movie-director frame).
 *
 * The four corners of the polygon are taken as:
 *   hand A index tip, hand B index tip, hand B thumb tip, hand A thumb tip.
 * We then score how rectangular that quadrilateral is by checking:
 *   1. It has meaningful area (hands aren't collapsed together).
 *   2. Opposite sides have similar lengths.
 *   3. The diagonals have similar lengths (a parallelogram with equal
 *      diagonals is a rectangle).
 */
export function detectRectangle(frame: HandFrame): RectangleDetection {
  const none: RectangleDetection = { detected: false, corners: null, score: 0 };

  if (frame.hands.length < 2) return none;
  if (frame.confidences.some((c) => c < MIN_CONFIDENCE)) return none;

  const [a, b] = frame.hands;
  const pts = [a[LM.INDEX_TIP], b[LM.INDEX_TIP], b[LM.THUMB_TIP], a[LM.THUMB_TIP]];

  const corners = orderCorners(pts);
  const [tl, tr, br, bl] = corners;

  const top = dist(tl, tr);
  const bottom = dist(bl, br);
  const left = dist(tl, bl);
  const right = dist(tr, br);
  const d1 = dist(tl, br);
  const d2 = dist(tr, bl);

  const area = polygonArea(corners);
  if (area < 0.02) return none; // too small — probably not intentional

  const sideRatioH = ratio(top, bottom);
  const sideRatioV = ratio(left, right);
  const diagRatio = ratio(d1, d2);

  // Each ratio is 1 for a perfect rectangle; map to a 0..1 score.
  const score =
    clamp01(1 - (1 - sideRatioH) * 2) *
    clamp01(1 - (1 - sideRatioV) * 2) *
    clamp01(1 - (1 - diagRatio) * 3);

  const detected = score > 0.45;
  return { detected, corners: detected ? corners : null, score };
}

/** Order 4 points as TL, TR, BR, BL by angle around their centroid. */
function orderCorners(
  pts: Landmark[]
): [Landmark, Landmark, Landmark, Landmark] {
  const cx = pts.reduce((s, p) => s + p.x, 0) / 4;
  const cy = pts.reduce((s, p) => s + p.y, 0) / 4;
  const sorted = [...pts].sort(
    (p, q) => Math.atan2(p.y - cy, p.x - cx) - Math.atan2(q.y - cy, q.x - cx)
  );
  // atan2 order starting from -π: left-ish first. Rotate so index 0 is TL
  // (smallest x + y sum).
  let start = 0;
  let best = Infinity;
  sorted.forEach((p, i) => {
    if (p.x + p.y < best) {
      best = p.x + p.y;
      start = i;
    }
  });
  const rotated = [...sorted.slice(start), ...sorted.slice(0, start)];
  return rotated as [Landmark, Landmark, Landmark, Landmark];
}

function polygonArea(pts: Landmark[]): number {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    area += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
  }
  return Math.abs(area / 2);
}

function ratio(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.min(a, b) / Math.max(a, b);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}
