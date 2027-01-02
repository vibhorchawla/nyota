/** Instruments that are struck or plucked and then left to ring. */
import { clamp, eq, hz, rng, sin1, SR, TAU, type Buf, type Eq } from "./dsp.ts";

type Str = {
  ring: number; /** seconds to die away at middle C */ bright: number; /** where it's plucked, along the string */ at: number;
  /** the flat bridge that makes a sitar buzz */ buzz?: number; /** a second string beside it, cents apart */ pair?: number;
  body?: Eq[]; /** sound of the plectrum */ nail?: number; cut?: number;
};
const STRINGS = {
  sitar: { ring: 3.2, bright: 0.86, at: 0.09, buzz: 1, body: [{ type: "peak", f: 420, q: 1.2, db: 4 }, { type: "peak", f: 2900, q: 1, db: 5 }, { type: "high", f: 150 }], nail: 0.35 },
  tanpura: { ring: 7, bright: 0.8, at: 0.32, buzz: 1.5, body: [{ type: "peak", f: 320, q: 1, db: 3 }, { type: "peak", f: 1900, q: 0.8, db: 4 }, { type: "high", f: 90 }] },
  veena: { ring: 3.6, bright: 0.6, at: 0.14, buzz: 0.5, body: [{ type: "peak", f: 240, q: 1.2, db: 4 }, { type: "peak", f: 900, q: 1, db: 3 }, { type: "high", f: 90 }], nail: 0.2 },
  rabab: { ring: 0.9, bright: 0.72, at: 0.1, body: [{ type: "peak", f: 330, q: 1.4, db: 6 }, { type: "peak", f: 1500, q: 1, db: 3 }, { type: "high", f: 110 }], nail: 0.4 },
  oud: { ring: 1.3, bright: 0.5, at: 0.16, pair: 5, body: [{ type: "peak", f: 200, q: 1.3, db: 4 }, { type: "peak", f: 750, q: 1, db: 3 }, { type: "high", f: 80 }], nail: 0.25 },
  tumbi: { ring: 0.32, bright: 1, at: 0.05, buzz: 0.25, body: [{ type: "peak", f: 1700, q: 1, db: 6 }, { type: "peak", f: 3600, q: 1.2, db: 4 }, { type: "high", f: 320 }], nail: 0.6 },
  dotara: { ring: 0.8, bright: 0.8, at: 0.1, pair: 4, body: [{ type: "peak", f: 520, q: 1.2, db: 5 }, { type: "peak", f: 2200, q: 1, db: 3 }, { type: "high", f: 160 }], nail: 0.4 },
  mandolin: { ring: 1, bright: 0.92, at: 0.1, pair: 7, body: [{ type: "peak", f: 450, q: 1, db: 3 }, { type: "peak", f: 2500, q: 1, db: 3 }, { type: "high", f: 180 }], nail: 0.35 },
  guitar: { ring: 2.1, bright: 0.66, at: 0.17, body: [{ type: "peak", f: 110, q: 2, db: 4 }, { type: "peak", f: 215, q: 2, db: 3 }, { type: "peak", f: 3200, q: 0.9, db: 3 }, { type: "high", f: 75 }], nail: 0.18 },
  nylon: { ring: 1.6, bright: 0.4, at: 0.2, body: [{ type: "peak", f: 105, q: 2, db: 4 }, { type: "peak", f: 230, q: 2, db: 4 }, { type: "high", f: 75 }], nail: 0.1 },
  ukulele: { ring: 0.7, bright: 0.5, at: 0.2, body: [{ type: "peak", f: 380, q: 1.6, db: 5 }, { type: "peak", f: 700, q: 1.5, db: 3 }, { type: "high", f: 180 }], nail: 0.14 },
  harp: { ring: 2.8, bright: 0.5, at: 0.3, body: [{ type: "peak", f: 260, q: 1, db: 3 }, { type: "high", f: 90 }] },
  santoor: { ring: 2.4, bright: 0.96, at: 0.06, pair: 6, body: [{ type: "peak", f: 1200, q: 0.9, db: 3 }, { type: "peak", f: 4200, q: 0.9, db: 4 }, { type: "high", f: 200 }], nail: 0.5 },
  upright: { ring: 1.1, bright: 0.26, at: 0.2, body: [{ type: "peak", f: 95, q: 1.2, db: 4 }, { type: "peak", f: 700, q: 1, db: 2 }, { type: "high", f: 38 }], nail: 0.12 },
  ebass: { ring: 1.5, bright: 0.36, at: 0.13, body: [{ type: "peak", f: 80, q: 1, db: 3 }, { type: "peak", f: 900, q: 1, db: 2 }, { type: "high", f: 36 }], nail: 0.1 },
} satisfies Record<string, Str>;
export type StringName = keyof typeof STRINGS;

