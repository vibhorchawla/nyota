/**
 * Turning a name into a thing: words set as large as a space allows, then cut into
 * stone, pressed into sand, blown up like balloons or built out of petals.
 */
import { mix, rgb } from "../card";
import { canvas, clamp, rngFrom, type Ctx } from "./paint";
import type { Stage } from "./photo";
import { FACES, setFont, type Face } from "./type";

export const HAND: Face = { family: "Caveat", weight: 600, size: 1 };
export const PRESS: Face = { family: "Playfair Display", weight: 800, size: 0.92, track: -0.01 };
export const BLOCK: Face = FACES.poster.display;
export const THIN: Face = FACES.modern.display;

/** Letters as people count them, so Hindi and Tamil syllables stay whole. */
export function graphemes(s: string): string[] {
  const I = Intl as typeof Intl & { Segmenter?: typeof Intl.Segmenter };
  return I.Segmenter ? Array.from(new I.Segmenter(undefined, { granularity: "grapheme" }).segment(s), (x) => x.segment) : Array.from(s);
}
const LATIN = /^[\u0000-\u024f\u1e00-\u1eff\u2010-\u2044\s]*$/;

export type Row = { t: string; x: number; y: number; s: number; w: number };
export type Rows = { rows: Row[]; face: Face; top: number; h: number; s: number };
type Pack = {
  cx: number; top: number; w: number; h: number;
  /** Largest letter size wanted. */
  max?: number; lines?: number; lead?: number; caps?: boolean;
  /** Stretch every line to the full width, each at its own size. */
  fill?: boolean;
  /** Put the lines against this side of the space instead of the middle. */
  left?: boolean;
};

/** Break a title into the lines that let it be largest, and place them. */
export function pack(m: Ctx, face: Face, text: string, o: Pack): Rows {
  const plain = LATIN.test(text);
  const f: Face = plain ? face : { ...face, track: 0, caps: false };
  const lead = (o.lead ?? 1) * (plain ? 1 : 1.25);
  const src = (o.caps && plain ? text.toUpperCase() : text).trim();
  // an "&" travels with the name after it
  const words = src.replace(/\s+(&|\+|and|AND|weds|WEDS|और|و)\s+/g, " $1\u00a0").split(/[ \n]+/).filter(Boolean);
  setFont(m, f, 100);
  const wide = (s: string) => m.measureText(s).width / 100;
  const cut = (n: number): string[] => {
    // balance: the narrowest measure that still gives n lines
    let lo = Math.max(...words.map(wide));
    let hi = wide(words.join(" ")) + 0.01;
    const lay = (max: number) => {
      const out: string[] = [];
      for (const w of words) {
        const last = out[out.length - 1];
        if (last !== undefined && wide(`${last} ${w}`) <= max) out[out.length - 1] = `${last} ${w}`;
        else out.push(w);
      }
      return out;
    };
    if (lay(lo).length <= n) return lay(lo);
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      if (lay(mid).length <= n) hi = mid;
      else lo = mid;
    }
    return lay(hi);
  };
  const ink = (s: string, px: number) => {
    setFont(m, f, px);
    const b = m.measureText(s);
    return [b.actualBoundingBoxAscent, b.actualBoundingBoxDescent];
  };
  let best: { lines: string[]; s: number[]; h: number } | null = null;
  for (let n = 1; n <= Math.min(o.lines ?? 3, words.length); n++) {
    const lines = cut(n);
    setFont(m, f, 100);
    let s = o.fill ? lines.map((l) => o.w / wide(l)) : lines.map(() => o.w / Math.max(...lines.map(wide)));
    s = s.map((v) => Math.min(v, o.max ?? 999));
    const height = (k: number) => s.reduce((a, v, i) => a + (i ? v * k * lead * (plain ? 0.96 : 1) : ink(lines[0], v * k)[0]), 0) + ink(lines[lines.length - 1], s[s.length - 1] * k)[1];
    const over = Math.min(1, o.h / height(1));
    s = s.map((v) => v * over);
    const score = s.reduce((a, v, i) => a + v * wide(lines[i]) * v, 0);
    if (!best || score > best.s.reduce((a, v, i) => a + v * wide(best!.lines[i]) * v, 0)) best = { lines, s, h: height(over) };
  }
  const { lines, s } = best ?? { lines: [src], s: [60] };
  let y = o.top;
  const rows = lines.map((t, i) => {
    y += i ? s[i] * lead * (plain ? 0.96 : 1) : ink(t, s[i])[0];
    setFont(m, f, s[i]);
    const w = m.measureText(t).width;
    return { t, s: s[i], w, y, x: o.left ? o.cx + w / 2 : o.cx };
  });
  const last = rows[rows.length - 1];
  return { rows, face: f, top: o.top, h: last.y + ink(last.t, last.s)[1] - o.top, s: Math.max(...s) };
}
/** Move a set block of lines down the page. */
export const shift = (r: Rows, dy: number): Rows => ({ ...r, top: r.top + dy, rows: r.rows.map((x) => ({ ...x, y: x.y + dy })) });

