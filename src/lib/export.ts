import { AudioBufferSource, BufferTarget, CanvasSource, getFirstEncodableAudioCodec, getFirstEncodableVideoCodec, Mp4OutputFormat, Output } from "mediabunny";
import { FORMATS, type Card } from "./card";
import { createFilm } from "./engine/film";
import { soundtrack } from "./audio/soundtrack";

const FPS = 30;
/** Small enough to send on WhatsApp without it being squeezed again. */
const MAX_BYTES = 14_000_000;

export type Exported = { blob: Blob; silent: boolean; width: number; height: number; seconds: number };

/** Renders every frame and encodes an MP4 on this device; nothing is uploaded. */
export async function exportMp4(card: Card, onProgress: (k: number) => void, signal: AbortSignal): Promise<Exported> {
  if (typeof VideoEncoder === "undefined") throw new Error("This browser can't make video files. Please use a recent Chrome, Edge or Safari.");
  const ratio = FORMATS[card.format].h / FORMATS[card.format].w;
  let width = 1080;
  let codec = null;
  for (width of [1080, 720]) {
    codec = await getFirstEncodableVideoCodec(["avc", "hevc", "av1", "vp9"], { width, height: Math.round(width * ratio), bitrate: 4_000_000, frameRate: FPS });
    if (codec) break;
  }
  if (!codec) throw new Error("This device has no video encoder the browser can use. Please try Chrome or Edge on a computer.");
  const film = await createFilm(card, width);
  const canvas = document.createElement("canvas");
  canvas.width = film.W;
  canvas.height = film.H;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const seconds = film.timeline.duration;
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: new BufferTarget() });
  const video = new CanvasSource(canvas, { codec, bitrate: Math.min(6_000_000, Math.floor((MAX_BYTES * 8) / seconds) - 160_000), keyFrameInterval: 2 });
  output.addVideoTrack(video, { frameRate: FPS });
  const sound = await soundtrack(card, film.timeline);
  const audioCodec = sound && (await getFirstEncodableAudioCodec(["aac", "opus"], { numberOfChannels: 2, sampleRate: sound.sampleRate, bitrate: 128_000 }));
  const audio = audioCodec ? new AudioBufferSource({ codec: audioCodec, bitrate: 128_000 }) : null;
  if (audio) output.addAudioTrack(audio);
  try {
    await output.start();
    if (audio && sound) {
      await audio.add(sound);
      audio.close();
    }
    const frames = Math.floor(seconds * FPS);
    for (let i = 0; i < frames; i++) {
      signal.throwIfAborted();
      film.draw(ctx, i / FPS);
      await video.add(i / FPS, 1 / FPS);
      if (i % 6 === 0) {
        onProgress(i / frames);
        await new Promise((r) => setTimeout(r));
      }
    }
    video.close();
    await output.finalize();
  } catch (e) {
    if (output.state !== "finalized") await output.cancel().catch(() => {});
    throw e;
  }
  onProgress(1);
  return { blob: new Blob([output.target.buffer!], { type: "video/mp4" }), silent: !!sound && !audio, width: film.W, height: film.H, seconds };
}