/** One string: a loop of sound as long as one wave, losing a little each time round. `to` bends it, as a sitar player pulls. */
function pluck(o: Str, m: number, d: number, v: number, seed: number, bend?: { to: number; at: number; over: number }): Buf {
  const f0 = hz(m), n = Math.round(d * SR), out = new Float32Array(n), r = rng(seed * 991 + Math.round(m * 31));
  const size = 4096, mask = size - 1, line = new Float32Array(size), period = SR / f0;
  const len = Math.round(period), shape = new Float32Array(len), soft = 0.12 + 0.86 * o.bright * (0.55 + 0.45 * v);
  let lp = 0;
  for (let i = 0; i < len; i++) { lp += (r() * 2 - 1 - lp) * soft; shape[i] = lp; }
  const skip = Math.max(1, Math.round(len * o.at));
  let mean = 0;
  for (let i = 0; i < len; i++) { line[i] = shape[i] - 0.92 * shape[(i - skip + len) % len]; mean += line[i] / len; }
  let peak = 0;
  for (let i = 0; i < len; i++) { line[i] -= mean; peak = Math.max(peak, Math.abs(line[i])); }
  for (let i = 0; i < len; i++) line[i] *= (0.5 + 0.5 * v) / (peak || 1);
  const t60 = o.ring * (262 / f0) ** 0.45, a = clamp(0.06 + (1 - o.bright) * 0.42 + f0 / 30000, 0.03, 0.6);
  let w = len, y1 = 0, slow = 0, f = f0, buzz = 0, ap = 0;
  for (let i = 0; i < n; i++, w++) {
    if (bend && !(i & 31)) { const k = clamp((i / SR - bend.at) / bend.over); f = hz(m + (bend.to - m) * k * k * (3 - 2 * k)); }
    const g = 10 ** (-3 / (f * t60));
    let back = SR / f - a / (1 - a + 0.0001) * 0 - 0.5 * a * 2;
    if (o.buzz) back -= o.buzz * 0.55 * Math.min(1, Math.abs(slow) * 2.4);
    const at = w - back, j = Math.floor(at), x = at - j;
    // four points, so high notes stay bright and in tune
    const p0 = line[(j - 1) & mask], p1 = line[j & mask], p2 = line[(j + 1) & mask], p3 = line[(j + 2) & mask];
    const s = p1 + 0.5 * x * (p2 - p0 + x * (2 * p0 - 5 * p1 + 4 * p2 - p3 + x * (3 * (p1 - p2) + p3 - p0)));
    y1 = s * (1 - a) + y1 * a;
    line[w & mask] = y1 * g;
    slow += (s - slow) * 0.25;
    let y = s;
    if (o.buzz) { const k = Math.tanh(s * 9) * Math.min(1, i / 900); ap += (k - ap) * 0.2; buzz = k - ap; y += buzz * 0.16 * o.buzz * Math.min(1, Math.abs(slow) * 3 + 0.12); }
    out[i] = y;
  }
  return out;
}
const cache = new Map<string, Buf>();
const done = (x: Buf, d: number, rel = 0.05) => { const k = Math.min(x.length, Math.round(rel * SR)); for (let i = 0; i < k; i++) x[x.length - 1 - i] *= i / k; void d; return x; };
/** `stop` damps the string when the next note comes, as a hand does. */
export function string(name: StringName, m: number, d: number, v: number, seed = 1, bend?: { to: number; at: number; over: number }): Buf {
  const o: Str = STRINGS[name];
  const q = Math.round(v * 5) / 5, key = `${name}|${m}|${d.toFixed(2)}|${q}|${seed % 3}|${bend ? `${bend.to}|${bend.at.toFixed(2)}|${bend.over.toFixed(2)}` : ""}`;
  let x = cache.get(key);
  if (x) return x;
  x = pluck(o, m, d, q, seed % 3, bend);
  if (o.pair) { const b = pluck(o, m + o.pair / 100, d, q * 0.95, (seed % 3) + 9, bend && { ...bend, to: bend.to + o.pair / 100 }); const late = Math.round(0.004 * SR); for (let i = x.length - 1; i >= 0; i--) x[i] = x[i] * 0.62 + (i >= late ? b[i - late] * 0.56 : 0); }
  if (o.nail) { const r = rng(77 + seed); let hp = 0; for (let i = 0; i < 500 && i < x.length; i++) { const k = r() * 2 - 1; x[i] += (k - hp) * o.nail * q * 0.34 * Math.exp(-i / 70); hp = k; } }
  for (const e of o.body ?? []) eq(x, e);
  cache.set(key, done(x, d, Math.min(0.09, d * 0.3)));
  return x;
}

