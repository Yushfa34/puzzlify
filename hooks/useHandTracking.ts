"use client";

import { useEffect, useRef, useState } from "react";
import type { HandFrame } from "@/types";

const WASM_CDN =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

interface UseHandTrackingResult {
  /** Latest hand landmarks, updated every animation frame (mutable ref to avoid re-renders at 60fps). */
  frameRef: React.MutableRefObject<HandFrame>;
  /** True once the model has loaded and detection is running. */
  tracking: boolean;
  /** True while the model downloads/initializes. */
  loading: boolean;
  error: string | null;
}

const EMPTY_FRAME: HandFrame = { hands: [], handedness: [], confidences: [] };

/**
 * Lazily loads MediaPipe's HandLandmarker (WASM + model from CDN — the AI is
 * never in the main bundle) and runs detection against the provided video in
 * a requestAnimationFrame loop. Results are written into a ref so consumers
 * that render at 60fps (canvas overlays) can read without triggering React
 * re-renders; a lightweight `tracking` boolean covers UI state.
 */
export function useHandTracking(
  video: HTMLVideoElement | null,
  enabled: boolean
): UseHandTrackingResult {
  const frameRef = useRef<HandFrame>(EMPTY_FRAME);
  const [tracking, setTracking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || !video) return;

    let cancelled = false;
    let rafId = 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let landmarker: any = null;

    async function run() {
      setLoading(true);
      try {
        const { FilesetResolver, HandLandmarker } = await import(
          "@mediapipe/tasks-vision"
        );
        const fileset = await FilesetResolver.forVisionTasks(WASM_CDN);
        landmarker = await HandLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
        if (cancelled) return;
        setLoading(false);
        setTracking(true);

        let lastVideoTime = -1;
        const loop = () => {
          if (cancelled) return;
          if (video && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime;
            const result = landmarker.detectForVideo(video, performance.now());
            frameRef.current = {
              hands: result.landmarks ?? [],
              handedness: (result.handedness ?? []).map(
                (h: { categoryName: string }[]) => h[0]?.categoryName ?? ""
              ),
              confidences: (result.handedness ?? []).map(
                (h: { score: number }[]) => h[0]?.score ?? 0
              ),
            };
          }
          rafId = requestAnimationFrame(loop);
        };
        rafId = requestAnimationFrame(loop);
      } catch (err) {
        if (!cancelled) {
          setLoading(false);
          setError(
            "Hand tracking failed to load. Check your connection and refresh."
          );
          console.error("[Puzzlify] MediaPipe init failed:", err);
        }
      }
    }

    run();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      landmarker?.close?.();
      frameRef.current = EMPTY_FRAME;
      setTracking(false);
    };
  }, [video, enabled]);

  return { frameRef, tracking, loading, error };
}
