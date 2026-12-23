export type Rng = () => number;

/** The same seed always gives the same run of numbers, so a card looks the same everywhere it is opened. */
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
export function shuffled<T>(list: readonly T[], r: Rng): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export const newSeed = () => 1 + Math.floor(Math.random() * 2 ** 31);