/** [times the pitch, loudness, seconds to die away] */
export type Mode = [number, number, number];
export function modes(f: number, d: number, list: Mode[], attack = 0.001, fixed = false): Buf {
  const n = Math.round(d * SR), out = new Float32Array(n);
  for (const [k, amp, t60] of list) {
    const w = (TAU * (fixed ? k : f * k)) / SR;
    if (w > Math.PI * 0.85) continue;
    const c = Math.cos(w), s = Math.sin(w), g = 10 ** (-3 / (t60 * SR));
    let x = 0, y = amp;
    for (let i = 0; i < n; i++) { const a = (x * c + y * s) * g; y = (y * c - x * s) * g; x = a; out[i] += a; }
  }
  const a = Math.max(8, attack * SR), e = Math.min(n, 1500);
  for (let i = 0; i < a && i < n; i++) out[i] *= i / a;
  for (let i = 0; i < e; i++) out[n - 1 - i] *= i / e;
  return out;
}
const knock = (x: Buf, loud: number, fall: number, cut: number, seed: number) => { const r = rng(seed); let lp = 0; for (let i = 0; i < x.length && i < fall * SR * 7; i++) { lp += (r() * 2 - 1 - lp) * cut; x[i] += lp * loud * Math.exp(-i / SR / fall); } return x; };

