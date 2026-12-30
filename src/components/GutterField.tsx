import { useEffect, useMemo, useRef, useState } from "react";
import { usePrefs } from "@/hooks/usePrefs";

export const COLUMN = 640;

const CELL_SIZE = 72;
const GAP = 4;
const PROXIMITY = 3;
const INSET = 6;
const MAX_CORNER_RADIUS = Math.round(CELL_SIZE * 0.35);
const REST_OPACITY = 0.45;

function smoothstep(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

/**
 * Cursor-reactive tile field rendered only inside the empty side gutters
 * outside the centered 640px `.gutter-mask` reading column.
 */
export function GutterField() {
  const { theme } = usePrefs();
  const [live, setLive] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [metrics, setMetrics] = useState({ columns: 12, rows: 8, cellSize: CELL_SIZE });

  const gridRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<Array<HTMLDivElement | null>>([]);
  const activeIndices = useRef<Set<number>>(new Set());

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 500));
    const id = idle(() => setLive(true));
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(id as number);
      else window.clearTimeout(id as number);
    };
  }, []);

  useEffect(() => {
    if (!live) return;
    const updateGrid = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const columns = Math.max(1, Math.ceil((w + GAP) / (CELL_SIZE + GAP)));
      const cellSize = Math.max(1, (w - GAP * (columns - 1)) / columns);
      const rows = Math.max(1, Math.ceil((h + GAP) / (cellSize + GAP)));
      setMetrics({ columns, rows, cellSize });
    };

    updateGrid();
    window.addEventListener("resize", updateGrid, { passive: true });
    return () => window.removeEventListener("resize", updateGrid);
  }, [live]);

  const cells = useMemo(() => {
    const count = metrics.columns * metrics.rows;
    return Array.from({ length: count }, (_, i) => {
      const col = i % metrics.columns;
      const row = Math.floor(i / metrics.columns);
      return {
        id: `cell_${row}_${col}`,
        centerX: (col + 0.5) * (metrics.cellSize + GAP),
        centerY: (row + 0.5) * (metrics.cellSize + GAP),
      };
    });
  }, [metrics.columns, metrics.rows, metrics.cellSize]);

  useEffect(() => {
    if (!live || reduce) return;

    let rafId = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let active = false;
    const radius = metrics.cellSize * PROXIMITY;

    const resetCell = (idx: number) => {
      const el = cellRefs.current[idx];
      if (!el) return;
      el.style.clipPath = "inset(0% round 0px)";
      el.style.opacity = String(REST_OPACITY);
    };

    const paint = () => {
      rafId = 0;
      const nextActive = new Set<number>();

      if (active) {
        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i]!;
          const dist = Math.hypot(pointerX - cell.centerX, pointerY - cell.centerY);
          if (dist >= radius) continue;

          const val = smoothstep(1 - dist / radius);
          if (val <= 0.01) continue;

          const el = cellRefs.current[i];
          if (!el) continue;

          nextActive.add(i);
          el.style.clipPath = `inset(${(val * INSET).toFixed(2)}% round ${(val * MAX_CORNER_RADIUS).toFixed(1)}px)`;
          el.style.opacity = (REST_OPACITY + val * (1 - REST_OPACITY)).toFixed(3);
        }
      }

      for (const prevIdx of activeIndices.current) {
        if (!nextActive.has(prevIdx)) resetCell(prevIdx);
      }
      activeIndices.current = nextActive;
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(paint);
    };

    const onMove = (e: PointerEvent) => {
      const w = window.innerWidth;
      if (w < 820) {
        active = false;
        schedule();
        return;
      }
      pointerX = e.clientX;
      pointerY = e.clientY;
      active = Math.min(e.clientX, w - e.clientX) < (w - COLUMN) / 2 + 24;
      schedule();
    };

    const onLeave = () => {
      active = false;
      schedule();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerleave", onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
      for (const idx of activeIndices.current) resetCell(idx);
      activeIndices.current.clear();
    };
  }, [live, reduce, cells, metrics.cellSize]);

  if (!live) return null;

  return (
    <div
      aria-hidden="true"
      data-accent-probe={theme}
      className="gutter-mask pointer-events-none fixed inset-0 z-0 hidden overflow-hidden min-[820px]:block"
    >
      <div
        ref={gridRef}
        className="absolute inset-0 grid content-start"
        style={{
          gap: `${GAP}px`,
          gridAutoRows: `${metrics.cellSize}px`,
          gridTemplateColumns: `repeat(${metrics.columns}, ${metrics.cellSize}px)`,
        }}
      >
        {cells.map((cell, i) => (
          <div
            key={cell.id}
            ref={(el) => {
              cellRefs.current[i] = el;
            }}
            className="bg-muted transition-[clip-path,opacity] duration-100 ease-out"
            style={{ opacity: REST_OPACITY, clipPath: "inset(0% round 0px)" }}
          />
        ))}
      </div>
    </div>
  );
}
