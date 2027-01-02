/** Instruments that sing: flutes, reeds, bows, brass and voices, played as one unbroken breath so notes can slide. */
import { clamp, hz, rng, sin1, SR, sweep, TAU, type Buf } from "./dsp.ts";

/** A note in seconds. `from` is the pitch it slides up or down from; `grace` notes are flicked through on the way. */
export type Ev = { t: number; d: number; m: number; v: number; slide?: boolean; grace?: number[] };

const bump = (f: number, at: number, wide: number) => Math.exp(-(((f - at) / wide) ** 2));
type Voice = {
  /** harmonics, and how strong each is at a given frequency and effort 0..1 */
  n: number; tone: (h: number, f: number, e: number) => number;
  attack: number; release: number; vib: number; rate: number; late: number;
  breath?: number; glide?: number; dip?: number; sway?: number;
};
export const VOICES = {
  bansuri: { n: 7, tone: (h, f, e) => [1, 0.3 + 0.22 * e, 0.2 * e + 0.05, 0.07, 0.035, 0.018, 0.01][h - 1] * (f > 2400 ? 2400 / f : 1), attack: 0.055, release: 0.09, vib: 0.16, rate: 5.1, late: 0.28, breath: 0.03, glide: 0.035, dip: 0.55, sway: 0.1 },
  shehnai: { n: 22, tone: (h, f, e) => h ** -0.35 * (0.12 + bump(f, 1150, 520) + (0.5 + 0.4 * e) * bump(f, 2700, 700) + 0.3 * bump(f, 3900, 900)) * (f > 7500 ? 0.2 : 1), attack: 0.03, release: 0.06, vib: 0.2, rate: 5.6, late: 0.22, breath: 0.008, glide: 0.045, dip: 0.7, sway: 0.08 },
  nadaswaram: { n: 24, tone: (h, f, e) => h ** -0.25 * (0.1 + bump(f, 1400, 600) + (0.65 + 0.4 * e) * bump(f, 3000, 900) + 0.3 * bump(f, 4600, 1200)) * (f > 9000 ? 0.15 : 1), attack: 0.025, release: 0.05, vib: 0.26, rate: 6, late: 0.16, breath: 0.008, glide: 0.05, dip: 0.75, sway: 0.08 },
  sarangi: { n: 26, tone: (h, f, e) => h ** -0.75 * (0.35 + 0.9 * bump(f, 520, 260) + 1.1 * bump(f, 1250, 500) + (0.3 + 0.4 * e) * bump(f, 2600, 800)) * (f > 6500 ? 0.25 : 1), attack: 0.07, release: 0.12, vib: 0.14, rate: 5.3, late: 0.25, breath: 0.006, glide: 0.06, dip: 0.8, sway: 0.12 },
  violin: { n: 26, tone: (h, f, e) => h ** -0.9 * (0.5 + 0.7 * bump(f, 480, 200) + 0.8 * bump(f, 1100, 450) + (0.4 + 0.5 * e) * bump(f, 2900, 900)) * (f > 7500 ? 0.3 : 1), attack: 0.06, release: 0.12, vib: 0.17, rate: 5.7, late: 0.18, breath: 0.004, glide: 0.03, dip: 0.72, sway: 0.1 },
  harmonium: { n: 24, tone: (h, f, e) => h ** -0.62 * (0.35 + 0.8 * bump(f, 900, 600) + (0.2 + 0.3 * e) * bump(f, 2400, 900)) * (h % 2 ? 1 : 0.8) * (f > 6000 ? 0.2 : 1), attack: 0.03, release: 0.05, vib: 0.01, rate: 4.2, late: 0.1, breath: 0.003, glide: 0.001, dip: 0.55, sway: 0.16 },
  clarinet: { n: 18, tone: (h, f, e) => (h % 2 ? h ** -0.95 : 0.14 * h ** -0.5) * (0.6 + 0.6 * bump(f, 1300, 700)) * (f > 5000 + 2000 * e ? 0.25 : 1), attack: 0.035, release: 0.06, vib: 0.1, rate: 5.2, late: 0.3, breath: 0.006, glide: 0.03, dip: 0.6, sway: 0.08 },
  brass: { n: 24, tone: (h, f, e) => h ** -0.5 * Math.exp(-f / (700 + 3100 * e * e)) * (0.6 + 0.8 * bump(f, 1200, 700)), attack: 0.035, release: 0.07, vib: 0.08, rate: 5.2, late: 0.3, glide: 0.02, dip: 0.5, sway: 0.06 },
  horn: { n: 16, tone: (h, f, e) => h ** -0.9 * Math.exp(-f / (420 + 1500 * e)), attack: 0.08, release: 0.14, vib: 0.05, rate: 4.8, late: 0.4, glide: 0.03, dip: 0.6, sway: 0.08 },
  pepa: { n: 20, tone: (h, f) => h ** -0.3 * (0.2 + bump(f, 900, 380) + 0.6 * bump(f, 2100, 600)) * (f > 6000 ? 0.2 : 1), attack: 0.03, release: 0.05, vib: 0.3, rate: 7.2, late: 0.08, breath: 0.012, glide: 0.06, dip: 0.6, sway: 0.14 },
  aah: { n: 26, tone: (h, f, e) => h ** -0.85 * (0.06 + bump(f, 730, 160) + 0.7 * bump(f, 1150, 200) + (0.2 + 0.2 * e) * bump(f, 2650, 320) + 0.12 * bump(f, 3600, 400)), attack: 0.16, release: 0.3, vib: 0.16, rate: 5, late: 0.3, breath: 0.006, glide: 0.07, dip: 0.85, sway: 0.1 },
  ooh: { n: 16, tone: (h, f) => h ** -0.9 * (0.05 + bump(f, 380, 130) + 0.3 * bump(f, 850, 180) + 0.05 * bump(f, 2500, 300)), attack: 0.2, release: 0.4, vib: 0.13, rate: 4.8, late: 0.4, breath: 0.006, glide: 0.08, dip: 0.9, sway: 0.1 },
  organ: { n: 16, tone: (h) => [1, 0.7, 0.3, 0.5, 0.06, 0.18, 0.03, 0.24][h - 1] ?? 0.02, attack: 0.05, release: 0.12, vib: 0, rate: 5, late: 1, glide: 0.001, dip: 0.3, sway: 0.02 },
  whistle: { n: 4, tone: (h) => [1, 0.06, 0.03, 0.01][h - 1], attack: 0.04, release: 0.08, vib: 0.2, rate: 5.4, late: 0.2, breath: 0.02, glide: 0.05, dip: 0.6, sway: 0.1 },
} satisfies Record<string, Voice>;
export type VoiceName = keyof typeof VOICES;

