/**
 * Original, procedurally composed soundtracks. Plain arithmetic on sample
 * arrays: no samples to license, no audio context needed, same result everywhere.
 */
import type { Music } from "../card";

export const RATE = 44100;

/** Beats per minute; every track is in 4/4 and scenes are cut on bar lines. */
export const BPM: Record<Music, number> = {
  raag: 84, santoor: 96, dhol: 108, oud: 88, piano: 72, strings: 76, musicbox: 92, bells: 96, lounge: 104, pop: 116,
};
export const barSeconds = (m: Music) => (60 / BPM[m]) * 4;

type Voice = "pluck" | "oud" | "santoor" | "piano" | "box" | "bell" | "flute" | "pad" | "strings" | "epiano" | "bass" | "lead" | "tanpura";
type Hit = "dha" | "na" | "tin" | "dholLow" | "dholHigh" | "kick" | "clap" | "hat" | "brush" | "jingle";

const TAU = Math.PI * 2;
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Mix {
  L: Float32Array;
  R: Float32Array;
  wet: Float32Array;
  private cache = new Map<string, Float32Array>();
  constructor(public n: number) {
    this.L = new Float32Array(n);
    this.R = new Float32Array(n);
    this.wet = new Float32Array(n);
  }
  add(buf: Float32Array, at: number, gain: number, pan = 0, send = 0.2) {
    const s = Math.floor(at * RATE);
    const l = gain * Math.cos(((pan + 1) * Math.PI) / 4) * 1.2;
    const r = gain * Math.sin(((pan + 1) * Math.PI) / 4) * 1.2;
    const from = Math.max(0, -s);
    const to = Math.min(buf.length, this.n - s);
    for (let i = from; i < to; i++) {
      const v = buf[i];
      this.L[s + i] += v * l;
      this.R[s + i] += v * r;
      this.wet[s + i] += v * gain * send;
    }
  }
  tone(voice: Voice, midi: number, dur: number): Float32Array {
    const key = `${voice}|${midi}|${dur.toFixed(2)}`;
    let b = this.cache.get(key);
    if (!b) this.cache.set(key, (b = synth(voice, hz(midi), dur, midi)));
    return b;
  }
  hit(h: Hit): Float32Array {
    let b = this.cache.get(h);
    if (!b) this.cache.set(h, (b = drum(h)));
    return b;
  }
}

/** Karplus–Strong string. `bright` 0..1, `buzz` adds the jawari shimmer of Indian strings. */
function string(f: number, dur: number, bright: number, decay: number, seed: number, buzz = 0): Float32Array {
  const n = Math.floor(dur * RATE);
  const out = new Float32Array(n);
  const period = RATE / f;
  const size = Math.floor(period - 0.5);
  const frac = period - 0.5 - size;
  const ring = new Float32Array(size + 1);
  const r = rng(seed * 991 + 7);
  let lp = 0;
  for (let i = 0; i <= size; i++) {
    lp += (r() * 2 - 1 - lp) * (0.25 + bright * 0.7);
    ring[i] = lp;
  }
  let p = 0;
  let last = 0;
  const damp = 0.5 ** (1 / (f * decay));
  for (let i = 0; i < n; i++) {
    const a = ring[p];
    const b = ring[(p + 1) % (size + 1)];
    const v = a + (b - a) * frac;
    out[i] = buzz ? v + buzz * Math.tanh(v * 7) * Math.min(1, (i / RATE) * 4) * 0.3 : v;
    ring[p] = damp * (v * (0.5 + bright * 0.18) + last * (0.5 - bright * 0.18));
    last = v;
    p = (p + 1) % (size + 1);
  }
  const fade = Math.min(n, Math.floor(0.04 * RATE));
  for (let i = 0; i < fade; i++) out[n - 1 - i] *= i / fade;
  return out;
}

