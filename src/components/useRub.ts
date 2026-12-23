"use client";
import { useEffect, useRef, useState } from "react";
import type { Ctx } from "@/lib/engine/paint";

const GRID = 14;
/**
 * A surface that comes off under a finger: `cover` paints it, rubbing about half of it
 * away finishes it. Returns the canvas ref, its handlers and a way to finish without rubbing.
 */
export function useRub(cover: (x: Ctx, w: number, h: number, k: number) => Promise<void> | void, onDone: () => void, brush = 54) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [gone, setGone] = useState(false);
  const rubbed = useRef(new Set<number>());
  const last = useRef<[number, number] | null>(null);
  const paint = useRef(cover);
  useEffect(() => {
    let live = true;
    const c = canvas.current!;
    const k = Math.min(devicePixelRatio || 1, 2);
    c.width = Math.max(1, c.offsetWidth * k);
    c.height = Math.max(1, c.offsetHeight * k);
    const x = c.getContext("2d")!;
    void Promise.resolve(paint.current(x, c.width, c.height, k)).then(() => {
      if (live) x.globalCompositeOperation = "destination-out";
    });
    return () => { live = false; };
  }, []);
  const finish = () => {
    if (gone) return;
    setGone(true);
    navigator.vibrate?.(30);
    onDone();
  };
  const rub = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gone || (e.pointerType === "mouse" && e.buttons === 0 && e.type === "pointermove")) return void (last.current = null);
    const c = canvas.current!;
    const x = c.getContext("2d")!;
    if (x.globalCompositeOperation !== "destination-out") return;
    const r = c.getBoundingClientRect();
    const k = c.width / r.width;
    const [a, b] = [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
    const from = last.current ?? [a, b];
    x.lineCap = x.lineJoin = "round";
    x.lineWidth = brush * k;
    x.beginPath();
    x.moveTo(from[0], from[1]);
    x.lineTo(a + 0.1, b);
    x.stroke();
    last.current = [a, b];
    const steps = Math.ceil(Math.hypot(a - from[0], b - from[1]) / (14 * k)) + 1;
    const rows = Math.max(4, Math.round((GRID * c.height) / c.width));
    const reach = Math.max(0.5, ((brush * k) / c.width) * GRID * 0.4);
    for (let i = 0; i <= steps; i++) {
      const px = ((from[0] + ((a - from[0]) * i) / steps) / c.width) * GRID;
      const py = ((from[1] + ((b - from[1]) * i) / steps) / c.height) * rows;
      for (const [d, f] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) {
        const [u, v] = [Math.floor(px + d * reach), Math.floor(py + f * reach)];
        if (u >= 0 && v >= 0 && u < GRID && v < rows) rubbed.current.add(u * 100 + v);
      }
    }
    if (rubbed.current.size > GRID * rows * 0.5) finish();
  };
  const on = {
    onPointerDown: (e: React.PointerEvent<HTMLCanvasElement>) => {
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
      last.current = null;
      rub(e);
    },
    onPointerMove: rub,
    onPointerUp: () => { last.current = null; },
  };
  return { canvas, gone, finish, on };
}