const STEP = 64;
/** One player, one breath: `n` samples with every note of the line in it. */
export function sing(name: VoiceName, line: Ev[], n: number, seed = 1, cents = 0): Buf {
  const o: Voice = VOICES[name];
  const out = new Float32Array(n);
  const r = rng(seed * 7919 + 13);
  const evs = [...line].sort((a, b) => a.t - b.t);
  const amps = new Float32Array(o.n), next = new Float32Array(o.n);
  let phase = r(), pitch = evs[0]?.m ?? 60, env = 0, drift = 0, effort = 0;
  let bp1 = 0, bp2 = 0;
  const vp = r();
  for (let k = 0; k < evs.length; k++) {
    const e = evs[k], after = evs[k + 1];
    const legato = after && after.t - (e.t + e.d) < 0.03;
    const from = Math.max(0, Math.round(e.t * SR));
    const to = Math.min(n, Math.round((legato ? after.t : e.t + e.d + o.release * 3) * SR), after ? Math.round(after.t * SR) : n);
    const joined = k > 0 && e.t - (evs[k - 1].t + evs[k - 1].d) < 0.03;
    if (!joined && !e.slide) pitch = e.m - 0.35;
    const graces = e.grace ?? [];
    const flick = Math.min(0.075, e.d / (graces.length + 2));
    const glide = e.slide ? Math.min(0.17, e.d * 0.45) : (o.glide ?? 0.03);
    const strength = 0.55 + 0.45 * e.v;
    for (let i = from; i < to; i += STEP) {
      const t = Math.max(0, i / SR - e.t);
      const g = Math.floor(t / flick);
      const aim = (g < graces.length ? graces[g] : e.m) + cents / 100;
      pitch += (aim - pitch) * (1 - Math.exp(-STEP / SR / (glide * 0.42)));
      drift += (r() - 0.5) * 0.012 - drift * 0.03;
      const shake = clamp((t - o.late) * 3.2) * clamp((e.d - o.late) * 3);
      const wave = Math.sin(TAU * (o.rate * (i / SR) + vp));
      const f = hz(pitch + drift + o.vib * shake * wave);
      const on = t < e.d || legato;
      const swell = 1 + (o.sway ?? 0) * Math.sin(Math.PI * clamp(t / Math.max(0.2, e.d)));
      const dip = joined && !e.slide ? 1 - (1 - (o.dip ?? 0.6)) * Math.exp(-t / 0.03) : 1;
      const goal = on ? strength * swell * dip * (1 + 0.1 * shake * wave) : 0;
      const was = env;
      env += (goal - env) * (1 - Math.exp(-STEP / SR / ((goal > env ? o.attack : o.release) * 0.55)));
      effort += (goal - effort) * 0.1;
      for (let h = 1; h <= o.n; h++) next[h - 1] = f * h < 15500 ? o.tone(h, f * h, effort) * (1 + 0.05 * (r() - 0.5)) : 0;
      const end = Math.min(to, i + STEP), inc = f / SR;
      const chiff = (o.breath ?? 0) * (1 + 5 * Math.exp(-t / 0.035) * (joined ? 0.3 : 1));
      const c = 2 * Math.cos((TAU * f) / SR) * 0.985;
      for (let j = i; j < end; j++) {
        const x = (j - i) / STEP;
        phase += inc;
        if (phase > 1) phase -= 1;
        let s = 0;
        for (let h = 0; h < o.n; h++) { const a = amps[h] + (next[h] - amps[h]) * x; if (a > 0.0005) s += a * sin1(phase * (h + 1)); }
        if (chiff) { const v = (r() * 2 - 1) * 0.09 + c * bp1 - 0.970225 * bp2; bp2 = bp1; bp1 = v; s += v * chiff * 2.2; }
        out[j] += s * (was + (env - was) * x);
      }
      amps.set(next);
    }
  }
  return out;
}
/** Several players on one line, none of them perfectly together. */
export function section(name: VoiceName, line: Ev[], n: number, players: number, spread = 9, seed = 1): [Buf, Buf] {
  const L = new Float32Array(n), R = new Float32Array(n), r = rng(seed * 31 + 5);
  for (let p = 0; p < players; p++) {
    const late = (r() - 0.3) * 0.018;
    const b = sing(name, line.map((e) => ({ ...e, t: e.t + late })), n, seed * 17 + p, (r() - 0.5) * 2 * spread);
    const pan = players > 1 ? p / (players - 1) : 0.5;
    const l = Math.cos(pan * Math.PI * 0.5), q = Math.sin(pan * Math.PI * 0.5), g = 1 / Math.sqrt(players);
    for (let i = 0; i < n; i++) { L[i] += b[i] * l * g; R[i] += b[i] * q * g; }
  }
  return [L, R];
}

