import type { Card } from "../card";
import type { Timeline } from "../engine/film";
import { tuneOf, tuneUrl, type Tune } from "./music";

const RATE = 44100;
/** What a card sounds like, ready to play: one of our tunes or the maker's own song, and any spoken words. */
export type Sound = { bed?: AudioBuffer; tune?: Tune; /** Where the maker's own song reaches its main line. */ line?: number; voice?: AudioBuffer };

const files = new Map<string, Promise<AudioBuffer>>();
function read(url: string): Promise<AudioBuffer> {
  const had = files.get(url);
  if (had) return had;
  const made = (async () => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`The music didn't load (${res.status}).`);
    return new OfflineAudioContext(2, 1, RATE).decodeAudioData(await res.arrayBuffer());
  })();
  // a decoded minute is large: keep the last few, and never keep a failure
  files.set(url, made);
  made.catch(() => files.delete(url));
  for (const old of files.keys()) if (files.size > 4) files.delete(old);
  return made;
}

/** Fetch and decode a card's sound. Asking early means it is there when the card is opened. */
export async function loadSound(card: Card): Promise<Sound> {
  const tune = card.song ? undefined : tuneOf(card.music);
  const [bed, voice] = await Promise.all([card.song ? read(card.song) : tune && read(tuneUrl(card.music)), card.voice ? read(card.voice) : undefined]);
  return { bed, tune, line: card.song ? card.songAt : undefined, voice };
}

/**
 * Start a card's sound at `t` seconds into its film. The tune proper begins with the
 * names. `endless` is for a guest, who may stay as long as they like; a film fades out.
 * Returns a way to stop it without a click.
 */
export function playSound(ctx: BaseAudioContext, sound: Sound, tl: Timeline, t: number, endless: boolean): () => void {
  const now = ctx.currentTime;
  const out = ctx.createGain();
  out.connect(ctx.destination);
  const going: AudioBufferSourceNode[] = [];
  const bed = ctx.createGain();
  bed.connect(out);
  if (sound.bed) {
    const src = ctx.createBufferSource();
    src.buffer = sound.bed;
    src.loop = true;
    const { tune, line } = sound;
    const end = sound.bed.duration;
    if (tune) [src.loopStart, src.loopEnd] = [tune.from, Math.min(tune.to, end)];
    if (line !== undefined) [src.loopStart, src.loopEnd] = [Math.min(line, end - 1), end];
    const zero = line !== undefined ? tl.scenes[1].start - line : tune ? tl.scenes[1].start - tune.body : tl.opensAt;
    let at = Math.max(0, t - zero);
    const from = tune ? tune.from : src.loopStart, to = tune ? Math.min(tune.to, end) : end;
    if (at >= to) at = from + ((at - from) % (to - from));
    const when = now + Math.max(0, zero - t);
    bed.gain.setValueAtTime(0, when);
    // a little room, since compressed files can peak past full scale
    bed.gain.linearRampToValueAtTime(0.9, when + 0.25);
    src.connect(bed);
    src.start(when, at);
    going.push(src);
  }
  if (sound.voice) {
    const at = tl.scenes[1].start + 0.6;
    const end = Math.min(endless ? Infinity : tl.duration - 0.5, at + sound.voice.duration);
    if (t < end - 0.2) {
      const src = ctx.createBufferSource();
      src.buffer = sound.voice;
      src.connect(out);
      src.start(now + Math.max(0, at - t), Math.max(0, t - at));
      going.push(src);
      // the music steps back while someone is speaking
      const duck = ctx.createGain();
      bed.disconnect();
      bed.connect(duck).connect(out);
      const on = now + Math.max(0, at - t), off = now + end - t;
      duck.gain.setValueAtTime(1, Math.max(now, on - 0.5));
      duck.gain.linearRampToValueAtTime(0.3, Math.max(now + 0.05, on));
      duck.gain.setValueAtTime(0.3, off);
      duck.gain.linearRampToValueAtTime(1, off + 0.9);
    }
  }
  if (!endless) {
    const end = now + tl.duration - t;
    out.gain.setValueAtTime(1, Math.max(now, end - 1.8));
    out.gain.linearRampToValueAtTime(0, Math.max(now + 0.02, end));
  }
  return () => {
    const s = ctx.currentTime;
    out.gain.cancelScheduledValues(s);
    out.gain.setTargetAtTime(0, s, 0.03);
    for (const g of going) g.stop(s + 0.16);
    setTimeout(() => out.disconnect(), 400);
  };
}

/** The whole film's sound in one piece, for the MP4. Null when the card has none. */
export async function soundtrack(card: Card, tl: Timeline): Promise<AudioBuffer | null> {
  const sound = await loadSound(card);
  if (!sound.bed && !sound.voice) return null;
  const ctx = new OfflineAudioContext(2, Math.ceil(tl.duration * RATE), RATE);
  playSound(ctx, sound, tl, 0, false);
  return ctx.startRendering();
}
