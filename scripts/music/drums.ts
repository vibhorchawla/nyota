/** Skins, sticks, hands and metal. */
import { eq, rng, sin1, SR, type Buf } from "./dsp.ts";
import { modes, type Mode } from "./plucks.ts";

const TAU = Math.PI * 2;
type Skin = { f: number; to?: number; over?: number; modes: Mode[]; d: number; slap?: number; snap?: number; cut?: number; low?: number };
/** A drumhead whose note can fall, or rise under the palm, with the slap of whatever struck it. */
function skin({ f, to = f, over = 0.05, modes: list, d, slap = 0, snap = 0.004, cut = 0.4, low = 0 }: Skin, seed: number): Buf {
  const n = Math.round(d * SR), x = new Float32Array(n), r = rng(seed * 57 + 3);
  const ph = list.map(() => 0);
  let lp = 0, hp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, now = to + (f - to) * Math.exp(-t / over);
    let s = 0;
    for (let k = 0; k < list.length; k++) { const [q, a, t60] = list[k]; ph[k] += (now * q) / SR; s += a * sin1(ph[k]) * 10 ** ((-3 * t) / t60); }
    lp += (r() * 2 - 1 - lp) * cut; hp += (lp - hp) * low;
    x[i] = (s * Math.min(1, i / 30) + (lp - hp) * slap * Math.exp(-t / snap)) * Math.min(1, (n - i) / 600);
  }
  return x;
}
const noise = (d: number, seed: number, env: (t: number) => number) => { const r = rng(seed * 91 + 1); return Float32Array.from({ length: Math.round(d * SR) }, (_, i) => (r() * 2 - 1) * env(i / SR)); };
const sum = (...xs: [Buf, number, number?][]) => { const out = new Float32Array(Math.max(...xs.map(([x, , at = 0]) => x.length + Math.round(at * SR)))); for (const [x, g, at = 0] of xs) { const s = Math.round(at * SR); for (let i = 0; i < x.length; i++) out[s + i] += x[i] * g; } return out; };
const metal = (d: number, list: [number, number, number][], seed = 1) => { const r = rng(seed); return modes(1, d, list.map(([f, a, t]) => [f * (1 + (r() - 0.5) * 0.01), a, t]), 0.0006, true); };

