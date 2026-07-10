# 🧩 Puzzlify AI

**Turn your webcam into an interactive puzzle game.**

Frame a shot with your hands like a movie director, and Puzzlify's AI hand tracking snaps the photo automatically, slices it into tiles, shuffles them, and challenges you to put yourself back together — all running 100% in the browser. No servers, no uploads, no accounts.

---

## ✨ Features

- **AI hand tracking** — MediaPipe HandLandmarker tracks up to two hands at 60 fps with a live skeleton overlay.
- **Rectangle frame gesture** — form a rectangle with both thumbs and index fingers; the outline turns green and a 2-second stability window filters out accidental poses.
- **Hands-free capture** — automatic 3‑2‑1 countdown, shutter flash and sound, cropped to the region you framed and mirrored to match what you saw.
- **Puzzle engine** — Canvas-based slicing into 3×3 / 4×4 / 5×5 / 6×6 grids with guaranteed-solvable shuffles.
- **The picture resolves as you solve** — misplaced tiles sit desaturated and flat; every correct swap snaps one to full contrast, so the photograph literally pulls into focus.
- **Buttery drag & drop** — pointer-event dragging (mouse, touch, and pen), spring snap animations, keyboard support.
- **Full game loop** — timer, move counter, star rating, restart, re-capture, confetti victory, share and download.
- **Settings** — difficulty, camera resolution, mirroring, sound, dark mode, high contrast, and animation toggles, persisted to localStorage.
- **Accessible** — keyboard tile swapping, ARIA labels and live regions, visible focus rings, `prefers-reduced-motion` respected.
- **Zero binary assets** — every sound effect is procedurally synthesized to a WAV data URI at runtime and played through Howler.

## 🚀 Getting started

```bash
git clone <your-repo-url> puzzlify-ai
cd puzzlify-ai
npm install
npm run dev
```

Open http://localhost:3000, press **Start Game**, and allow camera access.

> **Requirements:** Node 18.18+ and a browser with `getUserMedia` + WebGL (latest Chrome, Edge, Firefox, or Safari). Camera access requires `localhost` or HTTPS.

### Deploying to Vercel

```bash
npm i -g vercel
vercel
```

No environment variables are needed. The MediaPipe WASM runtime and hand model are fetched from public CDNs at runtime, so the deployment is a plain static-friendly Next.js app.

## 🗂 Project structure

```
app/                 # Next.js App Router
  page.tsx           #   Landing page (hero, how-it-works, settings)
  play/page.tsx      #   Game route: camera → puzzle → victory
  layout.tsx         #   Fonts, metadata, toaster, settings provider
components/
  landing/           # HeroDiagram (the animated lock sequence), Sequence
  camera/            # CameraStage, HandOverlay, FrameGuide, Countdown
  puzzle/            # PuzzleBoard, GameHUD, VictoryScreen, Confetti
  ui/                # Button, CropBrackets, Toggle, SettingsPanel, AppProviders
hooks/
  useWebcam.ts       # getUserMedia lifecycle + granular error states
  useHandTracking.ts # Lazy MediaPipe load + rAF detection loop
  useFrameGesture.ts # Rectangle stability window (2 s) + arming logic
  useGameTimer.ts    # Elapsed-time ticker driven by store timestamps
lib/
  gesture.ts         # Pinch / open-palm / rectangle geometry
  puzzle.ts          # Canvas slicing, solvable shuffle, swap, win check
  capture.ts         # High-res crop + mirror + JPEG compression
  wav.ts             # Procedural WAV synthesizer
services/
  sound.ts           # Howler-based sound service with mute support
store/
  useGameStore.ts    # Game phase, tiles, moves, timestamps
  useSettingsStore.ts# Persisted user preferences
types/               # Shared domain types
utils/               # cn(), time formatting, star rating
```

**Design rule of thumb:** `lib/` is pure logic (no React), `hooks/` adapt that logic to component lifecycles, `store/` holds cross-screen state, and `components/` only render.

## 🖐 How the hand tracking works