export function letters(x: Ctx, r: Rows, stroke = 0) {
  x.textAlign = "center";
  x.textBaseline = "alphabetic";
  x.lineJoin = x.lineCap = "round";
  for (const l of r.rows) {
    setFont(x, r.face, l.s);
    // letter spacing trails the last letter, so nudge the line back to centre
    const dx = ((r.face.track ?? 0) * l.s) / 2;
    if (stroke) {
      x.lineWidth = l.s * stroke;
      x.strokeText(l.t, l.x + dx, l.y);
    }
    x.fillText(l.t, l.x + dx, l.y);
  }
}

/** A drawing the size of the stage, painted in design units. */
export function sheet(st: Stage, draw: (x: Ctx) => void, w = st.W, h = st.H): HTMLCanvasElement {
  const [c, x] = canvas(w * st.scale, h * st.scale);
  x.scale(st.scale, st.scale);
  draw(x);
  return c;
}
/** The same shape in another colour, gradient or material. */
export function dyed(st: Stage, mask: HTMLCanvasElement, fill: string | ((x: Ctx) => void), w = st.W, h = st.H) {
  return sheet(st, (x) => {
    if (typeof fill === "string") {
      x.fillStyle = fill;
      x.fillRect(0, 0, w, h);
    } else fill(x);
    x.globalCompositeOperation = "destination-in";
    x.drawImage(mask, 0, 0, w, h);
  }, w, h);
}

type Cut = { fill?: string | ((x: Ctx) => void); depth: number; dark?: string; lite?: string; darkA?: number; liteA?: number };
/** Letters sunk into a surface: shade falls from the upper edge, light catches the lower one. */
export function sunk(st: Stage, mask: HTMLCanvasElement, o: Cut, w = st.W, h = st.H): HTMLCanvasElement {
  const d = o.depth;
  const lite = dyed(st, mask, o.lite ?? "#ffffff", w, h);
  const shade = sheet(st, (x) => {
    x.fillStyle = o.dark ?? "#000000";
    x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = "destination-out";
    x.globalAlpha = 0.42;
    for (const k of [0.45, 0.8, 1.2, 1.7]) x.drawImage(mask, d * k, d * k * 1.15, w, h);
    x.globalAlpha = 1;
    x.globalCompositeOperation = "destination-in";
    x.drawImage(mask, 0, 0, w, h);
  }, w, h);
  return sheet(st, (x) => {
    x.globalAlpha = o.liteA ?? 0.7;
    x.drawImage(lite, d * 0.55, d * 0.7, w, h);
    x.globalAlpha = 1;
    if (o.fill) x.drawImage(dyed(st, mask, o.fill, w, h), 0, 0, w, h);
    x.globalAlpha = o.darkA ?? 0.7;
    x.drawImage(shade, 0, 0, w, h);
  }, w, h);
}

/** Scattered points inside a shape, close to evenly spread. */
export function scatter(st: Stage, mask: HTMLCanvasElement, gap: number, seed: number, cap = 9999): [number, number][] {
  const k = 0.5;
  const [c, x] = canvas(st.W * k, st.H * k);
  x.drawImage(mask, 0, 0, c.width, c.height);
  const a = x.getImageData(0, 0, c.width, c.height).data;
  for (let g = gap; ; g *= 1.12) {
    const r = rngFrom(seed);
    const cell = g / Math.SQRT2;
    const cols = Math.ceil(st.W / cell) + 1;
    const grid = new Map<number, [number, number]>();
    const out: [number, number][] = [];
    const step = g * 0.32;
    for (let y = step / 2; y < st.H; y += step) for (let px = step / 2; px < st.W; px += step) {
      const X = px + (r() - 0.5) * step;
      const Y = y + (r() - 0.5) * step;
      const i = (Math.floor(Y * k) * c.width + Math.floor(X * k)) * 4 + 3;
      if (!(a[i] > 130)) continue;
      const gx = Math.floor(X / cell);
      const gy = Math.floor(Y / cell);
      let ok = true;
      for (let v = -2; v <= 2 && ok; v++) for (let u = -2; u <= 2; u++) {
        const q = grid.get((gy + v) * cols + gx + u);
        if (q && (q[0] - X) ** 2 + (q[1] - Y) ** 2 < g * g) { ok = false; break; }
      }
      if (!ok) continue;
      grid.set(gy * cols + gx, [X, Y]);
      out.push([X, Y]);
    }
    if (out.length <= cap) return out;
  }
}

