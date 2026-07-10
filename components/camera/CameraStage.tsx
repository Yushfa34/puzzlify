"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useWebcam } from "@/hooks/useWebcam";
import { useHandTracking } from "@/hooks/useHandTracking";
import { useFrameGesture } from "@/hooks/useFrameGesture";
import { useSettingsStore } from "@/store/useSettingsStore";
import { HandOverlay } from "@/components/camera/HandOverlay";
import { FrameGuide } from "@/components/camera/FrameGuide";
import { Countdown } from "@/components/camera/Countdown";
import { Button } from "@/components/ui/Button";
import { capturePhoto } from "@/lib/capture";

interface CameraStageProps {
  onCapture: (image: string) => void;
  onExit: () => void;
}

/**
 * The viewfinder. Always near-black regardless of theme — you step out of the
 * paper interface and into the camera. All chrome lives on two hairline rails,
 * top and bottom, so nothing floats over the subject.
 */
export function CameraStage({ onCapture, onExit }: CameraStageProps) {
  const mirrorCamera = useSettingsStore((s) => s.mirrorCamera);
  const cameraResolution = useSettingsStore((s) => s.cameraResolution);

  const { videoRef, ready, error, errorMessage, retry } = useWebcam(cameraResolution);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);
  const { frameRef, tracking, loading, error: aiError } = useHandTracking(videoEl, ready);
  const [counting, setCounting] = useState(false);
  const gesture = useFrameGesture(frameRef, tracking && !counting);
  const progressRef = useRef(0);
  progressRef.current = counting ? 1 : gesture.holdProgress;

  useEffect(() => {
    if (ready) setVideoEl(videoRef.current);
  }, [ready, videoRef]);

  useEffect(() => {
    if (gesture.armed && !counting) setCounting(true);
  }, [gesture.armed, counting]);

  // Nudge the player if only one hand stays in view.
  const oneHandNotified = useRef(false);
  useEffect(() => {
    if (!tracking || counting) return;
    if (gesture.handCount === 1 && !oneHandNotified.current) {
      const t = setTimeout(() => {
        if (frameRef.current.hands.length === 1) {
          oneHandNotified.current = true;
          toast("Bring your second hand into frame.");
        }
      }, 2500);
      return () => clearTimeout(t);
    }
  }, [gesture.handCount, tracking, counting, frameRef]);

  const handleShutter = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    try {
      onCapture(
        capturePhoto(video, {
          mirrored: mirrorCamera,
          corners: gesture.detectionRef.current.corners,
        })
      );
    } catch {
      toast.error("Capture failed. Hold the frame and try again.");
      setCounting(false);
      gesture.disarm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mirrorCamera, onCapture]);

  const progress = counting ? 1 : gesture.holdProgress;
  const locked = progress >= 1;

  const instruction = !ready
    ? "Starting camera"
    : loading
      ? "Loading hand tracking"
      : counting
        ? "Hold still"
        : gesture.handCount === 0
          ? "Raise both hands into view"
          : gesture.handCount === 1
            ? "Bring in your other hand"
            : gesture.detection.detected
              ? "Hold the frame"
              : "Make a rectangle with thumbs and index fingers";

  const state =
    !ready || loading
      ? "init"
      : locked
        ? "locked"
        : gesture.detection.detected
          ? "tracking"
          : "waiting";

  const rail = "font-mono text-[11px] uppercase tracking-readout";

  return (
    <div className="relative flex h-full w-full flex-col bg-viewfinder text-white">
      {/* Top rail: status readout, nothing else. */}
      <div className="z-20 flex items-center justify-between border-b border-white/10 px-5 py-3">
        <button
          onClick={onExit}
          className={`flex items-center gap-2 rounded text-white/60 outline-none transition hover:text-white focus-visible:ring-2 focus-visible:ring-white ${rail}`}
        >
          <ArrowLeft size={13} aria-hidden /> exit
        </button>
        <div className={`flex items-center gap-6 ${rail}`}>
          <span className="text-white/45">hands {gesture.handCount}</span>
          <span className="text-white/45 tabular-nums">
            rect {gesture.detection.score.toFixed(2)}
          </span>
          <span
            className={
              state === "locked"
                ? "text-lock"
                : state === "tracking"
                  ? "text-white"
                  : "text-white/45"
            }
          >
            {state}
          </span>
        </div>
      </div>

      {/* Live feed */}
      <div className="relative flex-1 overflow-hidden">
        <video
          ref={videoRef}
          playsInline
          muted
          className="h-full w-full object-cover"
          style={{ transform: mirrorCamera ? "scaleX(-1)" : undefined }}
          aria-label="Live camera preview"
        />

        {ready && !error && (
          <>
            <FrameGuide />
            <HandOverlay
              frameRef={frameRef}
              detectionRef={gesture.detectionRef}
              mirrored={mirrorCamera}
              progressRef={progressRef}
            />
          </>
        )}

        {counting && <Countdown onComplete={handleShutter} />}

        {/* A broken camera shows nothing. The error takes the whole viewfinder. */}
        {(error || aiError) && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-viewfinder px-6">
            <div className="max-w-sm">
              <p className={`${rail} text-alert`}>
                {error ? "camera unavailable" : "tracking unavailable"}
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-white/80">
                {errorMessage ?? aiError}
              </p>
              <div className="mt-7 flex gap-3">
                <Button variant="inverse" onClick={retry}>
                  Retry
                </Button>
                <Button variant="inverse" onClick={onExit}>
                  Go back
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom rail: the two-second hold reads as a line filling, not a ring. */}
      {!error && (
        <div className="relative z-20 border-t border-white/10">
          <motion.div
            className="absolute left-0 top-0 h-px bg-lock"
            animate={{ width: `${progress * 100}%` }}
            transition={{ duration: 0.08, ease: "linear" }}
            aria-hidden
          />
          <div className="flex items-center justify-between px-5 py-4">
            <p className={`${rail} text-white/75`} aria-live="polite">
              {instruction}
            </p>
            <span className={`${rail} text-white/45 tabular-nums`}>
              {Math.round(progress * 100)}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
