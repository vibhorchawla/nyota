/**
 * A small 3D stage for real-looking objects: turned brass, glass, paper, balloons and printed
 * photographs, lit by one warm lamp and the card's own picture reflected in anything shiny.
 * Every frame is drawn from scratch from `k` and `t`, so scrolling and the video agree.
 */
import { rgb } from "../card";
import { canvas, TAU } from "./paint";

/* ---------- where things are: column-major 4x4 matrices ---------- */
export type M4 = number[];
const mul = (a: M4, b: M4): M4 => Array.from({ length: 16 }, (_, i) => { const c = i >> 2; const r = i & 3; return a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]; });
const turn = (axis: 0 | 1 | 2, a: number): M4 => {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return axis === 0 ? [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1] : axis === 1 ? [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1] : [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
};
/** A place to put something. Each step happens inside the one before, like joints of an arm. */
export class At {
  constructor(readonly m: M4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]) {}
  to(x: number, y: number, z = 0) { return new At(mul(this.m, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1])); }
  x(a: number) { return new At(mul(this.m, turn(0, a))); }
  y(a: number) { return new At(mul(this.m, turn(1, a))); }
  z(a: number) { return new At(mul(this.m, turn(2, a))); }
  size(x: number, y = x, z = x) { return new At(mul(this.m, [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1])); }
}
export const at = (x = 0, y = 0, z = 0) => new At().to(x, y, z);