function boxBlur(a: Float32Array, w: number, h: number, r: number) {
  const b = new Float32Array(a.length);
  const pass = (src: Float32Array, dst: Float32Array, n: number, m: number, step: number, across: number) => {
    for (let j = 0; j < m; j++) {
      let sum = 0;
      const o = j * across;
      for (let i = -r; i <= r; i++) sum += i >= 0 && i < n ? src[o + i * step] : 0;
      for (let i = 0; i < n; i++) {
        dst[o + i * step] = sum / (2 * r + 1);
        const p = i + r + 1;
        const q = i - r;
        sum += (p < n ? src[o + p * step] : 0) - (q >= 0 ? src[o + q * step] : 0);
      }
    }
  };
  for (let k = 0; k < 2; k++) {
    pass(a, b, w, h, 1, w);
    pass(b, a, h, w, w, 1);
  }
}

/** One letter as a foil balloon, lit from a height map rather than drawn. */
export function balloonLetter(ch: string, face: Face, px: number, color: string): HTMLCanvasElement {
  const pad = px * 0.2;
  const [t, tx] = canvas(4, 4);
  setFont(tx, face, px);
  const w0 = tx.measureText(ch).width;
  t.width = 1;
  const [c, x] = canvas(w0 + pad * 2, px * 1.5);
  setFont(x, face, px);
  x.lineJoin = x.lineCap = "round";
  x.lineWidth = px * 0.13;
  x.fillText(ch, pad, px * 1.08);
  x.strokeText(ch, pad, px * 1.08);
  const { width: w, height: h } = c;
  const im = x.getImageData(0, 0, w, h);
  const d = im.data;
  const a = new Float32Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255;
  const soft = a.slice();
  boxBlur(soft, w, h, Math.max(1, Math.round(px * 0.052)));
  const z = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) z[i] = a[i] ? Math.sqrt(clamp((soft[i] - 0.36) / 0.64)) : 0;
  boxBlur(z, w, h, Math.max(1, Math.round(px * 0.012)));
  const base = rgb(color);
  const lite = rgb(mix(color, "#ffffff", 0.72));
  const deep = rgb(mix(color, "#14020f", 0.62));
  const k = px * 0.16;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const n = j * w + i;
    if (!a[n]) continue;
    const gx = (z[n + (i < w - 1 ? 1 : 0)] - z[n - (i ? 1 : 0)]) * k;
    const gy = (z[n + (j < h - 1 ? w : 0)] - z[n - (j ? w : 0)]) * k;
    const l = Math.hypot(gx, gy, 1);
    const nx = -gx / l;
    const ny = -gy / l;
    const nz = 1 / l;
    // a room reflected in foil: bright above, a dark band at eye level, a bounce below
    const up = -ny;
    const shine = clamp(0.44 + up * 0.75 + nx * -0.16);
    const band = Math.exp(-(((up + 0.12) / 0.13) ** 2)) * (1 - nz) * 0.6;
    const bounce = Math.exp(-(((up + 0.82) / 0.16) ** 2)) * 0.45;
    const spec = Math.max(0, nx * -0.42 + ny * -0.6 + nz * 0.68) ** 26;
    const edge = clamp(z[n] * 2.4);
    for (let q = 0; q < 3; q++) {
      let v = shine < 0.5 ? deep[q] + (base[q] - deep[q]) * shine * 2 : base[q] + (lite[q] - base[q]) * (shine - 0.5) * 1.5;
      v = v * (1 - band) + bounce * lite[q] * 0.7;
      v = v * (0.62 + 0.38 * edge) + spec * 235;
      d[n * 4 + q] = clamp(v, 0, 255);
    }
  }
  x.putImageData(im, 0, 0);
  return c;
}