export function piano(m: number, d: number, v: number, soft = false): Buf {
  const key = `piano|${m}|${d.toFixed(2)}|${Math.round(v * 6)}|${soft}`, old = cache.get(key);
  if (old) return old;
  const f = hz(m), b = 0.00012 * 2 ** ((m - 60) / 14), list: Mode[] = [], long = 7.5 * 2 ** ((60 - m) / 17);
  const dark = (soft ? 2.1 : 1.45) - v * 0.55;
  for (let h = 1; h <= 18; h++) {
    const k = h * Math.sqrt(1 + b * h * h), a = (h ** -dark) * (Math.abs(Math.sin(Math.PI * h * 0.122)) + 0.12) * (h > 9 && soft ? 0.3 : 1);
    // each key has strings a hair apart: a quick bloom, then a long tail
    list.push([k * 0.99975, a * 0.62, (long / (1 + h * 0.34)) * 0.45], [k * 1.00022, a * 0.5, long / (1 + h * 0.3)]);
  }
  const x = modes(f, d + 0.25, list, 0.0012);
  knock(x, 0.16 * v, 0.008, 0.25, m); knock(x, 0.05, 0.03, 0.03, m + 3);
  const rel = Math.round(0.25 * SR); for (let i = 0; i < rel; i++) x[x.length - 1 - i] *= (i / rel) ** 2;
  let p = 0; for (const s of x) p = Math.max(p, Math.abs(s)); for (let i = 0; i < x.length; i++) x[i] *= (0.35 + 0.65 * v) / p;
  cache.set(key, x);
  return x;
}
export function epiano(m: number, d: number, v: number): Buf {
  const n = Math.round((d + 0.3) * SR), x = new Float32Array(n), f = hz(m) / SR;
  for (let i = 0; i < n; i++) {
    const t = i / SR, e = Math.exp(-t / (1.5 * 2 ** ((60 - m) / 24))), tine = Math.exp(-t / 0.35) * (0.3 + v * 0.5);
    x[i] = (sin1(i * f + 0.28 * v * Math.exp(-t / 0.6) * sin1(i * f)) * 0.8 + 0.14 * tine * sin1(i * f * 14.02) * Math.exp(-t / 0.05) + 0.12 * sin1(i * f * 2.001) * e) * e * Math.min(1, i / 90) * (1 + 0.1 * Math.sin(TAU * 4.6 * t));
    if (t > d) x[i] *= Math.max(0, 1 - (t - d) / 0.3);
  }
  for (let i = 0; i < n; i++) x[i] *= 0.4 + 0.6 * v;
  return x;
}
export const BELLS = {
  musicbox: (f: number) => modes(f, 2.6, [[1, 0.62, 2.1], [2.0, 0.07, 1], [3.01, 0.05, 0.6], [6.27, 0.1, 0.35], [10.1, 0.03, 0.12]]),
  glock: (f: number) => modes(f, 2.4, [[1, 0.6, 2], [2.76, 0.2, 0.9], [5.4, 0.1, 0.35], [8.9, 0.04, 0.14]]),
  marimba: (f: number) => knock(modes(f, 1, [[1, 0.8, 0.75], [3.93, 0.2, 0.2], [9.2, 0.07, 0.06]]), 0.05, 0.01, 0.2, 5),
  kalimba: (f: number) => knock(modes(f, 1.6, [[1, 0.75, 1.3], [5.8, 0.09, 0.16], [2.02, 0.08, 0.5]]), 0.08, 0.006, 0.4, 9),
  bell: (f: number) => modes(f, 4, [[0.5, 0.16, 4], [1, 0.42, 3.2], [1.2, 0.2, 2.2], [1.5, 0.12, 1.8], [2, 0.26, 1.6], [2.51, 0.1, 1], [3.01, 0.08, 0.8], [4.1, 0.05, 0.5]]),
  bowl: (f: number) => { const x = modes(f, 7, [[1, 0.55, 7], [1.004, 0.4, 7], [2.72, 0.24, 4.2], [2.731, 0.16, 4], [5.1, 0.08, 1.8], [8.1, 0.03, 0.8]], 0.02); return x; },
  tubular: (f: number) => modes(f, 4, [[1, 0.3, 3.6], [2.0, 0.34, 3], [3.0, 0.3, 2.2], [4.16, 0.2, 1.5], [5.43, 0.12, 1], [6.8, 0.06, 0.6]]),
  jaltarang: (f: number) => modes(f, 1.8, [[1, 0.65, 1.5], [2.68, 0.1, 0.5], [4.9, 0.06, 0.2]]),
};
export type BellName = keyof typeof BELLS;
export function bell(name: BellName, m: number): Buf {
  const key = `${name}|${m}`;
  let x = cache.get(key);
  if (!x) cache.set(key, (x = BELLS[name](hz(m))));
  return x;
}