function partials(f: number, dur: number, list: [number, number, number][], attack = 0.003): Float32Array {
  const n = Math.floor(dur * RATE);
  const out = new Float32Array(n);
  for (const [ratio, amp, decay] of list) {
    const w = (TAU * f * ratio) / RATE;
    if (f * ratio > 16000) continue;
    // rotating phasor: far cheaper than Math.sin per sample
    const c = Math.cos(w);
    const s = Math.sin(w);
    const k = Math.exp(-1 / (decay * RATE));
    let x = 0;
    let y = amp;
    for (let i = 0; i < n; i++) {
      const nx = (x * c + y * s) * k;
      y = (y * c - x * s) * k;
      x = nx;
      out[i] += x;
    }
  }
  const a = Math.floor(attack * RATE);
  for (let i = 0; i < a && i < n; i++) out[i] *= i / a;
  const fade = Math.min(n, Math.floor(0.05 * RATE));
  for (let i = 0; i < fade; i++) out[n - 1 - i] *= i / fade;
  return out;
}

function sustained(f: number, dur: number, harm: number[], attack: number, release: number, vib: number, breath: number, detune: number[]): Float32Array {
  const n = Math.floor((dur + release) * RATE);
  const out = new Float32Array(n);
  const r = rng(Math.floor(f * 10));
  const g = 1 / detune.length;
  let noise = 0;
  const ph = detune.map(() => r() * TAU);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const env = Math.min(1, t / attack) * (t > dur ? Math.max(0, 1 - (t - dur) / release) : 1);
    const v = 1 + vib * Math.sin(TAU * 5.1 * t) * Math.min(1, Math.max(0, (t - 0.18) * 3));
    let s = 0;
    for (let d = 0; d < detune.length; d++) {
      ph[d] += (TAU * f * detune[d] * v) / RATE;
      for (let h = 0; h < harm.length; h++) if (harm[h]) s += harm[h] * Math.sin(ph[d] * (h + 1)) * g;
    }
    if (breath) {
      noise += (r() * 2 - 1 - noise) * 0.22;
      s += noise * breath;
    }
    out[i] = s * env * env * (3 - 2 * env);
  }
  return out;
}

function synth(voice: Voice, f: number, dur: number, seed: number): Float32Array {
  switch (voice) {
    case "pluck":
      return string(f, Math.max(dur, 1.4), 0.75, 0.9, seed);
    case "oud":
      return string(f, Math.max(dur, 1.6), 0.45, 0.7, seed);
    case "santoor":
      return mixInto(string(f, 2.2, 0.95, 1.6, seed), string(f * 1.003, 2.2, 0.95, 1.5, seed + 50), 0.8);
    case "tanpura":
      return string(f, Math.max(dur, 4), 0.85, 3, seed, 1);
    case "piano":
      return partials(f, Math.max(dur, 2.6), [[1, 0.5, 1.1], [2.001, 0.24, 0.8], [3.004, 0.12, 0.5], [4.01, 0.06, 0.32], [5.02, 0.035, 0.2], [0.999, 0.25, 1.5], [7.06, 0.012, 0.07]], 0.004);
    case "box":
      return partials(f, 2.4, [[1, 0.5, 0.9], [2, 0.1, 0.4], [5.4, 0.1, 0.12], [8.9, 0.05, 0.05]], 0.002);
    case "bell":
      return partials(f, 3.4, [[0.5, 0.14, 1.9], [1, 0.42, 1.4], [1.19, 0.16, 1], [1.5, 0.1, 0.8], [2, 0.22, 0.75], [2.74, 0.09, 0.4], [4.1, 0.05, 0.2]], 0.002);
    case "epiano":
      return partials(f, Math.max(dur, 1.8), [[1, 0.5, 0.95], [2, 0.12, 0.5], [3, 0.05, 0.3], [14, 0.04, 0.06]], 0.004);
    case "flute":
      return sustained(f, dur, [0.55, 0.2, 0.07, 0.03], 0.09, 0.16, 0.006, 0.07, [1]);
    case "lead":
      return sustained(f, dur, [0.4, 0.26, 0.2, 0.12, 0.09, 0.05], 0.03, 0.08, 0.007, 0.02, [1, 1.004]);
    case "pad":
      return sustained(f, dur, [0.5, 0.16, 0.08], 0.9, 1.1, 0, 0, [0.996, 1, 1.0045]);
    case "strings":
      return sustained(f, dur, [0.4, 0.24, 0.15, 0.1, 0.06, 0.04], 0.42, 0.8, 0.004, 0, [0.995, 1.001, 1.006]);
    case "bass":
      return partials(f, Math.max(dur, 0.9), [[1, 0.7, 0.6], [2, 0.2, 0.3], [3, 0.06, 0.14]], 0.006);
  }
}
function mixInto(a: Float32Array, b: Float32Array, g: number) {
  for (let i = 0; i < a.length; i++) a[i] = a[i] * 0.6 + (b[i] || 0) * g * 0.6;
  return a;
}

