import type { Card, Music } from "../card";
import type { Timeline } from "../engine/film";
import { RATE, type SoundCues } from "./music";

type Stereo = { L: Float32Array<ArrayBuffer>; R: Float32Array<ArrayBuffer> };
let worker: Worker | null = null;
let jobs = 0;
const waiting = new Map<number, { ok: (s: Stereo) => void; no: (e: Error) => void }>();

function render(track: Music, seconds: number, cues: SoundCues): Promise<Stereo> {
  if (!worker) {
    worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (e: MessageEvent<Stereo & { id: number }>) => {
      waiting.get(e.data.id)?.ok(e.data);
      waiting.delete(e.data.id);
    };
    worker.onerror = () => {
      for (const w of waiting.values()) w.no(new Error("The music could not be made."));
      waiting.clear();
      worker = null;
    };
  }
  const id = ++jobs;
  return new Promise((ok, no) => {
    waiting.set(id, { ok, no });
    worker!.postMessage({ id, track, seconds, cues });
  });
}

const decode = async (ctx: BaseAudioContext, url: string) => ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());

let last: { key: string; mix: Promise<AudioBuffer> } | null = null;

/** The finished mix for a film: music or the maker's song, dipping under any narration. */
export function soundtrack(card: Card, timeline: Timeline): Promise<AudioBuffer> {
  const key = [card.music, timeline.duration, timeline.scenes.length, card.song?.length ?? 0, card.song?.slice(-40), card.voice?.length ?? 0, card.voice?.slice(-40)].join("|");
  if (last?.key === key) return last.mix;
  const mix = build(card, timeline);
  last = { key, mix };
  mix.catch(() => {
    if (last?.mix === mix) last = null;
  });
  return mix;
}

async function build(card: Card, tl: Timeline): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(2, Math.ceil(tl.duration * RATE), RATE);
  const bed = ctx.createGain();
  bed.connect(ctx.destination);
  const src = ctx.createBufferSource();
  if (card.song) {
    src.buffer = await decode(ctx, card.song);
    src.loop = src.buffer.duration < tl.duration;
    bed.gain.setValueAtTime(0.9, Math.max(0, tl.duration - 2));
    bed.gain.linearRampToValueAtTime(0, tl.duration);
  } else {
    const { L, R } = await render(card.music, tl.duration, { opening: tl.opensAt, cuts: tl.scenes.slice(2).map((s) => s.start) });
    src.buffer = ctx.createBuffer(2, L.length, RATE);
    src.buffer.copyToChannel(L, 0);
    src.buffer.copyToChannel(R, 1);
  }
  src.connect(bed);
  // a song starts when the card opens; the composed score covers the whole film
  src.start(card.song ? tl.opensAt : 0);
  if (card.voice) {
    const voice = ctx.createBufferSource();
    voice.buffer = await decode(ctx, card.voice);
    const at = tl.scenes[1].start + 0.6;
    const end = Math.min(tl.duration - 0.5, at + voice.buffer.duration);
    const duck = ctx.createGain();
    bed.disconnect();
    bed.connect(duck).connect(ctx.destination);
    duck.gain.setValueAtTime(1, Math.max(0, at - 0.5));
    duck.gain.linearRampToValueAtTime(0.3, at);
    duck.gain.setValueAtTime(0.3, end);
    duck.gain.linearRampToValueAtTime(1, end + 0.9);
    voice.connect(ctx.destination);
    voice.start(at);
  }
  return ctx.startRendering();
}
