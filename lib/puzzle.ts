import type { GridSize, Tile } from "@/types";

/**
 * Slice a source image (data URL) into gridSize x gridSize tiles using an
 * offscreen canvas. Each tile is exported as its own data URL so the board
 * can render plain <img> elements and animate them freely.
 */
export async function sliceImage(
  sourceImage: string,
  gridSize: GridSize
): Promise<Tile[]> {
  const image = await loadImage(sourceImage);

  // Crop the largest centered square so tiles are always square.
  const side = Math.min(image.width, image.height);
  const offsetX = (image.width - side) / 2;
  const offsetY = (image.height - side) / 2;
  const tileSide = Math.floor(side / gridSize);

  const canvas = document.createElement("canvas");
  canvas.width = tileSide;
  canvas.height = tileSide;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  const tiles: Tile[] = [];
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      ctx.clearRect(0, 0, tileSide, tileSide);
      ctx.drawImage(
        image,
        offsetX + col * tileSide,
        offsetY + row * tileSide,
        tileSide,
        tileSide,
        0,
        0,
        tileSide,
        tileSide
      );
      const index = row * gridSize + col;
      tiles.push({
        id: index,
        correctIndex: index,
        currentIndex: index,
        imageUrl: canvas.toDataURL("image/jpeg", 0.9),
      });
    }
  }
  return tiles;
}

/**
 * Shuffle tiles into a random arrangement.
 *
 * This game uses swap mechanics (drag a tile onto another to exchange them),
 * so *every* permutation is reachable — unlike a sliding 15-puzzle there is
 * no parity constraint. The only "impossible" shuffle would be one that is
 * already solved or trivially close, so we reject permutations that leave
 * more than a small fraction of tiles in place.
 */
export function shuffleTiles(tiles: Tile[]): Tile[] {
  const n = tiles.length;
  const maxFixedPoints = Math.max(0, Math.floor(n * 0.1));
  let order: number[];

  do {
    order = fisherYates([...Array(n).keys()]);
  } while (countFixedPoints(order) > maxFixedPoints);

  return tiles.map((tile, i) => ({ ...tile, currentIndex: order[i] }));
}

/** True when every tile sits in its correct slot. */
export function isSolved(tiles: Tile[]): boolean {
  return tiles.every((t) => t.currentIndex === t.correctIndex);
}

/** Swap the slots of two tiles identified by their ids. Returns a new array. */
export function swapTiles(tiles: Tile[], idA: number, idB: number): Tile[] {
  const a = tiles.find((t) => t.id === idA);
  const b = tiles.find((t) => t.id === idB);
  if (!a || !b || idA === idB) return tiles;
  return tiles.map((t) => {
    if (t.id === idA) return { ...t, currentIndex: b.currentIndex };
    if (t.id === idB) return { ...t, currentIndex: a.currentIndex };
    return t;
  });
}

/** Percentage of tiles currently in the right slot, for the accuracy stat. */
export function solvedRatio(tiles: Tile[]): number {
  if (tiles.length === 0) return 0;
  const correct = tiles.filter((t) => t.currentIndex === t.correctIndex).length;
  return correct / tiles.length;
}

// ---------------------------------------------------------------------------

function fisherYates(arr: number[]): number[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function countFixedPoints(order: number[]): number {
  return order.reduce((acc, v, i) => acc + (v === i ? 1 : 0), 0);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load captured image"));
    img.src = src;
  });
}