/* ---------- synths ---------- */
const blep = (p: number, d: number) => (p < d ? ((p /= d), p + p - p * p - 1) : p > 1 - d ? ((p = (p - 1) / d), p * p + p + p + 1) : 0);
export type Patch = { saws: number; spread: number; cut: number; env: number; fall: number; q: number; attack: number; release: number; sub?: number; square?: boolean };
export const PATCHES = {
  pad: { saws: 5, spread: 11, cut: 900, env: 500, fall: 2.5, q: 0.7, attack: 0.5, release: 0.9 },
  warm: { saws: 4, spread: 8, cut: 520, env: 250, fall: 1.6, q: 0.7, attack: 0.25, release: 0.6, sub: 0.4 },
  super: { saws: 7, spread: 15, cut: 3800, env: 2600, fall: 0.5, q: 0.8, attack: 0.006, release: 0.16, sub: 0.25 },
  pluck: { saws: 3, spread: 9, cut: 420, env: 4200, fall: 0.11, q: 1.1, attack: 0.002, release: 0.2 },
  lead: { saws: 2, spread: 7, cut: 2100, env: 1700, fall: 0.35, q: 1.1, attack: 0.008, release: 0.12, sub: 0.3, square: true },
  bass: { saws: 2, spread: 5, cut: 190, env: 900, fall: 0.14, q: 1.1, attack: 0.004, release: 0.07, sub: 1 },
  sub: { saws: 1, spread: 0, cut: 140, env: 160, fall: 0.2, q: 0.7, attack: 0.008, release: 0.09, sub: 1.5 },
} satisfies Record<string, Patch>;
export type PatchName = keyof typeof PATCHES;
export function synth(name: PatchName, m: number, d: number, seed = 1): Buf {
  const o: Patch = PATCHES[name];
  const n = Math.round((d + o.release) * SR), x = new Float32Array(n), r = rng(seed * 101 + Math.round(m * 7));
  for (let s = 0; s < o.saws; s++) {
    const f = hz(m + ((o.saws > 1 ? s / (o.saws - 1) - 0.5 : 0) * 2 * o.spread) / 100), d0 = f / SR;
    let p = r();
    for (let i = 0; i < n; i++) {
      p += d0; if (p >= 1) p -= 1;
      let v = 2 * p - 1 - blep(p, d0);
      if (o.square) { const q = p < 0.5 ? p + 0.5 : p - 0.5; v = (v - (2 * q - 1 - blep(q, d0))) * 0.7; }
      x[i] += v / Math.sqrt(o.saws);
    }
  }
  if (o.sub) { const f = hz(name === "bass" || name === "sub" ? m : m - 12) / SR; for (let i = 0; i < n; i++) x[i] += sin1(i * f) * o.sub; }
  sweep(x, (i) => o.cut + o.env * Math.exp(-i / SR / o.fall) + m * 4, o.q);
  const a = o.attack * SR, rel = o.release * SR, hold = d * SR;
  for (let i = 0; i < n; i++) x[i] *= Math.min(1, i / a) * (i > hold ? Math.max(0, 1 - (i - hold) / rel) ** 2 : 1) * 0.5;
  return x;
}