function drum(h: Hit): Float32Array {
  const make = (dur: number, fn: (t: number, noise: number) => number) => {
    const n = Math.floor(dur * RATE);
    const out = new Float32Array(n);
    const r = rng(h.length * 77 + h.charCodeAt(0));
    for (let i = 0; i < n; i++) out[i] = fn(i / RATE, r() * 2 - 1) * Math.min(1, i / 40) * Math.min(1, (n - i) / 400);
    return out;
  };
  const sweep = (f0: number, f1: number, d: number) => (t: number) => Math.sin(TAU * (f1 * t + (f0 - f1) * d * (1 - Math.exp(-t / d))));
  switch (h) {
    case "dha": {
      const low = sweep(150, 78, 0.05);
      return make(0.7, (t, n) => low(t) * Math.exp(-t * 6) * 0.8 + Math.sin(TAU * 412 * t) * Math.exp(-t * 13) * 0.3 + n * Math.exp(-t * 160) * 0.35);
    }
    case "na":
      return make(0.4, (t, n) => (Math.sin(TAU * 415 * t) * 0.5 + Math.sin(TAU * 1246 * t) * 0.22) * Math.exp(-t * 15) + n * Math.exp(-t * 220) * 0.4);
    case "tin":
      return make(0.5, (t, n) => (Math.sin(TAU * 412 * t) * 0.34 + Math.sin(TAU * 824 * t) * 0.18) * Math.exp(-t * 9) + n * Math.exp(-t * 260) * 0.15);
    case "dholLow": {
      const low = sweep(170, 66, 0.045);
      return make(0.5, (t, n) => low(t) * Math.exp(-t * 7.5) + n * Math.exp(-t * 120) * 0.22);
    }
    case "dholHigh":
      return make(0.16, (t, n) => (Math.sin(TAU * 620 * t) * 0.5 + n * 0.55) * Math.exp(-t * 38));
    case "kick": {
      const low = sweep(160, 52, 0.04);
      return make(0.4, (t) => low(t) * Math.exp(-t * 9));
    }
    case "clap":
      return make(0.24, (t, n) => n * (Math.exp(-t * 26) * 0.6 + (t < 0.03 ? Math.abs(Math.sin(t * 330)) * 0.5 : 0)));
    case "hat": {
      let p = 0;
      return make(0.07, (t, n) => {
        const v = n - p;
        p = n;
        return v * Math.exp(-t * 75) * 0.5;
      });
    }
    case "brush": {
      let p = 0;
      return make(0.22, (t, n) => {
        const v = n - p * 0.7;
        p = n;
        return v * Math.min(1, t * 26) * Math.exp(-t * 17) * 0.4;
      });
    }
    case "jingle":
      return make(0.3, (t, n) => (Math.sin(TAU * 5210 * t) + Math.sin(TAU * 6830 * t) + Math.sin(TAU * 8120 * t) + n * 0.5) * 0.13 * Math.exp(-t * 17));
  }
}

/* ---------- composition ---------- */

type Cue = { bar: number; mix: Mix; beat: number; t0: number; r: () => number; bars: number };

