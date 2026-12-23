import { alpha, mix } from "../card";

export type Ctx = CanvasRenderingContext2D;
export type Rng = () => number;
export const TAU = Math.PI * 2;

export function rngFrom(seed: number | string): Rng {
  let a = typeof seed === "number" ? seed >>> 0 : 2166136261;
  if (typeof seed === "string") for (const ch of seed) a = Math.imul(a ^ ch.charCodeAt(0), 16777619) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};
export const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 4;
export const easeBack = (t: number) => {
  const x = clamp(t) - 1;
  return 1 + 2.1 * x * x * x + 1.1 * x * x;
};
/** 0→1 between a and b */
export const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

export function canvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return [c, c.getContext("2d")!];
}

export function vgrad(ctx: Ctx, y0: number, y1: number, stops: [number, string][]) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
export function glow(ctx: Ctx, x: number, y: number, r: number, color: string, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(color, a));
  g.addColorStop(0.35, alpha(color, a * 0.45));
  g.addColorStop(1, alpha(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
export function dot(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

/** Brushed-metal gradient; `shift` slides the highlight across for a sheen. */
export function foil(ctx: Ctx, color: string, x0: number, y0: number, x1: number, y1: number, shift = 0) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  const hi = mix(color, "#fffdf0", 0.72);
  const lo = mix(color, "#3a1d08", 0.3);
  g.addColorStop(0, color);
  g.addColorStop(0.18, hi);
  g.addColorStop(0.36, lo);
  g.addColorStop(0.55, color);
  g.addColorStop(0.74, hi);
  g.addColorStop(1, lo);
  if (shift > 0 && shift < 1) {
    const s = clamp(shift, 0.06, 0.94);
    g.addColorStop(s - 0.05, color);
    g.addColorStop(s, "#ffffff");
    g.addColorStop(s + 0.05, color);
  }
  return g;
}

/** Foil for lettering: stays bright enough to read all the way across. */
export function gilt(ctx: Ctx, color: string, x0: number, y0: number, x1: number, y1: number, shift = 0) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  const hi = mix(color, "#fffdf0", 0.6);
  for (const [o, c] of [[0, color], [0.25, hi], [0.5, color], [0.75, hi], [1, color]] as const) g.addColorStop(o, c);
  if (shift > 0 && shift < 1) {
    const s = clamp(shift, 0.06, 0.94);
    g.addColorStop(s - 0.05, color);
    g.addColorStop(s, "#ffffff");
    g.addColorStop(s + 0.05, color);
  }
  return g;
}

let grainTile: HTMLCanvasElement | null = null;
/** Fine paper tooth, so flat gradients never look like flat gradients. */
export function grain(ctx: Ctx, W: number, H: number, a = 0.09) {
  if (!grainTile) {
    const [c, g] = canvas(192, 192);
    const im = g.createImageData(192, 192);
    const r = rngFrom(7);
    for (let i = 0; i < im.data.length; i += 4) {
      const v = 90 + r() * 165;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
      im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    grainTile = c;
  }
  ctx.save();
  ctx.globalAlpha = a;
  ctx.globalCompositeOperation = "soft-light";
  ctx.fillStyle = ctx.createPattern(grainTile, "repeat")!;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/* ---------- architecture ---------- */

export type ArchKind = "cusp" | "gothic" | "round";

/** Arch opening, standing on `base`, `w` wide, with its apex at `top`. */
export function archPath(kind: ArchKind, cx: number, top: number, w: number, base: number): Path2D {
  const p = new Path2D();
  const hw = w / 2;
  if (kind === "round") {
    p.moveTo(cx - hw, base);
    p.lineTo(cx - hw, top + hw);
    p.arc(cx, top + hw, hw, Math.PI, 0);
    p.lineTo(cx + hw, base);
    p.closePath();
    return p;
  }
  if (kind === "gothic") {
    const spring = top + w * 0.82;
    p.moveTo(cx - hw, base);
    p.lineTo(cx - hw, spring);
    p.bezierCurveTo(cx - hw, spring - w * 0.38, cx - hw * 0.5, top + w * 0.2, cx, top);
    p.bezierCurveTo(cx + hw * 0.5, top + w * 0.2, cx + hw, spring - w * 0.38, cx + hw, spring);
    p.lineTo(cx + hw, base);
    p.closePath();
    return p;
  }
  // Cusped Mughal arch: lobes strung along a pointed curve.
  const spring = top + w * 0.6;
  const H = spring - top;
  const n = 4;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * (Math.PI / 2);
    pts.push([hw * Math.cos(a) ** 0.92, H * (0.86 * Math.sin(a) + 0.14 * (i / n) ** 4)]);
  }
  const side = (s: 1 | -1, order: number[]) => {
    for (let j = 1; j < order.length; j++) {
      const a = pts[order[j - 1]];
      const b = pts[order[j]];
      const mx = (a[0] + b[0]) / 2;
      const my = (a[1] + b[1]) / 2;
      const nx = b[1] - a[1];
      const ny = -(b[0] - a[0]);
      const flip = nx * mx + ny * my > 0 ? 1 : -1;
      const last = Math.max(order[j - 1], order[j]) === n;
      const k = last ? 0.2 : 0.62;
      p.quadraticCurveTo(cx + s * (mx + nx * flip * k), spring - (my + ny * flip * k), cx + s * b[0], spring - b[1]);
    }
  };
  const up = [0, 1, 2, 3, 4];
  p.moveTo(cx - hw, base);
  p.lineTo(cx - hw, spring);
  side(-1, up);
  side(1, [...up].reverse());
  p.lineTo(cx + hw, base);
  p.closePath();
  return p;
}

const sprites = new Map<string, HTMLCanvasElement>();
/** Cached radial glow: far cheaper per frame than building a gradient. */
export function sprite(color: string): HTMLCanvasElement {
  let c = sprites.get(color);
  if (!c) {
    const [cv, g] = canvas(128, 128);
    glow(g, 64, 64, 64, color, 1);
    if (sprites.size > 60) sprites.clear();
    sprites.set(color, (c = cv));
  }
  return c;
}
export function light(ctx: Ctx, x: number, y: number, r: number, color: string, a: number) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha *= clamp(a);
  ctx.drawImage(sprite(color), x - r, y - r, r * 2, r * 2);
  ctx.restore();
}
