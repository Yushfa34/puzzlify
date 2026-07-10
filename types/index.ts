/** Core domain types shared across the app. */

export type GridSize = 3 | 4 | 5 | 6;

export type GamePhase =
  | "idle"        // landing page
  | "camera"      // webcam open, waiting for frame gesture
  | "countdown"   // rectangle held, 3..2..1
  | "captured"    // photo taken, generating puzzle
  | "playing"     // puzzle in progress
  | "solved";     // victory screen

export interface Tile {
  /** Stable identifier (equals its correct slot index). */
  id: number;
  /** Index of the slot this tile belongs in when solved. */
  correctIndex: number;
  /** Index of the slot the tile currently occupies. */
  currentIndex: number;
  /** Data URL of the cropped tile image. */
  imageUrl: string;
}

export interface PuzzleState {
  tiles: Tile[];
  gridSize: GridSize;
  /** Full captured photo as a data URL. */
  sourceImage: string;
}

export interface GameStats {
  moves: number;
  /** Elapsed milliseconds. */
  timeMs: number;
  stars: 1 | 2 | 3;
}

/** A single MediaPipe landmark in normalized [0,1] video coordinates. */
export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export interface HandFrame {
  /** Up to two hands, each 21 landmarks. */
  hands: Landmark[][];
  /** Handedness labels aligned with `hands` ("Left" | "Right"). */
  handedness: string[];
  /** Per-hand tracking confidence [0,1]. */
  confidences: number[];
}

export interface RectangleDetection {
  detected: boolean;
  /** Normalized polygon corners: TL, TR, BR, BL. */
  corners: [Landmark, Landmark, Landmark, Landmark] | null;
  /** How rectangle-like the frame is, [0,1]. */
  score: number;
}
