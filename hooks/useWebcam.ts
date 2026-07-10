"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RESOLUTIONS, type CameraResolution } from "@/store/useSettingsStore";

export type WebcamError =
  | "denied"
  | "not-found"
  | "unsupported"
  | "unknown"
  | null;

interface UseWebcamResult {
  videoRef: React.MutableRefObject<HTMLVideoElement | null>;
  ready: boolean;
  error: WebcamError;
  /** Human-readable message for the current error. */
  errorMessage: string | null;
  retry: () => void;
}

const ERROR_MESSAGES: Record<Exclude<WebcamError, null>, string> = {
  denied:
    "Camera access was denied. Allow camera permission in your browser's address bar, then retry.",
  "not-found": "No webcam was found. Plug one in or switch devices, then retry.",
  unsupported:
    "This browser doesn't support camera access. Try the latest Chrome, Edge, Firefox, or Safari.",
  unknown: "The camera couldn't start. Close other apps using it and retry.",
};

/**
 * Owns the getUserMedia lifecycle: requests the camera at the configured
 * resolution, attaches the stream to a <video>, exposes granular error
 * states, and tears everything down on unmount.
 */
export function useWebcam(resolution: CameraResolution): UseWebcamResult {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<WebcamError>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setError(null);
    setReady(false);
    setAttempt((a) => a + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("unsupported");
        return;
      }
      const { width, height } = RESOLUTIONS[resolution];
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: width },
            height: { ideal: height },
            facingMode: "user",
          },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
          if (!cancelled) setReady(true);
        }
      } catch (err) {
        if (cancelled) return;
        const name = err instanceof DOMException ? err.name : "";
        if (name === "NotAllowedError" || name === "SecurityError") {
          setError("denied");
        } else if (name === "NotFoundError" || name === "OverconstrainedError") {
          setError("not-found");
        } else {
          setError("unknown");
        }
      }
    }

    start();

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setReady(false);
    };
  }, [resolution, attempt]);

  return {
    videoRef,
    ready,
    error,
    errorMessage: error ? ERROR_MESSAGES[error] : null,
    retry,
  };
}