/** Walk a scale in singable steps; A A' B A' form comes from re-seeding per phrase. */
function phrase(seed: number, scale: number[], beats: number[], from: number, range: [number, number]): number[] {
  const r = rng(seed);
  let i = from;
  return beats.map((_, k) => {
    if (k === beats.length - 1) i = Math.round(i / scale.length) * scale.length;
    else i += [-2, -1, -1, 1, 1, 2, 3][Math.floor(r() * 7)];
    i = Math.max(range[0], Math.min(range[1], i));
    return i;
  });
}
const degree = (scale: number[], i: number) => scale[((i % scale.length) + scale.length) % scale.length] + 12 * Math.floor(i / scale.length);

const FORM = [1, 2, 3, 2, 1, 2, 4, 2];
const RHYTHM: number[][] = [
  [1, 0.5, 0.5, 1, 1], [1.5, 0.5, 1, 1], [0.5, 0.5, 1, 0.5, 0.5, 1], [2, 1, 1], [1, 1, 0.5, 0.5, 1],
];

function melody(c: Cue, voice: Voice, root: number, scale: number[], gain: number, opt: { pan?: number; send?: number; legato?: number; range?: [number, number]; seed: number; graces?: boolean }) {
  const part = FORM[Math.floor(c.bar) % FORM.length];
  const seed = opt.seed * 100 + part;
  const beats = RHYTHM[Math.floor(rng(seed)() * RHYTHM.length)];
  const notes = phrase(seed, scale, beats, part === 3 ? 5 : 2, opt.range ?? [-2, 9]);
  let at = 0;
  beats.forEach((b, i) => {
    const m = root + degree(scale, notes[i]);
    const t = c.t0 + at * c.beat;
    if (opt.graces && b >= 1) {
      c.mix.add(c.mix.tone(voice, root + degree(scale, notes[i] + 1), c.beat * 0.12), t, gain * 0.55, opt.pan, opt.send);
      c.mix.add(c.mix.tone(voice, m, b * c.beat * (opt.legato ?? 0.92) - c.beat * 0.12), t + c.beat * 0.12, gain, opt.pan, opt.send);
    } else c.mix.add(c.mix.tone(voice, m, b * c.beat * (opt.legato ?? 0.92)), t, gain * (0.88 + c.r() * 0.18), opt.pan, opt.send);
    at += b;
  });
}
function chord(c: Cue, voice: Voice, notes: number[], gain: number, beats = 4, send = 0.4, at = 0) {
  notes.forEach((m, i) => c.mix.add(c.mix.tone(voice, m, beats * c.beat), c.t0 + at * c.beat, gain, (i / Math.max(1, notes.length - 1) - 0.5) * 0.7, send));
}
function drums(c: Cue, pattern: string, map: Record<string, Hit>, gain: number, send = 0.08, swing = 0) {
  const step = 4 / pattern.length;
  [...pattern].forEach((ch, i) => {
    const h = map[ch];
    if (!h) return;
    const late = i % 2 ? swing * step : 0;
    c.mix.add(c.mix.hit(h), c.t0 + (i * step + late) * c.beat, gain * (0.82 + c.r() * 0.3), h === "hat" || h === "jingle" ? 0.35 : -0.08, send);
  });
}
const triad = (r: number, q: number[]) => q.map((x) => r + x);
const MAJ = [0, 4, 7];
const MIN = [0, 3, 7];
const PENTA = [0, 2, 4, 7, 9];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];

