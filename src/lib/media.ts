import { bestPart } from "./audio/hook";
import { AudioBufferSource, BufferTarget, getFirstEncodableAudioCodec, Mp4OutputFormat, Output } from "mediabunny";

const toDataUrl = (blob: Blob) =>
  new Promise<string>((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => no(new Error("That file could not be read."));
    r.readAsDataURL(blob);
  });

/** Shrinks a picture to card size. Re-encoding also drops location data from phone photos. */
export async function shrinkImage(src: Blob, max = 1600): Promise<string> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(src);
  } catch {
    throw new Error("That picture couldn't be opened. Please use a JPG, PNG or WebP.");
  }
  for (const [size, q] of [[max, 0.82], [max, 0.7], [1280, 0.7], [1000, 0.66]]) {
    const k = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bitmap.width * k);
    c.height = Math.round(bitmap.height * k);
    c.getContext("2d")!.drawImage(bitmap, 0, 0, c.width, c.height);
    const url = c.toDataURL("image/jpeg", q);
    if (url.length < 620_000) return url;
  }
  throw new Error("That picture is too detailed to fit. Please try another.");
}

/** Decode a recording from this device. */
export async function openSong(file: Blob): Promise<AudioBuffer> {
  try {
    return await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await file.arrayBuffer());
  } catch {
    throw new Error("That song couldn't be opened. Please use an MP3, M4A or WAV.");
  }
}

const LONGEST = 60;
/** Up to a minute of a recording from `from`, small enough to travel with the card. It fades at the end if it was cut. */
async function pack(full: AudioBuffer, from = 0): Promise<string> {
  const rate = full.sampleRate, a = Math.floor(from * rate);
  const n = Math.min(full.length - a, LONGEST * rate), cut = a + n < full.length;
  const out = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: rate });
  for (const ch of [0, 1]) {
    const x = full.getChannelData(Math.min(ch, full.numberOfChannels - 1)).slice(a, a + n);
    const fade = Math.min(n, 2 * rate);
    if (cut) for (let i = 0; i < fade; i++) x[n - 1 - i] *= i / fade;
    out.copyToChannel(x, ch);
  }
  const codec = await getFirstEncodableAudioCodec(["aac", "opus"], { numberOfChannels: 2, sampleRate: rate, bitrate: 112_000 });
  if (!codec) throw new Error("This browser can't shorten recordings. Please try Chrome or Edge.");
  const file = new Output({ format: new Mp4OutputFormat(), target: new BufferTarget() });
  const source = new AudioBufferSource({ codec, bitrate: 112_000 });
  file.addAudioTrack(source);
  await file.start();
  await source.add(out);
  source.close();
  await file.finalize();
  return toDataUrl(new Blob([file.target.buffer!], { type: "audio/mp4" }));
}
/** Spoken words, from their first second. */
export const shrinkSong = async (file: Blob) => pack(await openSong(file));

/** The whole of the last song added, so its main line can be moved without asking for the file again. */
let original: { song: string; buffer: AudioBuffer; from: number } | null = null;
export const originalOf = (song: string) => (original?.song === song ? original : null);
/** Long enough to lead in to the names on any template. */
const LEAD = 7;
/** Keep the minute around `line`, the second its main line begins. */
export async function cutSong(buffer: AudioBuffer, line: number): Promise<{ song: string; songAt: number }> {
  const from = Math.max(0, line - LEAD);
  const song = await pack(buffer, from);
  original = { song, buffer, from };
  return { song, songAt: line - from };
}
/** Add the maker's own music, starting from the part people wait for. */
export async function addSong(file: File): Promise<{ song: string; songAt: number; songName: string }> {
  const buffer = await openSong(file);
  return { ...(await cutSong(buffer, bestPart(buffer.getChannelData(0), buffer.sampleRate))), songName: file.name.replace(/\.\w{2,4}$/, "").slice(0, 60) };
}
