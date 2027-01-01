import type { Shot } from "../photos";
import { canvas, clamp, lerp, type Ctx } from "./paint";

/** The visible area in design units: the short side is always 1080. */
export type Stage = { W: number; H: number; scale: number };
export type Picture = HTMLImageElement;

const cache = new Map<string, Promise<Picture | null>>();
/** Loads and decodes a picture. Site pictures are kept; the maker's own are not. */
export function loadImage(src: string): Promise<Picture | null> {
  const kept = cache.get(src);
  if (kept) return kept;
  const im = new Image();
  im.src = src;
  const p = im.decode().then(() => im, () => null);
  if (!src.startsWith("data:")) {
    cache.set(src, p);
    void p.then((ok) => ok || cache.delete(src));
    if (cache.size > 90) cache.delete(cache.keys().next().value!);
  }
  return p;
}

/** Cheap wide blur that works in every browser: shrink, then enlarge in steps. */
export function soften(src: CanvasImageSource & { width: number; height: number }, w: number, h: number, k: number): HTMLCanvasElement {
  let [c, x] = canvas(Math.max(4, w / 2), Math.max(4, h / 2));
  x.drawImage(src, 0, 0, c.width, c.height);
  const steps: [number, number][] = [];
  for (let s = 4; s <= k; s *= 2) steps.push([w / s, h / s]);
  for (const [a, b] of [...steps, ...steps.slice(0, -1).reverse(), [w, h]]) {
    const [d, y] = canvas(Math.max(3, a), Math.max(3, b));
    y.imageSmoothingQuality = "high";
    y.drawImage(c, 0, 0, d.width, d.height);
    [c, x] = [d, y];
  }
  return c;
}

/** Colours laid into a photograph so that every shot in a card belongs together. */
export type Grade = { sky: readonly [string, string, string]; strength: number };

export type Plate = {
  shot: Shot;
  /** `k` 0→1 is the slow camera move across the scene; `t` drives water. */
  draw: (ctx: Ctx, k: number, t: number) => void;
  /** Where a point of the photograph (0..1) falls on the stage before the camera moves. */
  at: (u: number, v: number) => [number, number];
  img: HTMLCanvasElement;
  /** How bright the middle is, 0..1: lettering there needs more shade on a bright picture. */
  glare: number;
};

/** A photograph cropped to the stage, graded once, and then filmed. */
export function buildPlate(shot: Shot, im: Picture, st: Stage, grade: Grade | null, small: boolean, way = 1): Plate {
  const { W, H, scale } = st;
  const over = 1.06;
  const [c, x] = canvas(W * scale * over, H * scale * over);
  const s = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight);
  const w = im.naturalWidth * s;
  const h = im.naturalHeight * s;
  const fx = small ? shot.sx : shot.fx;
  const ox = clamp(c.width / 2 - fx * w, c.width - w, 0);
  const oy = clamp(c.height * 0.5 - shot.fy * h, c.height - h, 0);
  const lay = (x: Ctx, k: number) => {
    const [cw, ch] = [c.width * k, c.height * k];
    x.imageSmoothingQuality = "high";
    x.drawImage(im, ox * k, oy * k, w * k, h * k);
    if (!grade || grade.strength <= 0) return;
    const g = x.createLinearGradient(0, 0, 0, ch);
    grade.sky.forEach((col, i) => g.addColorStop(i / 2, col));
    x.fillStyle = g;
    x.globalAlpha = grade.strength;
    x.globalCompositeOperation = "soft-light";
    x.fillRect(0, 0, cw, ch);
    x.globalAlpha = grade.strength * 0.3;
    x.globalCompositeOperation = "color";
    x.fillRect(0, 0, cw, ch);
    x.globalAlpha = 1;
    x.globalCompositeOperation = "source-over";
  };
  lay(x, 1);
  // brightness is read from a thumbnail made the same way: reading the full picture back would stall the page
  const k = 50 / Math.max(c.width, c.height);
  const [tiny, ty] = canvas(c.width * k, c.height * k, true);
  lay(ty, k);
  const d = ty.getImageData(Math.round(tiny.width * 0.18), Math.round(tiny.height * 0.2), Math.max(1, Math.round(tiny.width * 0.64)), Math.max(1, Math.round(tiny.height * 0.6))).data;
  let glare = 0;
  for (let i = 0; i < d.length; i += 4) glare += (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255 / (d.length / 4);
  const at = (u: number, v: number): [number, number] => [((ox + u * w) / c.width) * W, ((oy + v * h) / c.height) * H];
  const [px, py] = at(fx, shot.fy);
  const line = shot.water ? clamp(at(0, shot.water)[1], 0, H) : H;
  const wet = H - line > 60;
  return {
    shot, at, img: c, glare,
    draw(ctx, k, t) {
      const z = lerp(1.015, 1.135, way > 0 ? k : 1 - k);
      const cx = lerp(W / 2, px, 0.6);
      const cy = lerp(H / 2, py, 0.6);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(z, z);
      ctx.translate(-cx, -cy);
      ctx.drawImage(c, 0, 0, W, H);
      if (wet) {
        const row = small ? 12 : 6;
        const q = c.height / H;
        for (let y = line; y < H; y += row) {
          const d = (y - line) / (H - line);
          const wave = 0.075 - d * 0.045;
          const lift = (1.2 + d * 5) * Math.sin(y * wave - t * 1.9) * Math.min(1, d * 8);
          const drift = (0.8 + d * 5.5) * Math.sin(y * wave * 0.7 + t * 1.25 + Math.sin(y * 0.013) * 3) * Math.min(1, d * 8);
          const sy = clamp((y + lift) * q, 0, c.height - row * q - 1);
          ctx.drawImage(c, 0, sy, c.width, row * q + 1, drift - 7, y, W + 14, row + 0.8);
        }
      }
      ctx.restore();
    },
  };
}
