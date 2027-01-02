/**
 * Reads the written music and mixes it. Tunes are written in sargam: S r R g G m M P d D n N,
 * with ' and , for the octaves above and below, - to hold, _ to rest, ~ to slide into a note and
 * (..) for the quick notes before it. Bars are parted by |, and each bar is shared out equally.
 */
import { compress, eq, hash, limit, lufs, pingpong, reverb, rng, SR, type Buf, type Eq, type Space } from "./dsp.ts";
import { KIT, type Hit } from "./drums.ts";
import { bell, BELLS, epiano, piano, string, type BellName, type StringName } from "./plucks.ts";
import { section, sing, synth, type Ev, type PatchName, type VoiceName } from "./voices.ts";

export type Meta = { bpm: number; /** pulses in a bar */ beats: number; bars: number; intro: number; /** Sa, as a MIDI note */ sa: number; space?: Space; swing?: number; loud?: number; /** how far forward the drums sit */ drums?: number };
type Mix = { /** which bars: "0-7,12-15", "in" for the run-up, or "all" */ on?: string; gain?: number; pan?: number; rev?: number; echo?: number; eq?: Eq[]; duck?: number; oct?: number; swing?: number; loose?: number; /** keep place with the bar, not with where this part came in */ along?: boolean; fade?: "up" | "down" };
const SWAR: Record<string, number> = { S: 0, r: 1, R: 2, g: 3, G: 4, m: 5, M: 6, P: 7, d: 8, D: 9, n: 10, N: 11 };
const QUAL: Record<string, number[]> = { M: [0, 4, 7], m: [0, 3, 7], 5: [0, 7, 12], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], s4: [0, 5, 7], s2: [0, 2, 7], 9: [0, 4, 10, 14], m9: [0, 3, 10, 14], M9: [0, 4, 11, 14], dim: [0, 3, 6], 6: [0, 4, 7, 9] };
type Chord = { t: number; d: number; root: number; notes: number[] };

const expand = (on: string, m: Meta) => on === "in" ? Array.from({ length: m.intro }, (_, i) => i - m.intro) : on.split(",").flatMap((p) => { const x = p.trim(); if (x === "all") return Array.from({ length: m.bars }, (_, i) => i); if (x === "last") return [-1]; if (x === "in") return Array.from({ length: m.intro }, (_, i) => i - m.intro); const [a, b = a] = x.split("-").map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });

/** So that gain 1 is equally loud on every instrument, whatever it's made of. */
const levels = new Map<string, number>();
function level(what: string, make: () => Buf): number {
  let g = levels.get(what);
  if (!g) { const x = make().subarray(0, Math.round(0.9 * SR)); levels.set(what, (g = 10 ** ((-21 - lufs(x, x)) / 20))); }
  return g;
}
const sound = (what: string, m: number, d: number, v: number, seed: number, pull?: { to: number; at: number; over: number }): Buf => what in STR ? string(what as StringName, m, d, v, seed, pull) : what in BELLS ? bell(what as BellName, m) : what === "piano" || what === "softpiano" ? piano(m, d, v, what === "softpiano") : what === "epiano" ? epiano(m, d, v) : synth(what as PatchName, m, d, seed);
const LOW = new Set(["bass", "sub", "upright", "ebass"]);