const SCORE: Record<Music, (c: Cue) => void> = {
  raag(c) {
    // Bhoopali: Sa Re Ga Pa Dha
    [[43, 0], [50, 1], [50, 2], [38, 3]].forEach(([m, b]) => c.mix.add(c.mix.tone("tanpura", m, 5), c.t0 + b * c.beat, 0.2, b % 2 ? 0.4 : -0.4, 0.35));
    if (c.bar >= 1) melody(c, "flute", 74, PENTA, 0.27, { seed: 11, send: 0.55, graces: true });
    if (c.bar >= 2) drums(c, "d.ntn.nnd.tnn.t.", { d: "dha", n: "na", t: "tin" }, 0.3, 0.16);
    if (c.bar % 2) melody(c, "santoor", 62, PENTA, 0.12, { seed: 12, pan: 0.4, send: 0.5 });
  },
  santoor(c) {
    const S = [0, 2, 3, 5, 7, 9, 10];
    const roots = [0, 0, 5, 7][c.bar % 4];
    const run = [0, 2, 4, 7, 9, 7, 4, 2, 0, 2, 4, 7, 11, 9, 7, 4];
    run.forEach((d, i) => c.mix.add(c.mix.tone("santoor", 62 + degree(S, d + (roots === 5 ? 3 : roots === 7 ? 4 : 0) - 3), 1), c.t0 + (i / 4) * c.beat, 0.13 + (i % 4 ? 0 : 0.06), Math.sin(i) * 0.4, 0.4));
    c.mix.add(c.mix.tone("tanpura", 38, 5), c.t0, 0.22, 0, 0.3);
    if (c.bar >= 1) melody(c, "flute", 74, S, 0.24, { seed: 21, send: 0.5, graces: true });
    if (c.bar >= 2) drums(c, "d.t.n.t.d.t.n.nn", { d: "dha", n: "na", t: "tin" }, 0.28, 0.14);
  },
  dhol(c) {
    const S = [0, 2, 4, 5, 7, 9, 10];
    drums(c, "L.hhL.h.LLh.L.hh", { L: "dholLow", h: "dholHigh" }, 0.5, 0.1, 0.18);
    drums(c, "j.j.j.j.", { j: "jingle" }, 0.32, 0.1);
    if (c.bar >= 1) melody(c, "lead", 69, S, 0.2, { seed: 31, send: 0.3, range: [-3, 6], graces: true });
    [0, 0.75, 1.5, 2, 2.75, 3.5].forEach((b, i) => c.mix.add(c.mix.tone("pluck", [57, 64, 69][i % 3] + (c.bar % 4 === 3 ? -2 : 0), 0.4), c.t0 + b * c.beat, 0.2, 0.35, 0.15));
    c.mix.add(c.mix.tone("bass", c.bar % 4 === 3 ? 43 : 45, 1), c.t0, 0.3, 0, 0.05);
  },
  oud(c) {
    const S = [0, 1, 4, 5, 7, 8, 10];
    const root = [50, 50, 55, 51][c.bar % 4];
    [0, 1, 1.5, 2.5, 3].forEach((b, i) => c.mix.add(c.mix.tone("oud", root - 12 * (i ? 0 : 1) + (i % 2 ? 7 : 0), 1), c.t0 + b * c.beat, 0.28, -0.25, 0.3));
    if (c.bar >= 1) melody(c, "oud", 62, S, 0.36, { seed: 41, send: 0.42, range: [-2, 8], graces: true });
    chord(c, "pad", [root - 12, root - 5, root], 0.07);
    if (c.bar >= 2) drums(c, "d..tn..td.t.n...", { d: "dha", n: "na", t: "tin" }, 0.26, 0.2);
    if (c.bar % 4 === 3) melody(c, "flute", 74, S, 0.14, { seed: 42, send: 0.6 });
  },
  piano(c) {
    const P = [[60, MAJ], [55, MAJ], [57, MIN], [53, MAJ]] as const;
    const [r, q] = P[c.bar % 4];
    const n = [r - 12, r - 5, r, r + q[1], r + 7, r + q[1], r, r - 5];
    n.forEach((m, i) => c.mix.add(c.mix.tone("piano", m, 1.6), c.t0 + (i / 2) * c.beat, i ? 0.17 : 0.26, -0.2 + i * 0.05, 0.38));
    if (c.bar >= 1) melody(c, "piano", 72, PENTA, 0.32, { seed: 51, send: 0.45, pan: 0.15, range: [-1, 7] });
    if (c.bar >= 2) chord(c, "strings", [...triad(r, [...q]), r + 12], 0.055);
  },
  strings(c) {
    const P = [[50, MIN], [46, MAJ], [53, MAJ], [48, MAJ]] as const;
    const [r, q] = P[c.bar % 4];
    chord(c, "strings", [r - 12, r, r + q[1], r + 7, r + 12], 0.085, 4, 0.5);
    [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => c.mix.add(c.mix.tone("piano", r + 12 + [0, 7, 12, q[1] + 12][i % 4], 1.4), c.t0 + (i / 2) * c.beat, 0.15, 0.2, 0.45));
    if (c.bar >= 1) melody(c, "strings", 74, [0, 2, 3, 5, 7, 8, 10], 0.12, { seed: 61, send: 0.55, range: [-2, 6], legato: 1 });
    if (c.bar >= 2) drums(c, "k...k...", { k: "kick" }, 0.34, 0.25);
  },
  musicbox(c) {
    const P = [[60, MAJ], [57, MIN], [53, MAJ], [55, MAJ]] as const;
    const [r, q] = P[c.bar % 4];
    [0, 1, 2, 1, 0, 1, 2, 1].forEach((k, i) => c.mix.add(c.mix.tone("box", r + 12 + q[k], 1), c.t0 + (i / 2) * c.beat, 0.15, -0.3, 0.4));
    melody(c, "box", 84, PENTA, 0.3, { seed: 71, send: 0.45, range: [-2, 6] });
    chord(c, "pad", triad(r, [...q]), 0.05);
  },
  bells(c) {
    const P = [[55, MAJ], [52, MIN], [48, MAJ], [50, MAJ]] as const;
    const [r, q] = P[c.bar % 4];
    drums(c, "jjjjjjjj", { j: "jingle" }, 0.3, 0.12);
    chord(c, "pad", triad(r, [...q]), 0.085);
    melody(c, "bell", 79, MAJOR, 0.2, { seed: 81, send: 0.5, range: [-3, 7] });
    [0, 2].forEach((b) => c.mix.add(c.mix.tone("piano", r - 12 + (b ? 7 : 0), 2), c.t0 + b * c.beat, 0.24, 0, 0.3));
    if (c.bar >= 2) [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => c.mix.add(c.mix.tone("box", r + 12 + q[i % 3], 1), c.t0 + (i / 2) * c.beat, 0.1, 0.4, 0.4));
  },
  lounge(c) {
    const P: [number, number[]][] = [[50, [0, 3, 7, 10, 14]], [43, [0, 4, 10, 14, 21]], [48, [0, 4, 7, 11, 14]], [45, [0, 4, 7, 10, 13]]];
    const [r, q] = P[c.bar % 4];
    const v = q.slice(1).map((x) => r + 12 + x);
    chord(c, "epiano", v, 0.1, 1.2, 0.3, 0);
    chord(c, "epiano", v, 0.075, 0.6, 0.3, 1.66);
    [0, 7, q[1] === 3 ? 10 : 9, 5].forEach((d, i) => c.mix.add(c.mix.tone("bass", r - 12 + d, 0.9), c.t0 + i * c.beat, 0.36, 0, 0.04));
    drums(c, "b.bbb.bb", { b: "brush" }, 0.3, 0.1, 0.33);
    drums(c, ".h.h", { h: "hat" }, 0.24);
    if (c.bar >= 1) melody(c, "epiano", 74, [0, 2, 3, 5, 7, 9, 10], 0.2, { seed: 91, send: 0.4, range: [-2, 7], pan: 0.2 });
  },
  pop(c) {
    const P = [[53, MAJ], [55, MAJ], [57, MIN], [48, MAJ]] as const;
    const [r, q] = P[c.bar % 4];
    drums(c, "k...k...k...k.k.", { k: "kick" }, 0.46, 0.03);
    drums(c, "..c...c.", { c: "clap" }, 0.32, 0.14);
    drums(c, ".h.h.h.h.h.h.hhh", { h: "hat" }, 0.26);
    [0, 0.75, 1.5, 2, 2.75, 3.5].forEach((b, i) => c.mix.add(c.mix.tone("pluck", r + 12 + [...q, 12][i % 4], 0.4), c.t0 + b * c.beat, 0.26, i % 2 ? 0.4 : -0.4, 0.22));
    [0, 1.5, 2.5].forEach((b) => c.mix.add(c.mix.tone("bass", r - 12, 0.5), c.t0 + b * c.beat, 0.4, 0, 0.02));
    if (c.bar >= 1) melody(c, "box", 77, PENTA, 0.28, { seed: 101, send: 0.35, range: [-2, 7] });
    if (c.bar >= 2) chord(c, "pad", triad(r + 12, [...q]), 0.045);
  },
};

