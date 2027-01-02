/** Filters, rooms and levels: the studio everything in the soundtrack library is recorded in. */
export const SR = 44100;
export const TAU = Math.PI * 2;
export type Buf = Float32Array;
export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

const SIZE = 4096;
const SINE = Float32Array.from({ length: SIZE + 1 }, (_, i) => Math.sin((i / SIZE) * TAU));
/** Sine of a phase counted in turns. */
export function sin1(p: number) {
  const x = (p - Math.floor(p)) * SIZE;
  const i = x | 0;
  return SINE[i] + (SINE[i + 1] - SINE[i]) * (x - i);
}

export type Eq = { type: "low" | "high" | "peak" | "lowshelf" | "highshelf" | "band"; f: number; q?: number; db?: number };
/** One biquad (RBJ cookbook), in place. */
export function eq(x: Buf, { type, f, q = 0.707, db = 0 }: Eq): Buf {
  const w = (TAU * Math.min(f, SR * 0.48)) / SR;
  const c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = 10 ** (db / 40), r = 2 * Math.sqrt(A) * al;
  let b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = -2 * c, a2 = 1 - al;
  if (type === "low") [b0, b1, b2, a0] = [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al];
  else if (type === "high") [b0, b1, b2, a0] = [(1 + c) / 2, -1 - c, (1 + c) / 2, 1 + al];
  else if (type === "band") [b0, b1, b2, a0] = [al, 0, -al, 1 + al];
  else if (type === "peak") [b0, b1, b2, a0, a2] = [1 + al * A, -2 * c, 1 - al * A, 1 + al / A, 1 - al / A];
  else if (type === "lowshelf") [b0, b1, b2, a0, a1, a2] = [A * (A + 1 - (A - 1) * c + r), 2 * A * (A - 1 - (A + 1) * c), A * (A + 1 - (A - 1) * c - r), A + 1 + (A - 1) * c + r, -2 * (A - 1 + (A + 1) * c), A + 1 + (A - 1) * c - r];
  else [b0, b1, b2, a0, a1, a2] = [A * (A + 1 + (A - 1) * c + r), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - r), A + 1 - (A - 1) * c + r, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - r];
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i];
    const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = v; y2 = y1; y1 = y;
    x[i] = y;
  }
  return x;
}

/** A filter whose cutoff moves, for synths. */
export function sweep(x: Buf, cutoff: (i: number) => number, q = 0.8): Buf {
  let a = 0, b = 0, g = 0;
  for (let i = 0; i < x.length; i++) {
    if (!(i & 15)) g = Math.tan((Math.PI * clamp(cutoff(i), 30, SR * 0.45)) / SR);
    const k = 1 / q;
    const h = (x[i] - a * (g + k) - b) / (1 + g * (g + k));
    const bp = g * h + a;
    a = g * h + bp;
    const lp = g * bp + b;
    b = g * bp + lp;
    x[i] = lp;
  }
  return x;
}

export const SPACES = {
  room: { t60: 0.85, size: 0.6, damp: 0.38, pre: 0.008 },
  hall: { t60: 2.1, size: 1, damp: 0.34, pre: 0.022 },
  temple: { t60: 3.1, size: 1.25, damp: 0.42, pre: 0.03 },
};
export type Space = keyof typeof SPACES;
/** Eight delays feeding one another, each losing a little treble a lap: a smooth room rather than a metallic one. */
export function reverb(inL: Buf, inR: Buf, space: Space): [Buf, Buf] {
  const { t60, size, damp, pre } = SPACES[space];
  const n = inL.length;
  const outL = new Float32Array(n), outR = new Float32Array(n);
  const smear = (x: Buf, lens: number[]) => {
    let y = x;
    for (const len of lens) {
      const buf = new Float32Array(len), z = new Float32Array(n);
      for (let i = 0, p = 0; i < n; i++) { const b = buf[p]; const v = y[i] - 0.62 * b; z[i] = b + 0.62 * v; buf[p] = v; if (++p === len) p = 0; }
      y = z;
    }
    return y;
  };
  const a = smear(inL, [142, 379, 107, 277]), b = smear(inR, [151, 353, 113, 263]);
  const lens = [1433, 1601, 1867, 2053, 2251, 2399, 2617, 2797].map((l) => Math.round(l * size));
  const g = lens.map((l) => 10 ** ((-3 * l) / SR / t60));
  const lines = lens.map((l) => new Float32Array(l + 40));
  const pos = lens.map(() => 0), lp = new Float32Array(8), v = new Float32Array(8);
  const skip = Math.round(pre * SR);
  for (let i = 0; i < n; i++) {
    const xl = i >= skip ? a[i - skip] : 0, xr = i >= skip ? b[i - skip] : 0;
    let sum = 0;
    for (let k = 0; k < 8; k++) {
      const line = lines[k], size = line.length;
      // the walls breathe very slightly, which stops ringing
      const back = lens[k] + 8 + 7 * sin1(i * (0.00001 + k * 0.0000021) + k * 0.13);
      let r = pos[k] - back; if (r < 0) r += size;
      const j = r | 0, fr = r - j;
      const s = line[j] + (line[j + 1 === size ? 0 : j + 1] - line[j]) * fr;
      lp[k] += (s - lp[k]) * (1 - damp);
      v[k] = lp[k] * g[k];
      sum += v[k];
    }
    sum *= 0.25;
    for (let k = 0; k < 8; k++) { const line = lines[k]; line[pos[k]] = v[k] - sum + (k & 1 ? xr : xl); if (++pos[k] === line.length) pos[k] = 0; }
    outL[i] = (v[0] - v[2] + v[4] - v[6]) * 0.5;
    outR[i] = (v[1] - v[3] + v[5] - v[7]) * 0.5;
  }
  for (const o of [outL, outR]) { eq(o, { type: "high", f: 180 }); eq(o, { type: "highshelf", f: 6500, db: -4 }); }
  return [outL, outR];
}

