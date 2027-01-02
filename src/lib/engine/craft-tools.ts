/** Shared by the cloth, flower, fire and leaf openings. */
import type { Card } from "../card";
import type { Kit, OpenerStage } from "./openers";
import type { Tools } from "./openers-more";
import { easeOut, rngFrom, span, type Ctx } from "./paint";
import type { Picture, Plate, Stage } from "./photo";

export type Open = (card: Card, st: Stage, kit: Kit, hero: Plate, k: Tools) => OpenerStage;

/** Soft random hills from 0 to 1, `cells` of them across, with finer ones on top. */
export function hills(w: number, h: number, cells: number, seed: number, octaves = 4): Float32Array {
  const out = new Float32Array(w * h);
  const r = rngFrom(seed);
  let total = 0;
  for (let o = 0, size = w / cells, amp = 1; o < octaves; o++, size /= 2, amp *= 0.5) {
    const gw = Math.ceil(w / size) + 2;
    const grid = Float32Array.from({ length: gw * (Math.ceil(h / size) + 2) }, r);
    total += amp;
    for (let y = 0; y < h; y++) {
      const gy = Math.floor(y / size);
      let fy = y / size - gy;
      fy = fy * fy * (3 - 2 * fy);
      for (let x = 0; x < w; x++) {
        const gx = Math.floor(x / size);
        let fx = x / size - gx;
        fx = fx * fx * (3 - 2 * fx);
        const i = gy * gw + gx;
        out[y * w + x] += amp * ((grid[i] * (1 - fx) + grid[i + 1] * fx) * (1 - fy) + (grid[i + gw] * (1 - fx) + grid[i + gw + 1] * fx) * fy);
      }
    }
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}
/** Repeats a material over an area with a blend. */
export function grainIn(x: Ctx, im: Picture | undefined, w: number, h: number, size: number, how: GlobalCompositeOperation, a: number) {
  if (!im) return;
  x.save();
  x.globalCompositeOperation = how;
  x.globalAlpha = a;
  for (let j = 0; j * size < h; j++) for (let i = 0; i * size < w; i++) x.drawImage(im, i * size, j * size, size + 0.5, size + 0.5);
  x.restore();
}
/** Petals thrown from a point: out fast, then down slowly, turning as they go. */
export function thrown(list: { a: number; v: number; s: number; f: number; c: number }[], imgs: HTMLCanvasElement[], x0: number, y0: number, reach: number) {
  return (ctx: Ctx, o: number, t: number) => {
    if (o <= 0 || o >= 1) return;
    const a0 = ctx.globalAlpha;
    for (const p of list) {
      const e = easeOut(o * 0.9);
      ctx.save();
      ctx.globalAlpha = a0 * Math.min(1, o * 12) * (1 - span(o, 0.7, 1));
      ctx.translate(x0 + Math.cos(p.a) * p.v * reach * e + Math.sin(t * 1.4 + p.f) * 16, y0 + Math.sin(p.a) * p.v * reach * e + o * o * reach * 0.9);
      ctx.rotate(p.f + o * 7 * (p.c % 2 ? 1 : -1));
      ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.f + o * 9)));
      ctx.drawImage(imgs[p.c % imgs.length], -p.s / 2, -p.s / 2, p.s, p.s);
      ctx.restore();
    }
  };
}