1. **Lazy loading.** `@mediapipe/tasks-vision` is dynamically imported only when the camera screen mounts, and its WASM runtime + `hand_landmarker.task` model load from CDN — the AI never bloats the main bundle.
2. **Detection loop.** A `requestAnimationFrame` loop calls `detectForVideo` whenever the video has a new frame, writing 21 landmarks per hand into a **mutable ref** instead of React state, so the 60 fps canvas overlay never triggers React re-renders.
3. **Rectangle geometry.** The four candidate corners are both index fingertips and both thumb tips. They're sorted into TL/TR/BR/BL order around their centroid, then scored on three rectangle invariants: opposite sides of similar length, and equal diagonals (a parallelogram with equal diagonals *is* a rectangle). Low-confidence hands and tiny polygons are rejected.
4. **Stability window.** The rectangle must persist for **2 seconds** (with a 350 ms grace period for tracking flickers) before the capture arms — this is what makes accidental gestures a non-issue.
5. **Capture.** The still is grabbed from the raw video at native resolution, cropped to the bounding box of the framed rectangle (with a small inset so fingers stay out of the shot), mirrored to match the preview, and compressed to JPEG.

## 🧠 The puzzle algorithm

- **Slicing:** the captured photo is center-cropped to a square, then drawn region-by-region onto an offscreen canvas and exported as one JPEG data URL per tile. Each tile stores `{ id, correctIndex, currentIndex, imageUrl }`.
- **Shuffling:** Puzzlify uses **swap mechanics** (drag any tile onto any other), so unlike a sliding 15-puzzle there is no parity constraint — *every* permutation is reachable, and impossible boards cannot exist by construction. The shuffle is a Fisher–Yates permutation, re-rolled if more than ~10% of tiles land on their correct slot, so a fresh board never starts solved or nearly solved.
- **Win detection:** every move produces a new tiles array and immediately checks `currentIndex === correctIndex` for all tiles; solving freezes the timer and fires the victory sequence.
- **Stars:** a swap puzzle of *n* tiles needs at most *n − 1* swaps, so the rating compares your move count to that optimum.

## 🎨 Design system

The interface **is a camera**, and every choice comes from that:

- **Light by default.** Webcam apps are always dark; Puzzlify is cool photographic paper (`--paper: #F5F5F6`). The camera screen then drops to near-black — you step *into* the viewfinder. Dark mode inverts the surfaces but never the signal colors.
- **Color is a signal, never decoration.** Ink on paper everywhere. **Cobalt** marks only what you can act on (and every focus ring). **Focus-lock green** appears only when the model has actually locked onto your hands — the same way a real autofocus box behaves. **Alert red** only on failure.
- **Type.** `Inter Tight` for display at −0.045em tracking, `Inter` for prose, and `IBM Plex Mono` for *every* number and label — timer, move count, confidence score, grid size. The `.readout` class is the interface's numeric voice.
- **Crop brackets** (`components/ui/CropBrackets.tsx`) are the recurring motif: four corner marks that mean "this is the frame," reused on the hero, the viewfinder, and the final print.
- **Structure over ornament.** Hairline rules instead of shadows, 3px tile radius instead of pills, a 3px board gap so tiles read as cut paper rather than floating cards.

All theming flows through CSS variables in `app/globals.css`, surfaced as Tailwind tokens (`paper`, `surface`, `ink`, `graphite`, `rule`, `cobalt`, `lock`, `alert`). Change the identity there and the whole app follows.

## ⚡ Performance notes

- Landmarks and rectangle detections flow through refs; only throttled (~12 Hz) status updates touch React state.
- The skeleton overlay and confetti are raw Canvas 2D, capped at devicePixelRatio ≤ 2.
- MediaPipe runs with the GPU delegate where available.
- Tile snapping uses transform-only spring animations (no layout thrash).

## 🔮 Future improvements

Daily puzzle seeds · leaderboards & achievements · rotating pieces and non-square shapes · AI background removal before slicing · photo filters · multiplayer race mode · profile stats. The store/phase architecture was built so these bolt on without reworking the core loop.

## 📄 License

MIT — do whatever you like, a link back is appreciated.