export class Desk {
  readonly bar: number;
  readonly n: number;
  private L: Buf; private R: Buf; private wetL: Buf; private wetR: Buf; private ech: Buf;
  private kicks: number[] = [];
  private count = 0;
  readonly m: Meta;
  constructor(m: Meta) {
    this.m = m;
    this.bar = (m.beats * 60) / m.bpm;
    this.n = Math.ceil((this.bar * (m.intro + m.bars + 1) + 0.6) * SR);
    [this.L, this.R, this.wetL, this.wetR, this.ech] = Array.from({ length: 5 }, () => new Float32Array(this.n));
  }
  private time(bar: number) { return (bar + this.m.intro) * this.bar; }
  /** The first bar is played again after the last, so the join can't be heard. */
  private round<T extends { t: number }>(evs: T[]): T[] {
    const from = this.time(0), to = this.time(1) + 0.3, d = this.m.bars * this.bar;
    return [...evs, ...evs.filter((e) => e.t >= from - 0.02 && e.t < to).map((e) => ({ ...e, t: e.t + d }))];
  }
  /** Lets the checker listen to each part on its own. */
  watch?: (part: string, L: Buf, R: Buf, gain: number) => void;
  readonly notes: { part: string; kind: "tune" | "chord"; t: number; d: number; m: number[] }[] = [];
  private put(part: string, L: Buf, R: Buf, o: Mix) {
    this.watch?.(part, L, R, o.gain ?? 1);
    const g = o.gain ?? 1, pan = o.pan ?? 0, l = Math.cos(((pan + 1) * Math.PI) / 4) * 1.414 * g, r = Math.sin(((pan + 1) * Math.PI) / 4) * 1.414 * g;
    for (const e of o.eq ?? []) { eq(L, e); if (R !== L) eq(R, e); }
    const duck = o.duck ? this.pump(o.duck) : null;
    const wet = o.rev ?? 0.18, echo = o.echo ?? 0;
    const a = this.time(-this.m.intro) * SR, z = this.time(0) * SR;
    for (let i = 0; i < this.n; i++) {
      const k = (duck ? duck[i] : 1) * (o.fade === "up" ? Math.min(1, Math.max(0, (i - a) / (z - a))) ** 1.6 : 1);
      const x = L[i] * l * k, y = R[i] * r * k;
      this.L[i] += x; this.R[i] += y; this.wetL[i] += x * wet; this.wetR[i] += y * wet;
      if (echo) this.ech[i] += (x + y) * 0.5 * echo;
    }
  }
  /** The music ducks under each kick and swells back: the pulse of dance records. */
  private pump(depth: number) {
    const e = new Float32Array(this.n).fill(1), len = Math.round(Math.min(0.3, this.bar / 9) * SR);
    for (const t of this.kicks) { const s = Math.round(t * SR); for (let i = 0; i < len && s + i < this.n; i++) { const k = i / len; e[s + i] = Math.min(e[s + i], 1 - depth * (1 - k * k * (3 - 2 * k))); } }
    return e;
  }
  private r(tag: string) { return rng(hash(`${tag}${this.count++}`)); }