/** Echoes that cross from side to side. */
export function pingpong(x: Buf, seconds: number, back = 0.36): [Buf, Buf] {
  const d = Math.round(seconds * SR), n = x.length;
  const L = new Float32Array(n), R = new Float32Array(n);
  let la = 0, lb = 0;
  for (let i = d; i < n; i++) {
    la += ((x[i - d] + R[i - d] * back) - la) * 0.42;
    lb += (L[i - d] - lb) * 0.42;
    L[i] = la; R[i] = lb * 0.85;
  }
  return [L, R];
}

/** Evens out a stereo pair together. */
export function compress(L: Buf, R: Buf, { at = 0.25, ratio = 2.5, attack = 0.012, release = 0.16, gain = 1 }) {
  const up = Math.exp(-1 / (attack * SR)), down = Math.exp(-1 / (release * SR));
  let e = 0;
  for (let i = 0; i < L.length; i++) {
    const p = Math.max(Math.abs(L[i]), Math.abs(R[i]));
    e = p + (e - p) * (p > e ? up : down);
    const g = (e > at ? (e / at) ** (1 / ratio - 1) : 1) * gain;
    L[i] *= g; R[i] *= g;
  }
}
/** Looks 4 ms ahead, so a drum is turned down before it clips, not after. */
export function limit(L: Buf, R: Buf, top = 0.87) {
  const ahead = Math.round(0.004 * SR), n = L.length, need = new Float32Array(n).fill(1);
  for (let i = 0; i < n; i++) { const p = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (p > top) { const g = top / p; for (let j = Math.max(0, i - ahead); j <= i; j++) if (need[j] > g) need[j] = g; } }
  let g = 1;
  const rel = 1 - Math.exp(-1 / (0.09 * SR)), att = 1 - Math.exp(-1 / (0.0009 * SR));
  for (let i = 0; i < n; i++) {
    g += (need[i] - g) * (need[i] < g ? att : rel);
    L[i] = clamp(L[i] * g, -0.93, 0.93); R[i] = clamp(R[i] * g, -0.93, 0.93);
  }
}
/** Integrated loudness, as broadcasters measure it (BS.1770). */
export function lufs(L: Buf, R: Buf): number {
  const k = [L, R].map((c) => eq(eq(c.slice(), { type: "highshelf", f: 1682, q: 0.71, db: 4 }), { type: "high", f: 38, q: 0.5 }));
  const size = Math.round(0.4 * SR), hop = size >> 2, blocks: number[] = [];
  for (let s = 0; s + size <= L.length; s += hop) { let e = 0; for (const c of k) for (let i = s; i < s + size; i += 2) e += c[i] * c[i]; blocks.push((e * 2) / size); }
  const level = (p: number) => -0.691 + 10 * Math.log10(p + 1e-12);
  const mean = (b: number[]) => b.reduce((a, c) => a + c, 0) / Math.max(1, b.length);
  const loud = blocks.filter((b) => level(b) > -70);
  const gate = level(mean(loud)) - 10;
  return level(mean(loud.filter((b) => level(b) > gate)));
}
