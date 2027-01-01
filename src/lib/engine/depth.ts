/**
 * Reads real depth from a photograph with a small model that runs in the maker's browser (see
 * public/depth). The result is a small grey picture, near is light, that travels with the card,
 * so guests never load the model.
 */
import { canvas } from "./paint";

let worker: Worker | null = null;
let count = 0;
const waiting = new Map<number, { ok: (d: { near: Float32Array; w: number; h: number }) => void; no: (e: Error) => void }>();
function ask(pixels: Uint8ClampedArray, w: number, h: number) {
  if (!worker) {
    worker = new Worker("/depth/worker.js", { type: "module" });
    worker.onmessage = ({ data }) => {
      const job = waiting.get(data.id);
      waiting.delete(data.id);
      if (data.error) job?.no(new Error(data.error));
      else job?.ok(data);
    };
    worker.onerror = () => {
      for (const job of waiting.values()) job.no(new Error("The depth reader couldn't start."));
      waiting.clear();
      worker = null;
    };
  }
  const id = ++count;
  return new Promise<{ near: Float32Array; w: number; h: number }>((ok, no) => {
    waiting.set(id, { ok, no });
    worker!.postMessage({ id, pixels, w, h }, [pixels.buffer]);
  });
}

const LONG = 434;
/** A grey depth picture for `im` as a data URL, or null when this browser can't work it out. */
export async function readDepth(im: HTMLImageElement): Promise<string | null> {
  try {
    const k = LONG / Math.max(im.naturalWidth, im.naturalHeight);
    const [w, h] = [im.naturalWidth, im.naturalHeight].map((x) => Math.max(14, Math.round((x * k) / 14) * 14));
    const [, x] = canvas(w, h);
    x.imageSmoothingQuality = "high";
    x.drawImage(im, 0, 0, w, h);
    const d = await ask(x.getImageData(0, 0, w, h).data, w, h);
    const [c, y] = canvas(d.w, d.h);
    const px = y.createImageData(d.w, d.h);
    d.near.forEach((v, i) => px.data.set([v * 255, v * 255, v * 255, 255], i * 4));
    y.putImageData(px, 0, 0);
    return c.toDataURL("image/jpeg", 0.9);
  } catch (e) {
    console.warn("Depth is estimated from the kind of photo instead:", e);
    return null;
  }
}