function reverb(mix: Mix, level: number) {
  const { n, wet } = mix;
  const combs = [[1557, 0.8], [1617, 0.79], [1491, 0.81], [1422, 0.8], [1277, 0.82], [1356, 0.8]] as const;
  for (const [out, off] of [[mix.L, 0], [mix.R, 23]] as const) {
    const sum = new Float32Array(n);
    for (const [len, fb] of combs) {
      const buf = new Float32Array(len + off);
      let p = 0;
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const v = buf[p];
        lp += (v - lp) * 0.55;
        buf[p] = wet[i] + lp * fb;
        sum[i] += v;
        if (++p === buf.length) p = 0;
      }
    }
    for (const len of [556 + off, 341 + off]) {
      const buf = new Float32Array(len);
      let p = 0;
      for (let i = 0; i < n; i++) {
        const b = buf[p];
        const v = sum[i];
        buf[p] = v + b * 0.5;
        sum[i] = b - v * 0.5;
        if (++p === len) p = 0;
      }
    }
    for (let i = 0; i < n; i++) out[i] += sum[i] * level;
  }
}

/** One-pole high-pass at about 20 Hz: removes any constant offset, leaves the bass. */
function blockDc(x: Float32Array) {
  let xm = 0;
  let ym = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i];
    ym = v - xm + 0.9972 * ym;
    xm = v;
    x[i] = ym;
  }
}

