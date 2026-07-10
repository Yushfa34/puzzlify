"use client";

import { useEffect, useRef } from "react";
import type { HandFrame, RectangleDetection } from "@/types";

/** MediaPipe hand connection pairs for skeleton rendering. */
const CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],        // thumb
  [0, 5], [5, 6], [6, 7], [7, 8],        // index
  [5, 9], [9, 10], [10, 11], [11, 12],   // middle
  [9, 13], [13, 14], [14, 15], [15, 16], // ring
  [13, 17], [17, 18], [18, 19], [19, 20],// pinky
  [0, 17],                               // palm edge
];

/** Signal colors, matched to the CSS tokens. */
const COBALT = "#5C74FF";
const LOCK = "#22C55E";

/** Draw a short arm from corner `p` toward neighbour `q`. */
function drawTick(
  ctx: CanvasRenderingContext2D,
  p: { x: number; y: number },
  q: { x: number; y: number },
  arm: number
) {
  const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  const ux = (q.x - p.x) / len;
  const uy = (q.y - p.y) / len;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(p.x + ux * Math.min(arm, len * 0.4), p.y + uy * Math.min(arm, len * 0.4));
  ctx.stroke();
}

interface HandOverlayProps {
  frameRef: React.MutableRefObject<HandFrame>;
  detectionRef: React.MutableRefObject<RectangleDetection>;
  mirrored: boolean;
  /** Ref the parent updates with hold progress (0..1), read each frame. */
  progressRef: React.MutableRefObject<number>;
}

/**
 * Full-screen canvas that renders the live hand skeleton, the detected
 * rectangle (green once locked), and a progress ring at its center while
 * the player holds the pose. Runs entirely off React's render cycle at 60fps.
 */
export function HandOverlay({
  frameRef,
  detectionRef,
  mirrored,
  progressRef,
}: HandOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const toX = (x: number) =>
      (mirrored ? 1 - x : x) * canvas.clientWidth;
    const toY = (y: number) => y * canvas.clientHeight;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

      const frame = frameRef.current;
      const detection = detectionRef.current;
      const progress = progressRef.current ?? 0;

      // Hand skeletons
      for (const hand of frame.hands) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.lineCap = "round";
        for (const [a, b] of CONNECTIONS) {
          ctx.beginPath();
          ctx.moveTo(toX(hand[a].x), toY(hand[a].y));
          ctx.lineTo(toX(hand[b].x), toY(hand[b].y));
          ctx.stroke();
        }
        for (const lm of hand) {
          ctx.beginPath();
          ctx.arc(toX(lm.x), toY(lm.y), 2.5, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
          ctx.fill();
        }
      }

      // Rectangle frame + progress ring
      if (detection.detected && detection.corners) {
        const pts = detection.corners.map((c) => ({ x: toX(c.x), y: toY(c.y) }));
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < 4; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.closePath();
        // Cobalt while tracking, focus-lock green once the hold completes —
        // the same language a camera uses when autofocus catches.
        ctx.strokeStyle = progress >= 1 ? LOCK : COBALT;
        ctx.lineWidth = 2;
        ctx.setLineDash(progress >= 1 ? [] : [6, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Corner ticks, drawn only on lock.
        if (progress >= 1) {
          ctx.lineWidth = 3;
          const arm = 18;
          for (let i = 0; i < 4; i++) {
            const p = pts[i];
            const prev = pts[(i + 3) % 4];
            const next = pts[(i + 1) % 4];
            drawTick(ctx, p, prev, arm);
            drawTick(ctx, p, next, arm);
          }
        }

        // Progress ring at the polygon centroid
        if (progress > 0 && progress < 1) {
          const cx = pts.reduce((s, p) => s + p.x, 0) / 4;
          const cy = pts.reduce((s, p) => s + p.y, 0) / 4;
          ctx.beginPath();
          ctx.arc(cx, cy, 22, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(255,255,255,0.18)";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, 22, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
          ctx.strokeStyle = COBALT;
          ctx.lineWidth = 2;
          ctx.lineCap = "butt";
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [frameRef, detectionRef, mirrored, progressRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
    />
  );
}
