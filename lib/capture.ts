import type { Landmark } from "@/types";

export interface CaptureOptions {
  /** Whether the preview is mirrored; capture must match what the user sees. */
  mirrored: boolean;
  /** Normalized rectangle corners from the frame gesture, or null for full frame. */
  corners: [Landmark, Landmark, Landmark, Landmark] | null;
  /** JPEG quality 0..1. */
  quality?: number;
}

/**
 * Grab a still from the live <video> element at the stream's native
 * resolution, optionally cropped to the bounding box of the rectangle the
 * player framed with their hands, mirrored to match the on-screen preview,
 * and compressed to JPEG.
 */
export function capturePhoto(
  video: HTMLVideoElement,
  { mirrored, corners, quality = 0.92 }: CaptureOptions
): string {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) throw new Error("Video stream not ready");

  // Compute crop region in pixel space.
  let sx = 0;
  let sy = 0;
  let sw = vw;
  let sh = vh;

  if (corners) {
    const xs = corners.map((c) => c.x);
    const ys = corners.map((c) => c.y);
    const pad = 0.03; // small margin so fingers stay just outside the shot
    const minX = Math.max(0, Math.min(...xs) + pad);
    const maxX = Math.min(1, Math.max(...xs) - pad);
    const minY = Math.max(0, Math.min(...ys) + pad);
    const maxY = Math.min(1, Math.max(...ys) - pad);

    if (maxX - minX > 0.08 && maxY - minY > 0.08) {
      sx = minX * vw;
      sy = minY * vh;
      sw = (maxX - minX) * vw;
      sh = (maxY - minY) * vh;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sw);
  canvas.height = Math.round(sh);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  if (mirrored) {
    // Landmarks are in raw video space while the preview is flipped, so we
    // flip the drawing to reproduce exactly what the player saw.
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL("image/jpeg", quality);
}

/** Trigger a browser download of a data URL. */
export function downloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  link.click();
}