/* ---------- shapes: position, normal, uv ---------- */
export type Shape = { v: number[]; i: number[] };
/** Turned on a lathe: [radius, height] from the bottom up. */
export function lathe(profile: [number, number][], seg = 40): Shape {
  const v: number[] = [];
  const i: number[] = [];
  const n = profile.length;
  let along = 0;
  const run = profile.map(([r, y], k) => (along += k ? Math.hypot(r - profile[k - 1][0], y - profile[k - 1][1]) : 0));
  profile.forEach(([r, y], k) => {
    const a = profile[Math.max(0, k - 1)];
    const b = profile[Math.min(n - 1, k + 1)];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(dx, dy) || 1;
    for (let s = 0; s <= seg; s++) {
      const t = (s / seg) * TAU;
      v.push(r * Math.sin(t), y, r * Math.cos(t), (dy / l) * Math.sin(t), -dx / l, (dy / l) * Math.cos(t), s / seg, 1 - run[k] / along);
    }
    if (k) for (let s = 0; s < seg; s++) {
      const p = (k - 1) * (seg + 1) + s;
      i.push(p, p + 1, p + seg + 1, p + 1, p + seg + 2, p + seg + 1);
    }
  });
  return { v, i };
}
function sheet(cols = 24, rows = 24): Shape {
  const v: number[] = [];
  const i: number[] = [];
  for (let y = 0; y <= rows; y++) for (let x = 0; x <= cols; x++) v.push(x / cols - 0.5, 0.5 - y / rows, 0, 0, 0, 1, x / cols, y / rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const a = y * (cols + 1) + x; i.push(a, a + cols + 1, a + 1, a + 1, a + cols + 1, a + cols + 2); }
  return { v, i };
}
function box(): Shape {
  const v: number[] = [];
  const i: number[] = [];
  for (const [n, u] of [[[0, 0, 1], [1, 0, 0]], [[0, 0, -1], [-1, 0, 0]], [[1, 0, 0], [0, 0, -1]], [[-1, 0, 0], [0, 0, 1]], [[0, 1, 0], [1, 0, 0]], [[0, -1, 0], [1, 0, 0]]]) {
    const w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    const b = v.length / 8;
    for (const [s, t] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) v.push(...[0, 1, 2].map((c) => (n[c] + u[c] * s + w[c] * t) / 2), ...n, (s + 1) / 2, (1 - t) / 2);
    i.push(b, b + 2, b + 1, b, b + 3, b + 2);
  }
  return { v, i };
}
function torus(r: number, seg = 64, ring = 18, flat = 1): Shape {
  const v: number[] = [];
  const i: number[] = [];
  for (let a = 0; a <= seg; a++) for (let b = 0; b <= ring; b++) {
    const [s, t] = [(a / seg) * TAU, (b / ring) * TAU];
    const q = 1 + r * Math.cos(t);
    v.push(q * Math.cos(s), q * Math.sin(s), r * flat * Math.sin(t), Math.cos(t) * Math.cos(s), Math.cos(t) * Math.sin(s), Math.sin(t), a / seg, b / ring);
    if (a < seg && b < ring) { const p = a * (ring + 1) + b; i.push(p, p + ring + 1, p + 1, p + 1, p + ring + 1, p + ring + 2); }
  }
  return { v, i };
}
/** A flat outline given thickness with a rounded edge. Points run anticlockwise round a centre it can be seen from. */
function puffed(pts: [number, number][], deep: number): Shape {
  const v: number[] = [];
  const i: number[] = [];
  const n = pts.length;
  const rings = 8;
  for (const side of [1, -1]) for (let k = 0; k <= rings; k++) {
    const a = (k / rings) * (Math.PI / 2);
    const [s, z] = [Math.sin(a) ** 0.8, Math.cos(a)];
    pts.forEach(([x, y]) => { const l = Math.hypot(x, y) || 1; const m = Math.hypot((x / l) * s, (y / l) * s, z + 0.35); v.push(x * s, y * s, side * z * deep, ((x / l) * s) / m, ((y / l) * s) / m, (side * (z + 0.35)) / m, 0.5 + x * s * 0.5, 0.5 - y * s * 0.5); });
  }
  for (let side = 0; side < 2; side++) for (let k = 0; k < rings; k++) for (let p = 0; p < n; p++) {
    const b = side * (rings + 1) * n + k * n;
    i.push(b + p, b + ((p + 1) % n), b + n + p, b + ((p + 1) % n), b + n + ((p + 1) % n), b + n + p);
  }
  return { v, i };
}
const star: [number, number][] = Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * TAU + Math.PI / 2; const w = Math.abs((((i / 4) % 2) + 2) % 2 - 1); const r = 0.48 + 0.52 * w ** 1.25; return [Math.cos(a) * r, Math.sin(a) * r]; });
const heart: [number, number][] = Array.from({ length: 56 }, (_, i) => { const a = (i / 56) * TAU + Math.PI / 2; return [-(16 * Math.sin(a - Math.PI / 2) ** 3) / 17, (13 * Math.cos(a - Math.PI / 2) - 5 * Math.cos(2 * a - Math.PI) - 2 * Math.cos(3 * a - 1.5 * Math.PI) - Math.cos(4 * a - TAU)) / 17 + 0.12]; });
const arc = (r: number, from: number, to: number, n = 20, y = 0): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [Math.max(0, r * Math.cos(a)), y + r * Math.sin(a)]; });
const Q = Math.PI / 2;
/** A profile given by a few points, drawn as one smooth curve through them. */
const curve = (pts: [number, number][], n = 5): [number, number][] => {
  const out: [number, number][] = [];
  for (let k = 0; k < pts.length - 1; k++) for (let s = 0; s < n; s++) {
    const t = s / n;
    const [a, b, c, d] = [pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(pts.length - 1, k + 2)]];
    const at = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
    out.push([Math.max(0, at(0)), at(1)]);
  }
  return [...out, pts[pts.length - 1]];
};
/** Flat-faced things: folded paper, paper stars. Each triangle keeps its own hard edge. */
const facets = (tris: [number, number, number][][], uv: (p: [number, number, number]) => [number, number]): Shape => {
  const v: number[] = [];
  for (const [a, b, c] of tris) {
    const [p, q] = [b, c].map((z) => z.map((n, k) => n - a[k]));
    const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const l = Math.hypot(...n) || 1;
    for (const z of [a, b, c]) v.push(...z, n[0] / l, n[1] / l, n[2] / l, ...uv(z));
  }
  return { v, i: tris.flatMap((_, k) => [k * 3, k * 3 + 1, k * 3 + 2]) };
};
/** Round things that carry a whole picture on their face: `high` is how far each point stands up, out from the middle. */
const faced = (high: (r: number) => number, rings = 7, seg = 30): Shape => {
  const v: number[] = [];
  const i: number[] = [];
  for (let k = 0; k <= rings; k++) for (let s = 0; s <= seg; s++) {
    const r = (k / rings) ** 0.8;
    const a = (s / seg) * TAU;
    const slope = (high(Math.min(1, r + 0.01)) - high(Math.max(0, r - 0.01))) / 0.01;
    const l = Math.hypot(slope, 1);
    const [x, y] = [Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5];
    v.push(x, y, high(r), (-slope / l) * Math.cos(a), (-slope / l) * Math.sin(a), 1 / l, 0.5 + x, 0.5 - y);
    if (k && s < seg) { const p = k * (seg + 1) + s; i.push(p - seg - 1, p, p - seg, p - seg, p, p + 1); }
  }
  return { v, i };
};
/** Struck metal: two pictured faces and a rim. */
const medal = (): Shape => {
  const v: number[] = [];
  const i: number[] = [];
  const seg = 40;
  const t = 0.032;
  const rows: [number, number, number, number][] = [[0, t, 0, 1], [0.455, t, 0, 1], [0.475, t * 1.45, 0.3, 0.95], [0.495, t * 1.2, 0.8, 0.6], [0.5, 0, 1, 0], [0.495, -t * 1.2, 0.8, -0.6], [0.475, -t * 1.45, 0.3, -0.95], [0.455, -t, 0, -1], [0, -t, 0, -1]];
  rows.forEach(([r, z, nr, nz], k) => { for (let s = 0; s <= seg; s++) { const a = (s / seg) * TAU; const [x, y] = [Math.cos(a), Math.sin(a)]; v.push(x * r, y * r, z, x * nr, y * nr, nz, 0.5 + x * r * (k > 4 ? -1 : 1), 0.5 - y * r); if (k && s < seg) { const p = k * (seg + 1) + s; i.push(p - seg - 1, p, p - seg, p - seg, p, p + 1); } } });
  return { v, i };
};
/** Silk stretched over ten ribs: it sags between them, and the hem hangs in scallops. */
const canopy = (): Shape => {
  const v: number[] = [];
  const i: number[] = [];
  const [rings, seg] = [9, 60];
  const spot = (r: number, a: number): [number, number, number] => { const between = Math.abs(Math.sin(a * 5)); return [Math.sin(a) * r * (1 - 0.045 * between * r), -0.46 * r ** 1.7 - 0.05 * between * r * r, Math.cos(a) * r * (1 - 0.045 * between * r)]; };
  for (let k = 0; k <= rings; k++) for (let s = 0; s <= seg; s++) {
    const [r, a] = [Math.max(0.001, k / rings), (s / seg) * TAU];
    const p = spot(r, a);
    const [d, e] = [spot(r + 0.01, a).map((x, j) => x - p[j]), spot(r, a + 0.01).map((x, j) => x - p[j])];
    const n = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]];
    const l = (Math.hypot(...n) || 1) * (n[1] < 0 ? -1 : 1);
    v.push(...p, n[0] / l, n[1] / l, n[2] / l, 0.5 + p[0] * 0.5, 0.5 + p[2] * 0.5);
    if (k && s < seg) { const b = k * (seg + 1) + s; i.push(b - seg - 1, b, b - seg, b - seg, b, b + 1); }
  }
  return { v, i };
};
/** One lotus petal: it stands on its foot, hollow side towards you, and comes to a point. */
const petal = (): Shape => {
  const v: number[] = [];
  const i: number[] = [];
  const [cols, rows] = [8, 11];
  const spot = (s: number, t: number): [number, number, number] => { const w = 0.3 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1) ** 0.8) ** 0.85 * (1 - t ** 6) + 0.035 * (1 - t); return [s * w, t, 0.34 * (1 - Math.cos(s * w * 3.4)) + 0.3 * t * t - 0.14 * t - 0.1 * t ** 6]; };
  for (let r = 0; r <= rows; r++) for (let q = 0; q <= cols; q++) {
    const [s, t] = [(q / cols) * 2 - 1, r / rows];
    const near = Math.min(t, 0.96);
    const [p, o, a, b] = [spot(s, t), spot(s, near), spot(s + 0.02, near), spot(s, near + 0.01)];
    const [d, e] = [a.map((x, j) => x - o[j]), b.map((x, j) => x - o[j])];
    const n = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]];
    const l = (Math.hypot(...n) || 1) * (n[2] < 0 ? -1 : 1);
    v.push(...p, n[0] / l, n[1] / l, n[2] / l, q / cols, 1 - t);
    if (r && q) { const k = r * (cols + 1) + q; i.push(k - cols - 2, k - cols - 1, k - 1, k - cols - 1, k, k - 1); }
  }
  return { v, i };
};
/** A sheet of paper folded into a dart, nose away from you. */
const dart = (): Shape => {
  const side = (s: number): [number, number, number][][] => [[[0, 0, -1], [s * 0.05, 0.03, 1], [s * 0.66, 0.13, 0.96]], [[0, 0, -1], [0, -0.26, 0.98], [s * 0.05, 0.03, 1]], [[0, 0.012, -1], [s * 0.05, 0.045, 1], [s * 0.3, 0.085, 0.98]]];
  return facets([...side(1), ...side(-1)], ([x, y, z]) => [0.5 + (x + Math.sign(x || 1) * (y < 0 ? y * -0.6 : 0)) * 0.72, (z + 1) / 2]);
};
const paperStar = (): Shape => {
  const rim = Array.from({ length: 10 }, (_, k): [number, number, number] => { const a = (k / 10) * TAU + Q; const r = k % 2 ? 0.42 : 1; return [Math.cos(a) * r, Math.sin(a) * r, 0]; });
  return facets([1, -1].flatMap((s) => rim.map((p, k): [number, number, number][] => { const b = rim[(k + 1) % 10]; return s > 0 ? [[0, 0, 0.36], p, b] : [[0, 0, -0.36], b, p]; })), ([x, y]) => [0.5 + x * 0.48, 0.5 - y * 0.48]);
};
export const SHAPES = {
  sheet: () => sheet(),
  card: () => sheet(1, 1),
  box,
  ball: () => lathe(arc(1, -Q, Q, 30), 48),
  balloon: () => lathe([[0.001, -1.34], [0.09, -1.33], [0.035, -1.2], [0.1, -1.12], [0.34, -0.93], [0.62, -0.62], [0.85, -0.2], [0.94, 0.2], [0.88, 0.58], [0.66, 0.9], [0.34, 1.08], [0, 1.13]].map(([a, b]) => [a, b]), 44),
  tube: () => lathe([[1, -0.5], [1, 0.5]], 32),
  can: () => lathe([[0, -0.5], [1, -0.5], [1, -0.499], [1, 0.499], [1, 0.5], [0, 0.5]], 48),
  disc: () => lathe([[1, 0], [0, 0.0001]], 64),
  ring: () => torus(0.075, 72, 16),
  band: () => torus(0.12, 72, 16, 2.4),
  bell: () => lathe([[0.9, 0], [1, 0.02], [1.02, 0.07], [0.93, 0.16], [0.8, 0.3], [0.7, 0.55], [0.64, 0.85], [0.55, 1.08], [0.36, 1.24], [0.14, 1.31], [0.1, 1.36], [0.16, 1.42], [0.1, 1.5], [0, 1.52]], 56),
  drop: () => lathe([[0, -1], [0.42, -0.35], [0.5, -0.1], [0.34, 0.25], [0.1, 0.72], [0, 0.8]], 8),
  lantern: () => lathe([[0.62, -0.62], [0.7, -0.5], [0.8, 0], [0.84, 0.4], [0.74, 0.72], [0.45, 0.88], [0, 0.94]], 28),
  star: () => puffed(star, 0.16),
  heart: () => puffed(heart, 0.34),
  // things for the festivals
  wire: () => lathe([[1, -0.5], [1, 0.5]], 8),
  bead: () => lathe(arc(1, -Q, Q, 10), 16),
  hoop: () => torus(0.026, 60, 8, 1.7),
  pot: () => lathe(curve([[0, -0.86], [0.34, -0.83], [0.68, -0.64], [0.92, -0.3], [0.98, 0.04], [0.88, 0.38], [0.64, 0.6], [0.5, 0.7], [0.47, 0.8], [0.55, 0.9], [0.63, 0.94], [0.62, 0.99], [0.52, 0.98], [0.42, 0.86], [0.43, 0.7], [0.6, 0.45]], 4), 48),
  kalash: () => lathe(curve([[0, -0.84], [0.36, -0.84], [0.4, -0.78], [0.33, -0.7], [0.4, -0.64], [0.72, -0.44], [0.91, -0.1], [0.9, 0.16], [0.74, 0.46], [0.46, 0.64], [0.38, 0.76], [0.42, 0.88], [0.6, 1], [0.66, 1.03], [0.6, 1.05], [0.42, 0.94], [0.36, 0.8]], 4), 52),
  dish: () => lathe(curve([[0, -0.2], [0.3, -0.19], [0.66, -0.1], [0.92, 0.03], [1, 0.08], [0.99, 0.115], [0.94, 0.1], [0.66, -0.02], [0.3, -0.1], [0, -0.11]], 3), 44),
  stem: () => lathe(curve([[0.5, -0.5], [0.3, -0.46], [0.24, -0.36], [0.34, -0.3], [0.34, -0.26], [0.2, -0.2], [0.17, 0], [0.2, 0.14], [0.36, 0.2], [0.36, 0.25], [0.22, 0.31], [0.2, 0.42], [0.44, 0.5]], 3), 24),
  barrel: () => lathe(Array.from({ length: 13 }, (_, k): [number, number] => { const y = k / 12 - 0.5; return [1 - 0.9 * y * y, y]; }), 44),
  rim: () => lathe([[0.84, -0.12], [0.98, -0.12], [1, -0.1], [1, 0.1], [0.98, 0.12], [0.84, 0.12], [0.82, 0.1], [0.82, -0.1], [0.84, -0.12]], 72),
  dome: () => faced((r) => 0.3 * Math.sqrt(Math.max(0, 1 - r * r * 0.98)) - 0.04),
  skin: () => faced((r) => 0.035 * (1 - r * r), 5, 40),
  medal, canopy, petal, dart, paperStar,
};
export type ShapeName = keyof typeof SHAPES;

