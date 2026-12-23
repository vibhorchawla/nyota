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

/** Trims a song to a minute and compresses it so it can travel with the card. */
export async function shrinkSong(file: Blob): Promise<string> {
  const ctx = new OfflineAudioContext(2, 1, 44100);
  let full: AudioBuffer;
  try {
    full = await ctx.decodeAudioData(await file.arrayBuffer());
  } catch {
    throw new Error("That song couldn't be opened. Please use an MP3, M4A or WAV.");
  }
  const n = Math.min(full.length, 60 * full.sampleRate);
  const cut = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: full.sampleRate });
  for (const ch of [0, 1]) cut.copyToChannel(full.getChannelData(Math.min(ch, full.numberOfChannels - 1)).slice(0, n), ch);
  const codec = await getFirstEncodableAudioCodec(["aac", "opus"], { numberOfChannels: 2, sampleRate: full.sampleRate, bitrate: 112_000 });
  if (!codec) {
    if (file.size < 1_100_000) return toDataUrl(file);
    throw new Error("This browser can't shorten songs. Please choose a file under 1 MB.");
  }
  const out = new Output({ format: new Mp4OutputFormat(), target: new BufferTarget() });
  const source = new AudioBufferSource({ codec, bitrate: 112_000 });
  out.addAudioTrack(source);
  await out.start();
  await source.add(cut);
  source.close();
  await out.finalize();
  return toDataUrl(new Blob([out.target.buffer!], { type: "audio/mp4" }));
}