const cheek = (f: number) => ({ // the tuned black spot makes a tabla's overtones a clean 1 2 3 4 5
  na: skin({ f, modes: [[1, 0.1, 0.25], [2, 0.34, 0.75], [3, 0.42, 0.55], [4, 0.14, 0.3], [5, 0.07, 0.2]], d: 0.8, slap: 0.55, snap: 0.0035, cut: 0.6 }, 1),
  tin: skin({ f, modes: [[1, 0.55, 1.1], [2, 0.3, 0.8], [3, 0.12, 0.45], [4, 0.05, 0.25]], d: 1.1, slap: 0.2, snap: 0.003, cut: 0.4 }, 2),
  tun: skin({ f: f * 1.02, to: f, modes: [[1, 0.8, 1], [2, 0.1, 0.4]], d: 1, slap: 0.15, snap: 0.005, cut: 0.25 }, 3),
  te: skin({ f: f * 1.3, modes: [[1, 0.16, 0.07], [1.7, 0.12, 0.05]], d: 0.16, slap: 0.75, snap: 0.01, cut: 0.35, low: 0.05 }, 4),
});
const bayan = (f: number) => ({
  ge: skin({ f: f * 1.1, to: f * 1.42, over: 0.16, modes: [[1, 0.95, 0.75], [2, 0.16, 0.35], [3, 0.05, 0.2]], d: 0.85, slap: 0.3, snap: 0.006, cut: 0.15 }, 5),
  ghe: skin({ f: f * 1.5, to: f, over: 0.1, modes: [[1, 0.95, 0.85], [2, 0.16, 0.35]], d: 0.9, slap: 0.3, snap: 0.006, cut: 0.15 }, 6),
  ke: skin({ f: f * 2.2, modes: [[1, 0.2, 0.06]], d: 0.14, slap: 0.7, snap: 0.012, cut: 0.2 }, 7),
});
const T = cheek(277.2), B = bayan(78);
export const KIT = {
  // tabla, by the names its strokes are taught with
  na: T.na, tin: T.tin, tun: T.tun, te: T.te, ge: B.ge, ghe: B.ghe, ke: B.ke, dha: sum([T.na, 0.9], [B.ge, 0.95]), dhin: sum([T.tin, 0.85], [B.ghe, 0.95]),
  // dholak: hands on both ends
  dhoom: skin({ f: 176, to: 88, over: 0.055, modes: [[1, 1, 0.5], [1.6, 0.25, 0.22], [2.2, 0.12, 0.15]], d: 0.6, slap: 0.45, snap: 0.006, cut: 0.2 }, 11),
  dhee: skin({ f: 104, to: 158, over: 0.12, modes: [[1, 0.95, 0.45], [1.6, 0.2, 0.2]], d: 0.55, slap: 0.35, snap: 0.005, cut: 0.2 }, 12),
  taa: skin({ f: 395, modes: [[1, 0.45, 0.2], [1.59, 0.34, 0.14], [2.14, 0.22, 0.1], [2.65, 0.14, 0.08]], d: 0.3, slap: 0.95, snap: 0.007, cut: 0.7, low: 0.1 }, 13),
  tak: skin({ f: 520, modes: [[1, 0.25, 0.08], [1.59, 0.2, 0.06]], d: 0.14, slap: 0.7, snap: 0.008, cut: 0.6, low: 0.12 }, 14),
  // dhol: a bent stick on the bass skin, a cane on the treble
  boom: eq(sum([skin({ f: 145, to: 68, over: 0.035, modes: [[1, 1.1, 0.62], [1.59, 0.3, 0.28], [2.3, 0.14, 0.16]], d: 0.75, slap: 0.75, snap: 0.007, cut: 0.25 }, 21), 1], [noise(0.05, 3, (t) => Math.exp(-t / 0.006)), 0.12]), { type: "peak", f: 2400, q: 1, db: 3 }),
  tilli: eq(skin({ f: 430, modes: [[1, 0.34, 0.11], [1.59, 0.3, 0.09], [2.3, 0.24, 0.07], [3.1, 0.14, 0.05]], d: 0.2, slap: 1.25, snap: 0.0065, cut: 0.85, low: 0.2 }, 22), { type: "peak", f: 3300, q: 0.9, db: 4 }),
  ghost: eq(skin({ f: 430, modes: [[1, 0.16, 0.06], [1.59, 0.12, 0.05]], d: 0.09, slap: 0.5, snap: 0.005, cut: 0.7, low: 0.2 }, 23), { type: "peak", f: 3000, q: 0.9, db: 3 }),
  // tasha, the kettle drum that crackles over a procession
  tasha: eq(skin({ f: 690, modes: [[1, 0.3, 0.1], [1.5, 0.26, 0.08], [2.2, 0.2, 0.06]], d: 0.16, slap: 1.2, snap: 0.009, cut: 0.95, low: 0.3 }, 24), { type: "peak", f: 4200, q: 0.9, db: 3 }),
  // dhak, big and dry, with feathers on
  dhak: skin({ f: 205, to: 112, over: 0.03, modes: [[1, 0.9, 0.34], [1.59, 0.5, 0.2], [2.14, 0.34, 0.14], [2.9, 0.2, 0.1]], d: 0.45, slap: 0.85, snap: 0.008, cut: 0.4 }, 31),
  dhakhi: skin({ f: 318, to: 285, over: 0.03, modes: [[1, 0.5, 0.2], [1.59, 0.42, 0.14], [2.3, 0.3, 0.1]], d: 0.28, slap: 0.95, snap: 0.006, cut: 0.6, low: 0.06 }, 32),
  // mridangam and thavil
  tham: skin({ f: 98, to: 92, over: 0.04, modes: [[1, 1, 0.7], [2, 0.22, 0.35], [3, 0.08, 0.2]], d: 0.75, slap: 0.3, snap: 0.006, cut: 0.2 }, 41),
  dhim: skin({ f: 294, modes: [[1, 0.42, 0.55], [2, 0.34, 0.45], [3, 0.2, 0.3]], d: 0.6, slap: 0.3, snap: 0.004, cut: 0.45 }, 42),
  nam: skin({ f: 294, modes: [[2, 0.34, 0.5], [3, 0.4, 0.35], [4, 0.16, 0.2]], d: 0.5, slap: 0.6, snap: 0.003, cut: 0.7 }, 43),
  ki: skin({ f: 420, modes: [[1, 0.2, 0.06]], d: 0.12, slap: 0.75, snap: 0.007, cut: 0.5, low: 0.1 }, 44),
  thavil: eq(skin({ f: 480, modes: [[1, 0.5, 0.16], [1.59, 0.4, 0.12], [2.3, 0.28, 0.09]], d: 0.24, slap: 1.1, snap: 0.005, cut: 0.8, low: 0.15 }, 45), { type: "peak", f: 2600, q: 1, db: 4 }),
  thavillow: skin({ f: 150, to: 104, over: 0.04, modes: [[1, 1, 0.34], [1.59, 0.34, 0.18]], d: 0.45, slap: 0.6, snap: 0.006, cut: 0.3 }, 46),
  // chenda: two sticks, no mercy
  chenda: eq(skin({ f: 560, to: 530, over: 0.02, modes: [[1, 0.55, 0.13], [1.59, 0.46, 0.1], [2.14, 0.3, 0.08], [2.9, 0.18, 0.06]], d: 0.2, slap: 1.1, snap: 0.004, cut: 0.85, low: 0.15 }, 47), { type: "peak", f: 2100, q: 1, db: 4 }),
  chendalow: skin({ f: 128, to: 105, over: 0.03, modes: [[1, 1, 0.3], [1.59, 0.4, 0.2], [2.3, 0.2, 0.12]], d: 0.4, slap: 0.7, snap: 0.005, cut: 0.4 }, 48),
  edakka: skin({ f: 330, to: 410, over: 0.07, modes: [[1, 0.7, 0.28], [2.1, 0.2, 0.12]], d: 0.35, slap: 0.35, snap: 0.004, cut: 0.4 }, 49),
  // khol, daf, nagada, log drums, parai
  khol: skin({ f: 520, modes: [[1, 0.5, 0.3], [2.02, 0.34, 0.2], [3.1, 0.14, 0.12]], d: 0.4, slap: 0.5, snap: 0.003, cut: 0.7 }, 51),
  khollow: skin({ f: 92, to: 148, over: 0.1, modes: [[1, 1, 0.5], [2, 0.14, 0.2]], d: 0.55, slap: 0.3, snap: 0.005, cut: 0.2 }, 52),
  daf: skin({ f: 118, to: 96, over: 0.05, modes: [[1, 1, 0.55], [1.59, 0.45, 0.35], [2.14, 0.28, 0.25], [2.65, 0.16, 0.18]], d: 0.7, slap: 0.45, snap: 0.012, cut: 0.22 }, 53),
  daftek: skin({ f: 420, modes: [[1, 0.2, 0.1], [1.7, 0.2, 0.08], [2.6, 0.14, 0.06]], d: 0.2, slap: 0.85, snap: 0.008, cut: 0.6, low: 0.08 }, 54),
  nagada: skin({ f: 132, to: 78, over: 0.05, modes: [[1, 1.1, 0.95], [1.5, 0.5, 0.6], [1.98, 0.3, 0.4], [2.44, 0.16, 0.3]], d: 1.2, slap: 0.7, snap: 0.009, cut: 0.22 }, 55),
  nagadahi: skin({ f: 240, to: 188, over: 0.04, modes: [[1, 0.8, 0.45], [1.5, 0.4, 0.3], [2, 0.26, 0.22]], d: 0.6, slap: 0.7, snap: 0.006, cut: 0.4 }, 56),
  log: skin({ f: 150, to: 128, over: 0.02, modes: [[1, 0.9, 0.3], [2.7, 0.3, 0.12], [4.8, 0.1, 0.06]], d: 0.4, slap: 0.35, snap: 0.005, cut: 0.3 }, 57),
  loghi: skin({ f: 262, modes: [[1, 0.7, 0.2], [2.7, 0.3, 0.09]], d: 0.28, slap: 0.4, snap: 0.004, cut: 0.4 }, 58),
  parai: skin({ f: 205, to: 180, over: 0.03, modes: [[1, 0.7, 0.3], [1.59, 0.6, 0.22], [2.14, 0.4, 0.16], [2.9, 0.26, 0.1]], d: 0.4, slap: 1, snap: 0.006, cut: 0.6 }, 59),
  ghatam: skin({ f: 236, modes: [[1, 0.3, 0.16], [3.2, 0.34, 0.22], [5.1, 0.2, 0.14]], d: 0.3, slap: 0.35, snap: 0.003, cut: 0.6 }, 60),
  damru: skin({ f: 610, to: 560, over: 0.02, modes: [[1, 0.5, 0.09], [1.59, 0.4, 0.07]], d: 0.14, slap: 0.8, snap: 0.005, cut: 0.7, low: 0.1 }, 61),
  // hands and feet
  clap: eq(eq(sum(...[0, 0.011, 0.019, 0.027].map((t, i): [Buf, number, number] => [noise(0.2, 70 + i, (s) => Math.exp(-s / (i === 3 ? 0.045 : 0.006))), i === 3 ? 0.8 : 0.6, t])), { type: "band", f: 1500, q: 0.8 }), { type: "high", f: 500 }),
  crowd: eq(sum(...Array.from({ length: 9 }, (_, i): [Buf, number, number] => [eq(noise(0.12, 80 + i, (s) => Math.exp(-s / 0.011)), { type: "band", f: 950 + i * 150, q: 1.5 }), 0.7, (i * 7 % 9) * 0.0038])), { type: "high", f: 400 }),
  snap: eq(noise(0.1, 90, (t) => Math.exp(-t / 0.009) * Math.min(1, t * 900)), { type: "band", f: 2300, q: 2.2 }),
  ghungroo: sum(...Array.from({ length: 8 }, (_, i): [Buf, number, number] => [metal(0.16, [[4700 + i * 410, 0.1, 0.13], [7100 + i * 330, 0.07, 0.1]], i + 1), 0.7, (i * 5 % 8) * 0.0055])),
  stick: sum([metal(0.1, [[1850, 0.5, 0.05], [3120, 0.34, 0.035], [5200, 0.16, 0.025]], 5), 1], [noise(0.02, 5, (t) => Math.exp(-t / 0.0016)), 0.34]),
  // metal
  manjira: metal(1.3, [[3350, 0.24, 1.2], [3385, 0.2, 1.1], [5820, 0.16, 0.8], [7940, 0.12, 0.6], [10300, 0.06, 0.35]], 7),
  manjirashut: metal(0.16, [[3350, 0.22, 0.09], [5820, 0.18, 0.07], [7940, 0.12, 0.05]], 7),
  jhanjh: sum([metal(1, [[1720, 0.1, 0.9], [2590, 0.13, 0.85], [3870, 0.14, 0.8], [5230, 0.13, 0.7], [6790, 0.12, 0.6], [8430, 0.1, 0.5]], 8), 1], [eq(noise(0.5, 8, (t) => Math.exp(-t / 0.12)), { type: "high", f: 5000 }), 0.14]),
  kansor: metal(0.7, [[905, 0.4, 0.6], [1490, 0.3, 0.5], [2280, 0.26, 0.4], [3470, 0.18, 0.3], [5100, 0.1, 0.2]], 9),
  khartal: metal(0.12, [[2850, 0.3, 0.07], [4420, 0.3, 0.06], [6700, 0.2, 0.05]], 10),
  ghanta: metal(4, [[392, 0.3, 4], [784, 0.34, 3.4], [942, 0.18, 2.4], [1176, 0.14, 2], [1570, 0.2, 1.6], [2120, 0.1, 1], [3150, 0.06, 0.6]], 11),
  ghanti: metal(1.1, [[2093, 0.3, 1.1], [4410, 0.2, 0.8], [6900, 0.1, 0.4]], 12),
  tambourine: sum([eq(noise(0.2, 12, (t) => Math.exp(-t / 0.045)), { type: "high", f: 6000 }), 0.5], [metal(0.25, [[6200, 0.08, 0.2], [7900, 0.08, 0.18], [9600, 0.06, 0.15]], 13), 1]),
  sleigh: sum(...[0, 0.012, 0.03].map((t, i): [Buf, number, number] => [metal(0.3, [[4300 + i * 260, 0.07, 0.24], [5900 + i * 190, 0.07, 0.2], [8200, 0.05, 0.16]], 14 + i), 0.8, t])),
  gong: metal(6, [[98, 0.5, 6], [147, 0.3, 5], [203, 0.3, 4.6], [291, 0.24, 4], [412, 0.2, 3.4], [633, 0.14, 2.6], [950, 0.1, 2]], 15),
  // the modern half of the kit
  kick: eq(skin({ f: 165, to: 51, over: 0.028, modes: [[1, 1.15, 0.5]], d: 0.5, slap: 0.35, snap: 0.003, cut: 0.5 }, 91), { type: "peak", f: 62, q: 1, db: 2 }),
  kicksoft: skin({ f: 110, to: 55, over: 0.03, modes: [[1, 1, 0.36]], d: 0.4, slap: 0.12, snap: 0.004, cut: 0.2 }, 92),
  eight: Float32Array.from({ length: Math.round(0.95 * SR) }, (_, i) => { const t = i / SR; return Math.tanh(1.7 * Math.sin(TAU * (49 * t + 4.2 * (1 - Math.exp(-t / 0.022))))) * Math.exp(-t / 0.34) * Math.min(1, i / 40) * Math.min(1, (0.95 - t) * 12) * 0.85; }),
  snare: sum([skin({ f: 215, to: 185, over: 0.02, modes: [[1, 0.6, 0.16], [1.6, 0.3, 0.1]], d: 0.25, slap: 0.3, snap: 0.003, cut: 0.5 }, 93), 1], [eq(noise(0.3, 93, (t) => Math.exp(-t / 0.06)), { type: "high", f: 1600 }), 0.42]),
  rim: metal(0.1, [[1720, 0.5, 0.045], [2480, 0.3, 0.035], [520, 0.3, 0.05]], 16),
  hat: eq(noise(0.07, 94, (t) => Math.exp(-t / 0.014)), { type: "high", f: 7600 }),
  open: eq(noise(0.34, 95, (t) => Math.exp(-t / 0.1)), { type: "high", f: 7000 }),
  shaker: eq(noise(0.13, 96, (t) => Math.min(1, t * 32) * Math.exp(-t / 0.032)), { type: "band", f: 6200, q: 0.8 }),
  brush: eq(noise(0.24, 97, (t) => Math.min(1, t * 24) * Math.exp(-t / 0.06)), { type: "band", f: 3600, q: 0.5 }),
  ride: metal(1.1, [[2950, 0.06, 0.9], [4130, 0.07, 0.85], [5480, 0.07, 0.75], [6920, 0.06, 0.65], [8800, 0.05, 0.5]], 17),
  crash: eq(sum([noise(2.2, 98, (t) => Math.exp(-t / 0.55)), 0.5], [metal(2.2, [[3100, 0.05, 2], [4700, 0.05, 1.8], [6500, 0.05, 1.5]], 18), 1]), { type: "high", f: 3000 }),
  logbass: Float32Array.from({ length: Math.round(0.55 * SR) }, (_, i) => { const t = i / SR, f = 65.4; return Math.tanh(1.5 * Math.sin(TAU * (f * t + 1.6 * (1 - Math.exp(-t / 0.018))) + 1.3 * Math.exp(-t / 0.05) * Math.sin(TAU * f * 2 * t))) * Math.exp(-t / 0.19) * Math.min(1, i / 60) * 0.85; }),
  tom: skin({ f: 150, to: 92, over: 0.06, modes: [[1, 1, 0.45], [1.59, 0.25, 0.2]], d: 0.55, slap: 0.3, snap: 0.005, cut: 0.3 }, 99),
} satisfies Record<string, Buf>;
export type Hit = keyof typeof KIT;
// every stroke starts level, so a pattern's loudness is the player's choice
for (const k of Object.keys(KIT) as Hit[]) { let p = 0; for (const s of KIT[k]) p = Math.max(p, Math.abs(s)); for (let i = 0; i < KIT[k].length; i++) KIT[k][i] *= 0.8 / (p || 1); }
