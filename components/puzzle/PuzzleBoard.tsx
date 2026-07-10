"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "@/store/useGameStore";
import { sound } from "@/services/sound";
import { cn } from "@/utils/cn";

const GAP = 3; // px between tiles — a hairline, not a gutter

interface DragState {
  tileId: number;
  /** Pointer offset inside the tile so it doesn't jump under the finger. */
  offsetX: number;
  offsetY: number;
  x: number;
  y: number;
}

/**
 * The puzzle grid. Tiles are absolutely positioned from their currentIndex
 * and spring-animate ("snap") into place whenever a swap happens. Dragging
 * uses raw pointer events so mouse, touch, and pen all behave identically.
 * Keyboard players can select a tile with Enter/Space, move focus with the
 * arrow keys, and press Enter on a second tile to swap.
 */
export function PuzzleBoard() {
  const tiles = useGameStore((s) => s.tiles);
  const gridSize = useGameStore((s) => s.gridSize);
  const moveTile = useGameStore((s) => s.moveTile);
  const phase = useGameStore((s) => s.phase);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const [boardSide, setBoardSide] = useState(0);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Keep the board square and responsive.
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setBoardSide(entry.contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const tileSide = boardSide
    ? (boardSide - GAP * (gridSize - 1)) / gridSize
    : 0;

  const slotPosition = useCallback(
    (index: number) => ({
      x: (index % gridSize) * (tileSide + GAP),
      y: Math.floor(index / gridSize) * (tileSide + GAP),
    }),
    [gridSize, tileSide]
  );

  const slotAtPoint = useCallback(
    (clientX: number, clientY: number): number | null => {
      const rect = boardRef.current?.getBoundingClientRect();
      if (!rect) return null;
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return null;
      const col = Math.min(gridSize - 1, Math.floor(x / (tileSide + GAP)));
      const row = Math.min(gridSize - 1, Math.floor(y / (tileSide + GAP)));
      return row * gridSize + col;
    },
    [gridSize, tileSide]
  );

  const beginDrag = (e: React.PointerEvent, tileId: number) => {
    if (phase !== "playing") return;
    e.preventDefault();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const rect = boardRef.current!.getBoundingClientRect();
    const tile = tiles.find((t) => t.id === tileId)!;
    const pos = slotPosition(tile.currentIndex);
    setDrag({
      tileId,
      offsetX: e.clientX - rect.left - pos.x,
      offsetY: e.clientY - rect.top - pos.y,
      x: pos.x,
      y: pos.y,
    });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const rect = boardRef.current!.getBoundingClientRect();
    setDrag({
      ...drag,
      x: e.clientX - rect.left - drag.offsetX,
      y: e.clientY - rect.top - drag.offsetY,
    });
  };

  const endDrag = (e: React.PointerEvent) => {
    if (!drag) return;
    const targetSlot = slotAtPoint(e.clientX, e.clientY);
    const dragged = tiles.find((t) => t.id === drag.tileId);
    if (targetSlot !== null && dragged && targetSlot !== dragged.currentIndex) {
      const target = tiles.find((t) => t.currentIndex === targetSlot);
      if (target) {
        moveTile(dragged.id, target.id);
        sound.play("snap");
      }
    }
    setDrag(null);
  };

  // Keyboard swap: select one tile, then another.
  const onTileKeyDown = (e: React.KeyboardEvent, tileId: number) => {
    if (phase !== "playing") return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (selectedId === null) {
        setSelectedId(tileId);
      } else {
        if (selectedId !== tileId) {
          moveTile(selectedId, tileId);
          sound.play("snap");
        }
        setSelectedId(null);
      }
    }
    if (e.key === "Escape") setSelectedId(null);
  };

  return (
    <div
      ref={boardRef}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={() => setDrag(null)}
      className="relative aspect-square w-full max-w-[min(72vh,600px)] touch-none select-none"
      role="grid"
      aria-label={`${gridSize} by ${gridSize} puzzle board`}
    >
      {tiles.map((tile) => {
        const isDragging = drag?.tileId === tile.id;
        const pos = isDragging
          ? { x: drag.x, y: drag.y }
          : slotPosition(tile.currentIndex);
        const correct = tile.currentIndex === tile.correctIndex;

        return (
          <motion.div
            key={tile.id}
            role="gridcell"
            tabIndex={0}
            aria-label={`Piece ${tile.id + 1}${correct ? ", in focus, correctly placed" : ", out of focus"}${selectedId === tile.id ? ", selected" : ""}`}
            onPointerDown={(e) => beginDrag(e, tile.id)}
            onKeyDown={(e) => onTileKeyDown(e, tile.id)}
            initial={false}
            animate={{
              x: pos.x,
              y: pos.y,
              scale: isDragging ? 1.06 : 1,
              zIndex: isDragging ? 30 : 1,
            }}
            transition={
              isDragging
                ? { duration: 0 }
                : { type: "spring", stiffness: 500, damping: 32 } // the snap
            }
            className={cn(
              "absolute left-0 top-0 cursor-grab overflow-hidden rounded-tile outline-none",
              "focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-cobalt",
              isDragging ? "cursor-grabbing shadow-drag" : "shadow-lift",
              selectedId === tile.id && "z-20 ring-2 ring-cobalt",
              phase === "solved" && "cursor-default"
            )}
            style={{ width: tileSide, height: tileSide }}
          >
            {/*
              The signature: a misplaced tile is out of focus — flat, drained
              of colour. Snapping it home brings it up to full contrast, so
              the photograph literally resolves as the puzzle is solved.
            */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={tile.imageUrl}
              alt=""
              draggable={false}
              className="h-full w-full object-cover transition-[filter,opacity] duration-500 ease-out"
              style={{
                filter: correct
                  ? "none"
                  : "saturate(0.28) contrast(0.88) brightness(1.06)",
                opacity: correct ? 1 : 0.92,
              }}
            />
            {/* Hairline seam, so tiles read as cut paper rather than cards. */}
            <span
              className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-ink/10"
              aria-hidden
            />
          </motion.div>
        );
      })}
    </div>
  );
}