/* ---------- what things are made of ---------- */
export type Paint = {
  pic?: HTMLCanvasElement | HTMLImageElement | null;
  color?: string;
  /** 0 paper, 1 mirror-bright metal. */
  metal?: number;
  /** Sharpness of the highlight and how much of the room is reflected. */
  gloss?: number;
  /** Light it gives off by itself. */
  glow?: number;
  a?: number;
  /** Curls a sheet round its width, in radians. */
  bend?: number;
  /** Ripples a sheet like cloth. */
  wave?: number;
  /** Glass: clear where you look straight through, bright at the edges. */
  glass?: boolean;
  /** Repeats of the picture. */
  tile?: [number, number];
  /** Shows on the back of a sheet, in place of plain paper. */
  back?: HTMLCanvasElement | HTMLImageElement | null;
};
type Job = { shape: ShapeName; m: M4; p: Paint; far: number };

const VERT = `#version 300 es
in vec3 p; in vec3 n; in vec2 q; uniform mat4 m; uniform mat4 cam; uniform vec4 lens; uniform vec2 bend; uniform float t; uniform vec2 tile;
out vec3 N; out vec3 P; out vec2 uv; out float D;
void main() {
  vec3 a = p; vec3 b = n;
  if (abs(bend.x) > .002) { float r = 1. / bend.x; float g = p.x * bend.x; a.x = sin(g) * (r - p.z); a.z = r - cos(g) * (r - p.z); b = vec3(-sin(g), 0., cos(g)) * n.z; }
  if (abs(bend.y) > .0005) { float f = (p.x + .5); float w = sin(p.x * 9. - t * 2.6 + p.y * 3.) * bend.y * f; a.z += w; b = normalize(vec3(-cos(p.x * 9. - t * 2.6 + p.y * 3.) * 9. * bend.y * f, -cos(p.x * 9. - t * 2.6 + p.y * 3.) * 3. * bend.y * f, 1.)); }
  vec4 w = m * vec4(a, 1.); P = w.xyz;
  mat3 k = mat3(m); N = k[0] * b.x / dot(k[0], k[0]) + k[1] * b.y / dot(k[1], k[1]) + k[2] * b.z / dot(k[2], k[2]);
  vec4 e = cam * w; D = -e.z; uv = q * tile;
  gl_Position = vec4(e.x * lens.x - lens.z * e.z, e.y * lens.y, -e.z - .1, -e.z);
}`;
const FRAG = `#version 300 es
precision highp float; in vec3 N; in vec3 P; in vec2 uv; in float D;
uniform sampler2D pic; uniform sampler2D rear; uniform sampler2D room; uniform vec4 col; uniform vec4 stuff; uniform vec3 eye; uniform vec3 lamp; uniform vec3 warm; uniform vec4 fog; uniform vec3 has; uniform float dim; out vec4 o;
void main() {
  vec3 n = normalize(N); vec3 v = normalize(eye - P); bool back = dot(n, v) < 0.; if (back) n = -n;
  vec4 c = col; if (has.x > .5) { vec4 x = back && has.z > .5 ? texture(rear, vec2(1. - uv.x, uv.y)) : texture(pic, uv); if (back && has.z < .5 && has.z > .2) x.rgb = vec3(.93, .9, .85); c *= vec4(x.a > 0. ? x.rgb / x.a : vec3(0.), x.a); }
  c.rgb = pow(c.rgb, vec3(2.2));
  float metal = stuff.x, gloss = stuff.y, glow = stuff.z;
  vec3 l = normalize(lamp - P); float d = max(dot(n, l), 0.); float soft = min(.22, dim * .65), wrap = d * (1. - soft) + soft * max(dot(n, l) * .5 + .5, 0.);
  vec3 r = reflect(-v, n); float f = pow(1. - max(dot(n, v), 0.), 4.);
  vec2 e = vec2(atan(r.x, r.z) / 6.2832 + .5, .5 - asin(clamp(r.y, -1., 1.)) / 3.1416);
  vec3 env = pow(textureLod(room, e, mix(5., 1.5, gloss)).rgb, vec3(2.2)) * 1.15;
  // metal keeps its own colour, whatever colour the room is
  env = mix(env, vec3(dot(env, vec3(.3, .55, .15))), metal * .7);
  // two soft windows, the way a studio lights silver
  env += warm * (smoothstep(.1, .02, abs(e.x - .34)) * smoothstep(.34, .2, abs(e.y - .34)) * 1.5 + smoothstep(.06, .0, abs(e.x - .7)) * smoothstep(.3, .2, abs(e.y - .4)) * .8);
  float s = pow(max(dot(n, normalize(l + v)), 0.), mix(8., 160., gloss)) * gloss * 1.4;
  vec3 lit = c.rgb * (vec3(dim) + warm * wrap * .95) * (1. - metal);
  lit += c.rgb * env * metal * 1.5 + env * gloss * (1. - metal) * (.06 + f * .7) + warm * s;
  lit = mix(lit, c.rgb, clamp(glow, 0., 1.)) + c.rgb * max(glow - 1., 0.);
  float a = c.a;
  if (has.y > .5) { a *= clamp(.16 + f * 1.1 + s + dot(env, vec3(.2)), 0., 1.); lit = env * (.5 + f) + c.rgb * .22 + warm * s * 1.5; }
  lit = mix(lit, pow(fog.rgb, vec3(2.2)), clamp((D - fog.w) / (fog.w * 1.6), 0., .92) * (1. - .7 * clamp(glow, 0., 1.)));
  lit = lit / (1. + lit * .22);
  a *= smoothstep(.12, .5, D); if (a < .012) discard;
  o = vec4(pow(lit, vec3(.4545)) * a, a);
}`;