  /** Written notes, as times and pitches. The phrase starts again at the head of each run of bars. */
  private read(text: string, o: Mix, tag: string): Ev[] {
    const bars = text.split("|").map((b) => b.trim().split(/\s+/).filter(Boolean));
    const list = expand(o.on ?? "all", this.m), out: Ev[] = [], r = this.r(tag);
    let run = 0, open: Ev | null = null;
    list.forEach((bar, k) => {
      if (k && bar !== list[k - 1] + 1) { run = 0; open = null; }
      const words = bars[(o.along && bar >= 0 ? bar : run++) % bars.length], step = this.bar / words.length;
      words.forEach((w, i) => {
        const bits = [...w.matchAll(/(~?)(?:\(([^)]*)\))?([SrRgGmMPdDnN][',]*)|(-)|(_)/g)], d = step / Math.max(1, bits.length);
        bits.forEach((b, j) => {
          const late = (o.swing ?? this.m.swing ?? 0) * (words.length >= this.m.beats * 2 && i % 2 && !j ? step : 0);
          const t = this.time(bar) + i * step + j * d + late;
          if (b[4]) { if (open) open.d = t + d - open.t; return; }
          if (b[5]) { open = null; return; }
          const slide = !!b[1] && !!open;
          if (open && t - (open.t + open.d) < 0.04) open.d = t - open.t;
          const beat = i % Math.max(1, Math.round(words.length / this.m.beats)) === 0 && !j;
          const grace = b[2] ? [...b[2].matchAll(/[SrRgGmMPdDnN][',]*/g)].map((x) => this.pitch(x[0], o)) : undefined;
          const ev: Ev = { t: t + (slide ? 0 : (r() - 0.35) * (o.loose ?? 0.008)), d, m: this.pitch(b[3], o), v: Math.min(1, (i === 0 ? 0.92 : beat ? 0.8 : 0.68) + (r() - 0.5) * 0.14), slide, grace };
          out.push(ev); open = ev;
        });
      });
    });
    return out;
  }
  private pitch(s: string, o: Mix) { return this.m.sa + 12 * (o.oct ?? 0) + SWAR[s[0]] + 12 * ((s.match(/'/g)?.length ?? 0) - (s.match(/,/g)?.length ?? 0)); }
  private chords(text: string, o: Mix): Chord[] {
    const bars = text.trim().split(/\s+/), out: Chord[] = [];
    let run = 0; // only the run-up counts from its own start; everyone else is on the same chord
    const list = expand(o.on ?? "all", this.m);
    list.forEach((bar) => {
      const parts = bars[(bar >= 0 ? bar : run++) % bars.length].split("/"), d = this.bar / parts.length;
      parts.forEach((p, i) => { const [root, q = "M"] = p.split(":"); const m = this.pitch(root, { ...o, oct: 0 }); out.push({ t: this.time(bar) + i * d, d, root: m, notes: QUAL[q].map((x) => m + x) }); });
    });
    return out;
  }

  /** One flute, reed, bow or voice on the tune; `players` makes it a section. */
  sing(who: VoiceName, text: string, o: Mix & { players?: number; spread?: number } = {}) {
    const evs = this.round(this.read(text, o, who)), seed = this.count;
    const [L, R] = o.players ? section(who, evs, this.n, o.players, o.spread ?? 9, seed) : (() => { const x = sing(who, evs, this.n, seed); return [x, x]; })();
    this.notes.push(...evs.map((e) => ({ part: who, kind: "tune" as const, t: e.t, d: e.d, m: [e.m] })));
    this.put(who, L, R, { ...o, gain: (o.gain ?? 1) * level(who, () => sing(who, [{ t: 0, d: 1, m: 69, v: 0.8 }], SR)) });
    return this;
  }
  /** Long chords held by a section, each player keeping to the nearest note. */
  choir(who: VoiceName, prog: string, o: Mix & { players?: number; low?: number } = {}) {
    const cs = this.round(this.chords(prog, o));
    this.notes.push(...cs.map((c) => ({ part: who, kind: "chord" as const, t: c.t, d: c.d, m: c.notes })));
    const base = this.m.sa + 12 * (o.oct ?? 0);
    for (let v = 0; v < 3; v++) {
      let last = base + [0, 5, 9][v];
      const line = cs.map((c): Ev => { const pick = c.notes.slice(0, 4).flatMap((x) => [-24, -12, 0, 12, 24].map((k) => x + k)).sort((a, b) => Math.abs(a - last) - Math.abs(b - last)).filter((x) => c.notes.some((y, i) => (x - y) % 12 === 0 && i % 3 === v % c.notes.length))[0] ?? c.notes[v % c.notes.length]; last = pick; return { t: c.t, d: c.d - 0.01, m: pick, v: 0.6 }; });
      const [L, R] = section(who, line, this.n, o.players ?? 2, 10, this.count++ + v * 7);
      this.put(`${who} chords`, L, R, { ...o, gain: (o.gain ?? 0.3) * 1.1 * level(who, () => sing(who, [{ t: 0, d: 1, m: 69, v: 0.8 }], SR)), pan: [-0.35, 0.3, 0][v] });
    }
    return this;
  }
  /** Something plucked or struck on the tune. `ring` lets notes run over each other. */
  play(what: StringName | BellName | "piano" | "softpiano" | "epiano" | PatchName, text: string, o: Mix & { ring?: number } = {}) {
    const evs = this.round(this.read(text, o, what));
    this.notes.push(...evs.map((e) => ({ part: what, kind: "tune" as const, t: e.t, d: e.d, m: [e.m] })));
    return this.strike(what, evs, o);
  }
  private strike(what: string, evs: Ev[], o: Mix & { ring?: number }) {
    const L = new Float32Array(this.n), R = new Float32Array(this.n), r = this.r(what), sorted = [...evs].sort((a, b) => a.t - b.t);
    sorted.forEach((e, i) => {
      const next = sorted[i + 1];
      if (e.slide && i && what in STR) return; // the string before it is pulled to this note
      const pull = next?.slide && what in STR ? { to: next.m, at: Math.max(0.03, next.t - e.t - 0.05), over: Math.min(0.14, next.d * 0.5 + 0.03) } : undefined;
      const d = Math.max(0.09, e.d + (pull ? next!.d : 0)) * 1 + (o.ring ?? 0), seed = Math.floor(r() * 3);
      const x = sound(what, e.m, what in STR ? Math.round(d * 20) / 20 || 0.1 : what === "epiano" ? d : /piano/.test(what) ? Math.round((d + 0.1) * 10) / 10 : e.d * 0.92, e.v, seed, pull);
      const s = Math.round(e.t * SR), g = 0.35 + 0.65 * e.v, side = what === "piano" || what === "softpiano" ? Math.max(-0.5, Math.min(0.5, (e.m - 64) / 50)) : (seed - 1) * 0.12;
      for (let k = Math.max(0, -s); k < x.length && s + k < this.n; k++) { L[s + k] += x[k] * g * (1 - side); R[s + k] += x[k] * g * (1 + side); }
      for (const [j, m] of (what in STR || !e.grace ? [] : e.grace).entries()) { const y = what in BELLS ? bell(what as BellName, m) : piano(m, 0.2, e.v * 0.6); const q = Math.round((e.t - (e.grace!.length - j) * 0.055) * SR); for (let k = Math.max(0, -q); k < y.length && q + k < this.n && k < 5000; k++) { const z = y[k] * g * 0.5 * (1 - k / 5000); L[q + k] += z; R[q + k] += z; } }
    });
    this.put(what, L, R, { ...o, gain: (o.gain ?? 1) * level(what, () => sound(what, LOW.has(what) ? 40 : 67, 0.9, 0.8, 1)) });
    return this;
  }
  /** Chord notes in turn: 0 is the lowest, and counting past the top carries on an octave up. */
  arp(what: Parameters<Desk["play"]>[0], prog: string, steps: string, o: Mix & { ring?: number } = {}) {
    const r = this.r("arp"), evs: Ev[] = [];
    this.notes.push(...this.round(this.chords(prog, o)).map((c) => ({ part: what, kind: "chord" as const, t: c.t, d: c.d, m: c.notes })));
    for (const c of this.chords(prog, o)) { const w = steps.trim().split(/\s+/), d = (this.bar / w.length), n = Math.round(c.d / d), from = Math.round(((c.t % this.bar) / d)) % w.length; for (let i = 0; i < n; i++) { const x = w[(from + i) % w.length]; if (x === ".") continue; for (const y of x.split("+")) { const k = +y, late = (o.swing ?? this.m.swing ?? 0) * (i % 2 ? d : 0); evs.push({ t: c.t + i * d + late + (r() - 0.4) * 0.006, d, m: c.notes[k % c.notes.length] + 12 * (Math.floor(k / c.notes.length) + (o.oct ?? 0)), v: (i % 4 ? 0.62 : 0.82) + (r() - 0.5) * 0.12 }); } } }
    return this.strike(what, this.round(evs), o);
  }
  /** A strummed hand: D down, U up, x muted. */
  strum(what: StringName, prog: string, hand: string, o: Mix = {}) {
    const r = this.r("strum"), evs: Ev[] = [], h = [...hand.replace(/\s/g, "")];
    this.notes.push(...this.round(this.chords(prog, o)).map((c) => ({ part: what, kind: "chord" as const, t: c.t, d: c.d, m: c.notes })));
    for (const c of this.chords(prog, o)) { const d = this.bar / h.length, n = Math.round(c.d / d), from = Math.round((c.t % this.bar) / d) % h.length; const wide = [c.notes[0], c.notes[2] ?? c.notes[1], c.notes[0] + 12, c.notes[1] + 12, (c.notes[2] ?? c.notes[1]) + 12].map((m) => m + 12 * (o.oct ?? 0)); for (let i = 0; i < n; i++) { const x = h[(from + i) % h.length]; if (x === ".") continue; let len = 1; while (i + len < n && h[(from + i + len) % h.length] === ".") len++; const notes = x === "U" ? [...wide].reverse().slice(0, 3) : wide; notes.forEach((m, k) => evs.push({ t: c.t + i * d + k * (x === "x" ? 0.003 : 0.011) + (r() - 0.5) * 0.006, d: x === "x" ? 0.06 : len * d, m, v: (x === "D" ? 0.72 : 0.5) + r() * 0.1 })); } }
    return this.strike(what, this.round(evs), o);
  }
  /** Bass under the chords: 1 root, 5 fifth, 8 octave, 7 the seventh below. */
  bass(what: PatchName | StringName | "piano", prog: string, steps: string, o: Mix & { ring?: number } = {}) {
    const evs: Ev[] = [], w = [...steps.replace(/\s/g, "")];
    for (const c of this.chords(prog, o)) { const d = this.bar / w.length, n = Math.round(c.d / d), from = Math.round((c.t % this.bar) / d) % w.length; for (let i = 0; i < n; i++) { const x = w[(from + i) % w.length]; if (x === "." || x === "-") continue; let len = 1; while (i + len < n && w[(from + i + len) % w.length] === "-") len++; let m = c.root + ({ 1: 0, 5: 7, 8: 12, 7: -2, 3: c.notes[1] - c.root } as Record<string, number>)[x] + 12 * (o.oct ?? -2); while (m > 52) m -= 12; while (m < 28) m += 12; evs.push({ t: c.t + i * d, d: d * len * 0.95, m, v: 0.85 }); } }
    return this.strike(what, this.round(evs), { rev: 0.03, ...o });
  }
  /** Drum patterns, a letter a stroke. "boom:.6" plays it softer. */
  beat(map: Record<string, `${Hit}` | `${Hit}:${string}`>, text: string, o: Mix & { kick?: boolean } = {}) {
    const bars = text.split("|").map((b) => [...b.replace(/\s/g, "")]), list = expand(o.on ?? "all", this.m), L = new Float32Array(this.n), R = new Float32Array(this.n), r = this.r("beat"), evs: { t: number; x: Buf; g: number; p: number; hit: string }[] = [];
    let run = 0;
    list.forEach((bar, k) => {
      if (k && bar !== list[k - 1] + 1) run = 0;
      const steps = bars[run++ % bars.length], d = this.bar / steps.length;
      steps.forEach((c, i) => { const s = map[c]; if (!s) return; const [hit, g = "1"] = s.split(":"); const late = (o.swing ?? this.m.swing ?? 0) * (i % 2 ? d : 0); evs.push({ t: this.time(bar) + i * d + late + (i ? (r() - 0.45) * (o.loose ?? 0.007) : 0), x: KIT[hit as Hit], g: +g * (0.86 + 0.14 * (i % Math.max(1, Math.round(steps.length / this.m.beats)) ? 0 : 1) + (r() - 0.5) * 0.12), p: (r() - 0.5) * 0.12, hit }); });
    });
    for (const e of this.round(evs)) {
      if (/^(kick|eight|kicksoft|logbass)$/.test(e.hit)) this.kicks.push(e.t);
      const s = Math.round(e.t * SR);
      for (let i = Math.max(0, -s); i < e.x.length && s + i < this.n; i++) { L[s + i] += e.x[i] * e.g * (1 - e.p); R[s + i] += e.x[i] * e.g * (1 + e.p); }
    }
    this.put(`drums ${[...new Set(evs.map((e) => e.hit))].join("+")}`, L, R, { rev: 0.1, ...o, gain: (o.gain ?? 1) * (this.m.drums ?? 0.6) });
    return this;
  }
  /** Four tanpura strings, over and over, under everything. `first` is Pa, or Ma for some ragas. */
  drone(gain = 0.16, first = "P,", on = "in,all") {
    const per = Math.max(1, Math.round(4.2 / this.bar)), t4 = (per * this.bar) / 4, evs: Ev[] = [];
    for (let b = -this.m.intro; b < this.m.bars; b += per) [first, "S", "S", "S,"].forEach((s, i) => evs.push({ t: this.time(b) + i * t4, d: Math.min(5, t4 * 3.4), m: this.pitch(s, { oct: this.m.sa > 62 ? -1 : 0 }), v: 0.7 }));
    void on;
    return this.strike("tanpura", this.round(evs), { gain: gain * 0.5, rev: 0.3, ring: 0 });
  }
  /** One sound, once: bar and pulse. */
  hit(what: Hit, bar: number, pulse = 0, o: Mix = {}) {
    const x = KIT[what], L = new Float32Array(this.n), s = Math.round((this.time(bar) + (pulse * this.bar) / this.m.beats) * SR);
    for (let i = Math.max(0, -s); i < x.length && s + i < this.n; i++) L[s + i] += x[i];
    this.put(what, L, L, { rev: 0.4, ...o });
    return this;
  }
  /** A rush of air into the next section. */
  rise(into: number, bars = 1, gain = 0.12) {
    const L = new Float32Array(this.n), R = new Float32Array(this.n), a = Math.max(0, Math.round(this.time(into - bars) * SR)), z = Math.round(this.time(into) * SR), r = this.r("rise");
    for (let i = a; i < z; i++) { const k = (i - a) / (z - a); L[i] = (r() * 2 - 1) * k ** 2.6; R[i] = (r() * 2 - 1) * k ** 2.6; }
    for (const c of [L, R]) { eq(c, { type: "high", f: 900 }); eq(c, { type: "peak", f: 4200, q: 0.7, db: 4 }); eq(c, { type: "low", f: 9000 }); }
    this.put("rise", L, R, { gain: gain * 0.25, rev: 0.3 });
    return this;
  }
  /** The conch: one long note, rising into place. */
  shankh(bar: number, pulse = 0, secs = 2.6, gain = 0.3) {
    const t = this.time(bar) + (pulse * this.bar) / this.m.beats, m = this.m.sa + (this.m.sa > 62 ? 0 : 12);
    const x = sing("horn", [{ t, d: 0.3, m: m - 2, v: 0.5 }, { t: t + 0.3, d: secs - 0.3, m, v: 1, slide: true }], this.n, 5), y = sing("pepa", [{ t, d: 0.3, m: m - 2, v: 0.3 }, { t: t + 0.3, d: secs - 0.3, m, v: 0.8, slide: true }], this.n, 6);
    for (let i = 0; i < x.length; i++) x[i] = x[i] + y[i] * 0.1;
    this.put("shankh", x, x, { gain, rev: 0.7 });
    return this;
  }

  /** Room, glue, level: the finished stereo pair and where it loops. */
  finish() {
    const { m } = this, beat = this.bar / m.beats;
    const [el, er] = pingpong(this.ech, m.beats >= 6 ? beat * 3 : beat * 0.75);
    for (let i = 0; i < this.n; i++) { this.L[i] += el[i]; this.R[i] += er[i]; this.wetL[i] += el[i] * 0.25; this.wetR[i] += er[i] * 0.25; }
    const [rl, rr] = reverb(this.wetL, this.wetR, m.space ?? "hall");
    for (let i = 0; i < this.n; i++) { this.L[i] += rl[i]; this.R[i] += rr[i]; }
    for (const c of [this.L, this.R]) { eq(c, { type: "high", f: 30 }); eq(c, { type: "peak", f: 300, q: 0.8, db: -1.5 }); eq(c, { type: "highshelf", f: 8500, db: 1.5 }); }
    let g = 10 ** ((-18 - lufs(this.L, this.R)) / 20);
    for (let i = 0; i < this.n; i++) { this.L[i] *= g; this.R[i] *= g; }
    compress(this.L, this.R, { at: 0.24, ratio: 2, attack: 0.02, release: 0.18 });
    g = 10 ** (((m.loud ?? -15.5) - lufs(this.L, this.R)) / 20);
    for (let i = 0; i < this.n; i++) { this.L[i] *= g; this.R[i] *= g; }
    limit(this.L, this.R);
    const from = this.time(1), to = from + m.bars * this.bar, a = Math.round(from * SR), z = Math.round(to * SR), x = Math.round(0.05 * SR);
    for (const c of [this.L, this.R]) { for (let i = 0; i < x; i++) { const k = (i + 1) / x; c[z - x + i] = c[z - x + i] * Math.cos((k * Math.PI) / 2) ** 2 + c[a - x + i] * Math.sin((k * Math.PI) / 2) ** 2; } for (let i = 0; i < 400; i++) c[i] *= i / 400; }
    // a little of the next bar stays on the end, in case a player reads past the join
    const end = Math.min(this.n, z + Math.round(0.12 * SR));
    for (const c of [this.L, this.R]) c.copyWithin(z, a, a + (end - z));
    return { L: this.L.subarray(0, end), R: this.R.subarray(0, end), body: this.time(0), from, to };
  }
}
const STR: Record<string, 1> = Object.fromEntries("sitar tanpura veena rabab oud tumbi dotara mandolin guitar nylon ukulele harp santoor upright ebass".split(" ").map((x) => [x, 1]));
