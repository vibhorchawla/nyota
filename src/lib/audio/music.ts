/**
 * The tunes: finished recordings of our own, made by `npm run music` and served
 * from public/music. This table says where the bars fall, so scenes can be cut
 * on them and a tune can go round for as long as a guest stays.
 */
import type { Music } from "../card";
import tunes from "./tunes.json";

/** Seconds: one bar, where the tune proper begins, and the stretch that repeats. */
export type Tune = { bar: number; body: number; from: number; to: number };
const TABLE: Partial<Record<Music, Tune>> = tunes;

export const tuneOf = (m: Music): Tune | undefined => TABLE[m];
export const tuneUrl = (m: Music) => `/music/${m}.m4a`;
/** Scenes change on the beat. A slow tune's half bar is still a good place to cut. */
export function beatOf(m: Music): number {
  const bar = TABLE[m]?.bar ?? 2.4;
  return bar > 2.6 ? bar / 2 : bar;
}
