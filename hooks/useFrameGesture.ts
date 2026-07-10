"use client";

import { useEffect, useRef, useState } from "react";
import type { HandFrame, RectangleDetection } from "@/types";
import { detectRectangle } from "@/lib/gesture";

const STABILITY_MS = 2000; // rectangle must be held this long
const GRACE_MS = 350; // brief tracking dropouts don't reset progress

export interface FrameGestureState {
  /** Latest rectangle detection (also exposed via ref for canvas overlays). */
  detection: RectangleDetection;
  /** 0..1 progress toward the stability requirement. */
  holdProgress: number;
  /** Fires once when the rectangle has been held for STABILITY_MS. */
  armed: boolean;
  handCount: number;
}

/**
 * Watches the live hand landmarks for the two-hand rectangle gesture and
 * requires it to stay stable for 2 seconds before arming the capture —
 * accidental flickers of a rectangle-ish pose are ignored.
 */
export function useFrameGesture(
  frameRef: React.MutableRefObject<HandFrame>,
  active: boolean
): FrameGestureState & {
  detectionRef: React.MutableRefObject<RectangleDetection>;
  disarm: () => void;
} {
  const [state, setState] = useState<FrameGestureState>({
    detection: { detected: false, corners: null, score: 0 },
    holdProgress: 0,
    armed: false,
    handCount: 0,
  });
  const detectionRef = useRef<RectangleDetection>({
    detected: false,
    corners: null,
    score: 0,
  });
  const armedRef = useRef(false);

  const disarm = () => {
    armedRef.current = false;
    setState((s) => ({ ...s, armed: false, holdProgress: 0 }));
  };

  useEffect(() => {
    if (!active) return;

    let rafId = 0;
    let holdStart: number | null = null;
    let lastSeen = 0;
    let lastUiUpdate = 0;

    const loop = (now: number) => {
      const frame = frameRef.current;
      const detection = detectRectangle(frame);
      detectionRef.current = detection;

      if (detection.detected) {
        if (holdStart === null) holdStart = now;
        lastSeen = now;
      } else if (holdStart !== null && now - lastSeen > GRACE_MS) {
        holdStart = null; // lost the frame for too long → reset
      }

      const progress = holdStart
        ? Math.min(1, (now - holdStart) / STABILITY_MS)
        : 0;

      if (progress >= 1 && !armedRef.current) {
        armedRef.current = true;
        setState({
          detection,
          holdProgress: 1,
          armed: true,
          handCount: frame.hands.length,
        });
      } else if (now - lastUiUpdate > 80) {
        // Throttle React updates; the canvas overlay reads refs directly.
        lastUiUpdate = now;
        setState((s) =>
          s.armed
            ? s
            : {
                detection,
                holdProgress: progress,
                armed: false,
                handCount: frame.hands.length,
              }
        );
      }

      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(rafId);
  }, [active, frameRef]);

  return { ...state, detectionRef, disarm };
}