export type SoundCues = { opening?: number; cuts?: number[] };

/** Render `seconds` of a track, with an opening shimmer and a soft bell on each scene cut. */
export function renderMusic(track: Music, seconds: number, cues: SoundCues = {}): { L: Float32Array; R: Float32Array } {
  const mix = new Mix(Math.ceil(seconds * RATE));
  const beat = 60 / BPM[track];
  const bar = beat * 4;
  const bars = Math.ceil(seconds / bar);
  const r = rng(track.length * 31 + track.charCodeAt(0));
  for (let b = 0; b < bars; b++) SCORE[track]({ bar: b, mix, beat, t0: b * bar + r() * 0.004, r, bars });
  if (cues.opening !== undefined) {
    [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24].forEach((d, i) => mix.add(mix.tone("bell", 79 + d, 2), cues.opening! + i * 0.055, 0.045, (i / 10 - 0.5) * 1.4, 0.7));
  }
  cues.cuts?.forEach((t, i) => mix.add(mix.tone("bell", [86, 91, 88][i % 3], 2), t, 0.05, i % 2 ? 0.5 : -0.5, 0.7));
  reverb(mix, 0.055);
  for (const ch of [mix.L, mix.R]) blockDc(ch);
  // gentle limiter, then a fade at both ends
  let peak = 0;
  for (let i = 0; i < mix.n; i += 3) peak = Math.max(peak, Math.abs(mix.L[i]), Math.abs(mix.R[i]));
  const g = peak ? 1.25 / peak : 1;
  const tail = Math.min(2.2, seconds * 0.12) * RATE;
  for (let i = 0; i < mix.n; i++) {
    const f = Math.min(1, i / 900, (mix.n - i) / tail);
    mix.L[i] = Math.tanh(mix.L[i] * g) * 0.84 * f;
    mix.R[i] = Math.tanh(mix.R[i] * g) * 0.84 * f;
  }
  return { L: mix.L, R: mix.R };
}