type Made = { vao: WebGLVertexArrayObject; n: number };
type Gpu = { gl: WebGL2RenderingContext; el: HTMLCanvasElement; u: (n: string) => WebGLUniformLocation | null; shapes: Map<string, Made>; pics: Map<object, WebGLTexture>; blank: WebGLTexture };
let gpu: Gpu | null | undefined;
function start(): Gpu | null {
  const el = document.createElement("canvas");
  const gl = el.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  ["p", "n", "q"].forEach((n, i) => gl.bindAttribLocation(prog, i, n));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  el.addEventListener("webglcontextlost", () => { gpu = undefined; });
  const names = new Map<string, WebGLUniformLocation | null>();
  const blank = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, blank);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
  const u = (n: string) => { if (!names.has(n)) names.set(n, gl.getUniformLocation(prog, n)); return names.get(n)!; };
  gl.uniform1i(u("pic"), 0);
  gl.uniform1i(u("rear"), 1);
  gl.uniform1i(u("room"), 2);
  return { gl, el, u, shapes: new Map(), pics: new Map(), blank };
}
function shapeOf(g: Gpu, name: ShapeName): Made {
  const had = g.shapes.get(name);
  if (had) return had;
  const { gl } = g;
  const s = SHAPES[name]();
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(s.v), gl.STATIC_DRAW);
  [3, 3, 2].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, [0, 12, 24][i]); });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(s.i), gl.STATIC_DRAW);
  const made = { vao, n: s.i.length };
  g.shapes.set(name, made);
  return made;
}
function picOf(g: Gpu, pic: HTMLCanvasElement | HTMLImageElement): WebGLTexture {
  const { gl, pics } = g;
  let tex = pics.get(pic);
  if (tex) return tex;
  if (pics.size > 60) {
    const [k, old] = pics.entries().next().value!;
    gl.deleteTexture(old);
    pics.delete(k);
  }
  tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const any = gl.getExtension("EXT_texture_filter_anisotropic");
  if (any) gl.texParameterf(gl.TEXTURE_2D, any.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  pics.set(pic, tex);
  return tex;
}

export type Light = { lamp: [number, number, number]; warm: string; strength?: number; fog: string; clear: number; room: HTMLCanvasElement | null; /** light in the shadows */ dim?: number };
export type Eye = { from: [number, number, number]; to: [number, number, number]; /** how close the lens is: 1 frames two units across at a distance of `zoom * 2` */ zoom?: number; roll?: number; /** slides the whole view across, -1 to 1 */ shift?: number };

/** Collects what is on the stage for one frame, then draws it. */
export class Cast {
  private jobs: Job[] = [];
  constructor(private eye: Eye, private light: Light, private t: number) {}
  add(shape: ShapeName, where: At, p: Paint = {}) {
    if ((p.a ?? 1) < 0.01) return;
    const [x, y, z] = [where.m[12], where.m[13], where.m[14]];
    this.jobs.push({ shape, m: where.m, p, far: Math.hypot(x - this.eye.from[0], y - this.eye.from[1], z - this.eye.from[2]) });
  }
  /** `w` by `h` pixels on a clear ground, or null when this device can't. */
  draw(w: number, h: number): HTMLCanvasElement | null {
    if (gpu === undefined) gpu = start();
    if (!gpu || gpu.gl.isContextLost()) return null;
    const { gl, el, u } = gpu;
    [w, h] = [Math.max(2, Math.round(w)), Math.max(2, Math.round(h))];
    if (el.width !== w || el.height !== h) [el.width, el.height] = [w, h];
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const { from, to, zoom = 1, roll = 0, shift = 0 } = this.eye;
    const f = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
    const yaw = Math.atan2(f[0], -f[2]);
    const pitch = Math.atan2(f[1], Math.hypot(f[0], f[2]));
    const cam = new At().z(-roll).x(-pitch).y(yaw).to(-from[0], -from[1], -from[2]);
    gl.uniformMatrix4fv(u("cam"), false, cam.m);
    const k = zoom * 2;
    gl.uniform4f(u("lens"), w > h ? (k * h) / w : k, w > h ? k : (k * w) / h, shift, 0);
    gl.uniform3f(u("eye"), ...from);
    gl.uniform3f(u("lamp"), ...this.light.lamp);
    const warm = rgb(this.light.warm).map((x) => (x / 255) ** 2.2 * (this.light.strength ?? 1));
    gl.uniform3f(u("warm"), warm[0], warm[1], warm[2]);
    const fog = rgb(this.light.fog);
    gl.uniform4f(u("fog"), fog[0] / 255, fog[1] / 255, fog[2] / 255, this.light.clear);
    gl.uniform1f(u("t"), this.t);
    gl.uniform1f(u("dim"), this.light.dim ?? 0.34);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.light.room ? picOf(gpu, this.light.room) : gpu.blank);
    const clear = (j: Job) => !!j.p.glass || (j.p.a ?? 1) < 0.99;
    const order = [...this.jobs.filter((j) => !clear(j)), ...this.jobs.filter(clear).sort((a, b) => b.far - a.far)];
    for (const { shape, m, p } of order) {
      const s = shapeOf(gpu, shape);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, p.back ? picOf(gpu, p.back) : gpu.blank);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, p.pic ? picOf(gpu, p.pic) : gpu.blank);
      gl.bindVertexArray(s.vao);
      const c = rgb(p.color ?? "#ffffff");
      gl.uniformMatrix4fv(u("m"), false, m);
      gl.uniform4f(u("col"), c[0] / 255, c[1] / 255, c[2] / 255, p.a ?? 1);
      gl.uniform4f(u("stuff"), p.metal ?? 0, p.gloss ?? 0.15, p.glow ?? 0, 0);
      gl.uniform2f(u("bend"), shape === "sheet" ? p.bend ?? 0 : 0, shape === "sheet" ? p.wave ?? 0 : 0);
      gl.uniform2f(u("tile"), ...(p.tile ?? [1, 1]));
      gl.uniform3f(u("has"), p.pic ? 1 : 0, p.glass ? 1 : 0, p.back ? 1 : p.back === null ? 0.3 : 0);
      gl.depthMask(!p.glass && (p.a ?? 1) > 0.5);
      gl.drawElements(gl.TRIANGLES, s.n, gl.UNSIGNED_SHORT, 0);
    }
    return el;
  }
}

/** A soft round shadow or glow to lay under or behind something. */
export function blob(color: string): HTMLCanvasElement {
  const [c, x] = canvas(128, 128);
  const [r, g, b] = rgb(color);
  const grad = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let i = 0; i <= 8; i++) grad.addColorStop(i / 8, `rgba(${r},${g},${b},${(1 - i / 8) ** 2})`);
  x.fillStyle = grad;
  x.fillRect(0, 0, 128, 128);
  return c;
}
