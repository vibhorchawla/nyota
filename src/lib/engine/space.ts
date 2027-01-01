/**
 * Gives a flat photograph of a place some depth, so a camera can move through it. The kind of
 * shot says what the space is like (a hall is a box, a front is a building standing on the
 * ground under a sky) and the furthest point says where it leads. All of it runs on the
 * viewer's own device.
 */
import type { PlaceKind } from "../card";
import { canvas, clamp, lerp } from "./paint";

export type Far = [number, number];
/** How far away the back of each kind of shot is, where the nearest edge is 1. */
const DEEP: Record<PlaceKind, number> = { above: 5, front: 4.6, inside: 6, detail: 2.3 };
const DEFAULT_FAR: Record<PlaceKind, Far> = { above: [0.5, 0.42], front: [0.5, 0.56], inside: [0.5, 0.5], detail: [0.5, 0.5] };

/** Distance from the camera to the thing seen at (u, v). Both run 0..1 from the top left. */
export function depthAt(kind: PlaceKind, [fu, fv]: Far, u: number, v: number): number {
  const deep = DEEP[kind];
  if (kind === "detail") {
    const d = ((u - fu) ** 2 + (v - fv) ** 2) / 0.09;
    return deep - 0.75 * Math.exp(-d);
  }
  const floor = clamp((v - fv) / Math.max(0.08, 1 - fv));
  if (kind !== "inside") {
    // the ground runs back to the building; its wings come a little forward of its middle
    const wall = deep * (1 - 0.3 * clamp(Math.abs(u - fu) * 2) ** 1.5);
    return Math.min(wall, 1 / Math.max(floor, 1 / deep));
  }
  const near = [floor, clamp((fv - v) / Math.max(0.08, fv)), clamp((fu - u) / Math.max(0.08, fu)), clamp((u - fu) / Math.max(0.08, 1 - fu))];
  // a soft maximum rounds the corners of the box, so lines bend instead of breaking
  const n = near.reduce((s, x) => s + x ** 7, 0) ** (1 / 7);
  return 1 / clamp(n, 1 / deep, 1);
}

type Pixels = { data: Uint8ClampedArray; width: number; height: number };
const shade = (d: Uint8ClampedArray, i: number) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;

/** Where the long lines of a room meet: every slanted edge votes for the points it passes through. */
export function vanishing({ data, width: w, height: h }: Pixels, or: Far): Far {
  const edges: [number, number, number, number, number][] = [];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = (y * w + x) * 4;
    const gx = shade(data, i + 4) - shade(data, i - 4);
    const gy = shade(data, i + w * 4) - shade(data, i - w * 4);
    const m = Math.hypot(gx, gy);
    // level and upright edges say nothing about where the room leads
    if (m > 26 && Math.abs(gx) > m * 0.26 && Math.abs(gy) > m * 0.26) edges.push([x, y, gx / m, gy / m, Math.min(m, 90)]);
  }
  if (edges.length < 60) return or;
  const step = Math.max(1, Math.floor(edges.length / 1800));
  let best = 0;
  let at = or;
  for (let v = 0.24; v <= 0.78; v += 0.03) for (let u = 0.2; u <= 0.8; u += 0.03) {
    let score = 0;
    for (let k = 0; k < edges.length; k += step) {
      const [x, y, nx, ny, m] = edges[k];
      const dx = u * w - x;
      const dy = v * h - y;
      const r = Math.hypot(dx, dy);
      if (r < w * 0.06) continue;
      const off = Math.abs(dx * nx + dy * ny) / r;
      if (off < 0.06) score += m * (1 - off / 0.06);
    }
    // most people stand in the middle of a room to photograph it, so elsewhere needs good evidence
    score *= Math.exp(-(((u - or[0]) / 0.2) ** 2 + ((v - or[1]) / 0.2) ** 2));
    if (score > best) [best, at] = [score, [u, v]];
  }
  return best > 0 ? [Math.round(at[0] * 100) / 100, Math.round(at[1] * 100) / 100] : or;
}

/** 1 where the picture is open sky, found by spreading down from the top edge. Null when there is none to speak of. */
export function skyOf({ data, width: w, height: h }: Pixels): Uint8Array | null {
  const sky = new Uint8Array(w * h);
  const queue: number[] = [];
  const seed = new Float32Array(w * h * 3);
  const plausible = (i: number) => {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const l = shade(data, i);
    return l > 205 ? true : l < 48 ? b >= r - 6 && b >= g - 8 : b > r + 6 || (l > 120 && Math.max(r, g, b) - Math.min(r, g, b) < 46) || (r > 150 && r > b && l > 110);
  };
  for (let x = 0; x < w; x++) if (plausible(x * 4)) {
    sky[x] = 1;
    queue.push(x);
    for (let c = 0; c < 3; c++) seed[x * 3 + c] = data[x * 4 + c];
  }
  while (queue.length) {
    const p = queue.pop()!;
    const x = p % w;
    for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p + w, p - w]) {
      if (q < 0 || q >= w * h || sky[q]) continue;
      let near = 0;
      let far = 0;
      for (let c = 0; c < 3; c++) {
        near += Math.abs(data[q * 4 + c] - data[p * 4 + c]);
        far += Math.abs(data[q * 4 + c] - seed[p * 3 + c]);
      }
      if (near > 30 || far > 210 || !plausible(q * 4)) continue;
      sky[q] = 1;
      // the colour being followed drifts slowly, as a real sky does towards the horizon
      for (let c = 0; c < 3; c++) seed[q * 3 + c] = lerp(seed[p * 3 + c], data[q * 4 + c], 0.06);
      queue.push(q);
    }
  }
  const mean = [0, 0, 0];
  let n = 0;
  sky.forEach((on, i) => {
    if (!on) return;
    n++;
    for (let c = 0; c < 3; c++) mean[c] += data[i * 4 + c];
  });
  // pale cream is plaster or marble: daylight is bluer than that and a sunset far stronger
  const warm = (mean[0] - mean[2]) / n;
  if (!n || (warm > 5 && warm < 48 && (mean[0] + mean[1] + mean[2]) / n > 400)) return null;
  const share = n / sky.length;
  return share > 0.05 && share < 0.9 ? sky : null;
}

/** One sheet of a space: a picture (see-through where it has been cut) and how far each part of it is. */
export type Sheet = { pic: HTMLCanvasElement; z: (u: number, v: number) => number; /** how far it carries on above the photo */ up: number };
export type Space = {
  kind: PlaceKind;
  far: Far;
  /** Width over height. */
  ratio: number;
  /** Furthest first: the sky, what near things hide, then the photo itself. */
  sheets: Sheet[];
  sky: boolean;
  /** How far away the place the camera heads for is. */
  reach: number;
  /** How far away the nearest thing in its way is. */
  clear: number;
  /** 1 for a plain space, less for one full of edges, which a big move would pull apart. */
  calm: number;
  /** A plain colour close to the top of the picture. */
  air: string;
  /** How bright it is over all, 0..1. */
  light: number;
  /** How far away the picture is at a point of it. */
  wall: (u: number, v: number) => number;
  /** Where water starts, down the picture, so it can move. */
  water?: number;
};

/** How near each part of a photo is, 0..1, as read by the depth model. */
export type Near = { d: Float32Array; w: number; h: number };
const BEYOND = 8;
const away = (near: number) => 1 / (near * (1 - 1 / BEYOND) + 1 / BEYOND);
const SKY = 0.014;

/** The largest (or smallest) value within `r` of each point, in the same time whatever `r` is. */
export function spread({ d, w, h }: Near, r: number, most: boolean): Float32Array {
  // whole blocks are read forwards and backwards once; any window is then two of those readings
  const sign = most ? 1 : -1;
  const size = 2 * r + 1;
  const run = (src: Float32Array, step: number, span: number, lines: number, next: number) => {
    const out = new Float32Array(src.length);
    const n = span + 2 * r;
    const [line, on, back] = [new Float32Array(n).fill(-Infinity), new Float32Array(n), new Float32Array(n)];
    for (let l = 0; l < lines; l++) {
      for (let i = 0, p = l * next; i < span; i++, p += step) line[r + i] = src[p] * sign;
      for (let i = 0; i < n; i++) on[i] = i % size && on[i - 1] > line[i] ? on[i - 1] : line[i];
      for (let i = n - 1; i >= 0; i--) back[i] = i < n - 1 && (i + 1) % size && back[i + 1] > line[i] ? back[i + 1] : line[i];
      for (let i = 0, p = l * next; i < span; i++, p += step) out[p] = (back[i] > on[i + 2 * r] ? back[i] : on[i + 2 * r]) * sign;
    }
    return out;
  };
  return run(run(d, 1, w, h, w), w, h, w, 1);
}
const sampler = (d: Float32Array, w: number, h: number) => (u: number, v: number) => {
  const x = clamp(u * w - 0.5, 0, w - 1);
  const y = clamp(v * h - 0.5, 0, h - 1);
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [a, b] = [Math.min(w - 1, i + 1), Math.min(h - 1, j + 1)];
  return lerp(lerp(d[j * w + i], d[j * w + a], x - i), lerp(d[b * w + i], d[b * w + a], x - i), y - j);
};

/** The furthest place near the middle, which is where a person would walk to. */
export function deepest({ d, w, h }: Near, kind: PlaceKind): Far {
  const [cu, cv] = DEFAULT_FAR[kind];
  const open = kind === "above" || kind === "front";
  let best = -1;
  let at: Far = [cu, cv];
  for (let v = 0.2; v <= 0.8; v += 0.04) for (let u = 0.16; u <= 0.85; u += 0.04) {
    let sum = 0;
    let n = 0;
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) {
      const near = d[clamp(Math.round((v + y * 0.012) * h), 0, h - 1) * w + clamp(Math.round((u + x * 0.012) * w), 0, w - 1)];
      sum += open && near < SKY ? 0 : 1 - near;
      n++;
    }
    const score = (sum / n) * Math.exp(-(((u - cu) / 0.3) ** 2 + ((v - cv) / 0.3) ** 2));
    if (score > best) [best, at] = [score, [Math.round(u * 100) / 100, Math.round(v * 100) / 100]];
  }
  return at;
}
export function nearOf(im: HTMLImageElement): Near {
  const [c, x] = canvas(im.naturalWidth, im.naturalHeight, true);
  x.drawImage(im, 0, 0);
  const px = x.getImageData(0, 0, c.width, c.height).data;
  return { d: Float32Array.from({ length: c.width * c.height }, (_, i) => px[i * 4] / 255), w: c.width, h: c.height };
}
/** Sky in a depth picture: as far as can be, and joined to the top edge. */
function openSky({ d, w, h }: Near): Uint8Array | null {
  const on = new Uint8Array(w * h);
  const queue: number[] = [];
  const add = (p: number) => { if (!on[p] && d[p] < SKY) { on[p] = 1; queue.push(p); } };
  for (let x = 0; x < w; x++) add(x);
  while (queue.length) {
    const p = queue.pop()!;
    if (p % w) add(p - 1);
    if (p % w < w - 1) add(p + 1);
    if (p >= w) add(p - w);
    if (p < w * (h - 1)) add(p + w);
  }
  const share = on.reduce((a, b) => a + b, 0) / on.length;
  return share > 0.05 && share < 0.92 ? on : null;
}

const sized = (im: HTMLImageElement, max: number, read = false) => {
  const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
  const [c, x] = canvas(im.naturalWidth * k, im.naturalHeight * k, read);
  x.imageSmoothingQuality = "high";
  x.drawImage(im, 0, 0, c.width, c.height);
  return [c, x] as const;
};

/** The furthest point of a picture, when nobody has said. */
export function farOf(kind: PlaceKind, im: HTMLImageElement, near?: Near | null): Far {
  if (near) return deepest(near, kind);
  if (kind === "above" || kind === "detail") return DEFAULT_FAR[kind];
  const [c, x] = sized(im, 220, true);
  const at = vanishing(x.getImageData(0, 0, c.width, c.height), DEFAULT_FAR[kind]);
  return kind === "front" ? [at[0], clamp(at[1], 0.42, 0.58)] : at;
}

/** A mask the size of a small grid, as a canvas whose opacity is `a`. */
function veil(w: number, h: number, a: (i: number) => number) {
  const [c, x] = canvas(w, h, true);
  const md = x.createImageData(w, h);
  for (let i = 0; i < w * h; i++) md.data[i * 4 + 3] = a(i) * 255;
  x.putImageData(md, 0, 0);
  return c;
}
const keep = (pic: HTMLCanvasElement, mask: HTMLCanvasElement, op: GlobalCompositeOperation) => {
  const x = pic.getContext("2d")!;
  x.globalCompositeOperation = op;
  x.imageSmoothingQuality = "high";
  x.drawImage(mask, 0, 0, pic.width, pic.height);
  x.globalCompositeOperation = "source-over";
};
const copy = (pic: HTMLCanvasElement, small = false) => {
  const [c, x] = canvas(pic.width, pic.height, small);
  x.drawImage(pic, 0, 0);
  return c;
};

/**
 * The sky carried on behind everything that stands in front of it, coarse to fine. `mask` is solid where the sky is.
 * `from` is the same picture off the graphics card, as reading a large one back from there takes long enough to notice.
 */
function skyBehind(pic: HTMLCanvasElement, mask: HTMLCanvasElement, air: string, from: CanvasImageSource = pic) {
  const [fill, gx] = canvas(mask.width, mask.height, true);
  gx.drawImage(from, 0, 0, fill.width, fill.height);
  keep(fill, mask, "destination-in");
  const little = pic.width <= mask.width;
  const [back, bx] = canvas(pic.width, pic.height, little);
  bx.imageSmoothingQuality = "high";
  bx.fillStyle = air;
  bx.fillRect(0, 0, back.width, back.height);
  bx.globalAlpha = 0.8;
  for (const k of [2, 4, 8, 16, 32, 64]) {
    const [s, sx] = canvas(k, Math.max(2, Math.round((k * pic.height) / pic.width)), true);
    sx.imageSmoothingQuality = "high";
    sx.drawImage(fill, 0, 0, s.width, s.height);
    const d = sx.getImageData(0, 0, s.width, s.height);
    for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 40 ? 255 : 0;
    sx.putImageData(d, 0, 0);
    bx.drawImage(s, 0, 0, back.width, back.height);
  }
  bx.globalAlpha = 1;
  const own = copy(pic, little);
  keep(own, mask, "destination-in");
  bx.drawImage(own, 0, 0);
  return back;
}

const fadeTop = (pic: HTMLCanvasElement) => {
  const x = pic.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 0, pic.height * 0.1);
  g.addColorStop(0, "#000");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.globalCompositeOperation = "destination-out";
  x.fillStyle = g;
  x.fillRect(0, 0, pic.width, pic.height * 0.1);
  x.globalCompositeOperation = "source-over";
};

/** Half as fine, for work that needs no more. Keeps the nearest of each four so thin things survive. */
function coarser({ d, w, h }: Near): Near {
  const [W, H] = [w >> 1, h >> 1];
  return { d: Float32Array.from({ length: W * H }, (_, i) => { const p = (i % W) * 2 + Math.floor(i / W) * 2 * w; return Math.max(d[p], d[p + 1], d[p + w], d[p + w + 1]); }), w: W, h: H };
}
/**
 * How surely something ends at each point with something further off behind it, 0..1. Ground running
 * towards the camera also changes fast, but evenly: only a sudden step is an edge.
 */
export function edges(n: Near, r: number): Float32Array {
  const [hi, lo] = [spread(n, r, true), spread(n, r, false)];
  const [up, down] = [spread(n, 1, true), spread(n, 1, false)];
  const step = spread({ ...n, d: up.map((x, i) => x - down[i]) }, r - 1, true);
  const even = 1.35 / r;
  return hi.map((x, i) => { const all = x - lo[i]; return clamp((all - 0.05) / 0.06) * clamp((step[i] / Math.max(all, 1e-4) - even) / 0.2); });
}
const breath = () => new Promise((ok) => setTimeout(ok));

export async function buildSpace(kind: PlaceKind, im: HTMLImageElement, far: Far | undefined, max: number, fine?: Near | null): Promise<Space> {
  const [front] = sized(im, max);
  const ratio = front.width / front.height;
  const [tiny, tx] = sized(im, 256, true);
  const px = tx.getImageData(0, 0, tiny.width, tiny.height);
  const a = [0, 0, 0];
  const top = tiny.width * 6;
  for (let i = 0; i < top; i++) for (let c = 0; c < 3; c++) a[c] += px.data[i * 4 + c] / top;
  const air = `rgb(${a.map(Math.round).join(" ")})`;
  const at = far ?? farOf(kind, im, fine);
  let light = 0;
  for (let i = 0; i < px.data.length; i += 4) light += shade(px.data, i) / 255 / (px.data.length / 4);
  const outside = kind === "above" || kind === "front";
  if (!fine) {
    const sky = outside ? skyOf(px) : null;
    const sheets: Sheet[] = [];
    if (sky) {
      // the sky, cut a little small so the building keeps its edge
      const { width: w, height: h } = tiny;
      const inner = spread({ d: Float32Array.from(sky), w, h }, 1, false);
      const mask = veil(w, h, (i) => inner[i]);
      sheets.push({ pic: skyBehind(front, mask, air, im), z: () => SKY_AWAY, up: 1.7 });
      keep(front, mask, "destination-out");
    }
    sheets.push({ pic: front, z: (u, v) => depthAt(kind, at, u, v), up: sky ? 0 : SKIRT });
    return { kind, far: at, ratio, sheets, sky: !!sky, reach: depthAt(kind, at, ...at), clear: 3, calm: 1, air, light, wall: (u, v) => depthAt(kind, at, u, v) };
  }

  await breath();
  const near = fine.w > 500 || fine.h > 500 ? coarser(fine) : fine;
  const { w, h } = near;
  const sky = outside ? openSky(near) : null;
  // near things keep a thin rim of what is behind them, so every cut falls on the far side of an edge
  const d = spread(near, 3, true);
  const hi = spread({ d, w, h }, 3, true);
  const lo = spread({ d, w, h }, 3, false);
  const torn = edges({ d, w, h }, 3);
  const rim = Math.max(3, Math.ceil((Math.max(fine.w, fine.h) * (1 + SKIRT * 2)) / COLS) + 1);
  // the cuts themselves follow the finest depth there is
  await breath();
  const sharp = spread(fine, rim, true);
  await breath();
  const cuts = edges({ ...fine, d: sharp }, rim);
  await breath();
  const sheets: Sheet[] = [];
  let gone: HTMLCanvasElement | null = null;
  if (sky) {
    const inner = spread({ d: Float32Array.from(sky), w, h }, 2, false);
    gone = veil(w, h, (i) => inner[i]);
    sheets.push({ pic: skyBehind(front, gone, air, im), z: () => BEYOND * 1.06, up: 1.7 });
  }

  await breath();
  // what near things hide: from every torn edge, carry the far side in underneath, a ring at a time.
  // It is a mirror of what lies next to it, so a patterned wall goes on being one
  const [small, sx] = canvas(w, h, true);
  sx.drawImage(im, 0, 0, w, h);
  const paint = sx.getImageData(0, 0, w, h);
  const p = paint.data;
  const own = p.slice();
  const root = Int32Array.from(d, (_, i) => i);
  const behind = Float32Array.from(d);
  const filled = new Uint8Array(w * h);
  const edgeOf = Uint8Array.from(d, (_, i) => (hi[i] - lo[i] > 0.07 && torn[i] > 0.3 ? 1 : 0));
  let edge: number[] = [];
  for (let i = 0; i < d.length; i++) if (edgeOf[i] && d[i] - lo[i] < (hi[i] - lo[i]) * 0.35) edge.push(i);
  for (let ring = 0; ring < w * 0.13 && edge.length; ring++) {
    const next = new Map<number, number[]>();
    for (const i of edge) {
      const x = i % w;
      for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j < 0 || j >= d.length || filled[j] || d[j] < behind[i] + 0.05) continue;
        const from = next.get(j);
        if (from) from.push(i);
        else next.set(j, [i]);
      }
    }
    edge = [];
    for (const [j, from] of next) {
      const lowest = Math.min(...from.map((i) => behind[i]));
      const same = from.filter((i) => behind[i] < lowest + 0.05);
      behind[j] = lowest;
      const s = (root[j] = root[same[0]]);
      const [mx, my] = [2 * (s % w) - (j % w), 2 * Math.floor(s / w) - Math.floor(j / w)];
      const m = my * w + mx;
      const real = mx >= 0 && my >= 0 && mx < w && my < h && !filled[m] && Math.abs(d[m] - lowest) < 0.06;
      for (let c = 0; c < 3; c++) p[j * 4 + c] = real ? own[m * 4 + c] : same.reduce((n, i) => n + p[i * 4 + c], 0) / same.length;
      filled[j] = 1;
      edge.push(j);
    }
  }
  sx.putImageData(paint, 0, 0);
  await breath();
  const [soft, hx] = canvas(w, h, true);
  hx.imageSmoothingQuality = "high";
  hx.filter = "blur(0.8px)";
  hx.drawImage(small, 0, 0);
  hx.filter = "none";
  const known = veil(w, h, (i) => (filled[i] || (edgeOf[i] && d[i] > lo[i] + 0.04) ? 0 : 1));
  const smoothly = skyBehind(small, known, air);
  hx.globalAlpha = 0.3;
  hx.drawImage(smoothly, 0, 0, w, h);
  hx.globalAlpha = 1;
  await breath();
  const cut = Float32Array.from(filled);
  const wide = spread({ d: cut, w, h }, 1, true);
  keep(soft, veil(w, h, (i) => wide[i]), "destination-in");
  const hidden = copy(front);
  hidden.getContext("2d")!.drawImage(soft, 0, 0, hidden.width, hidden.height);
  if (sky) keep(hidden, veil(w, h, (i) => (behind[i] < 0.045 ? 1 : 0)), "destination-out");
  const rear = sampler(behind, w, h);
  sheets.push({ pic: hidden, z: (u, v) => away(rear(u, v)) * 1.01, up: sky ? 0 : SKIRT });

  if (gone) keep(front, gone, "destination-out");
  keep(front, veil(fine.w, fine.h, (i) => cuts[i]), "destination-out");
  // anything that ran off the top of the photo fades into the sky above it
  if (sky) for (const pic of [hidden, front]) fadeTop(pic);
  const face = sampler(sharp, fine.w, fine.h);
  sheets.push({ pic: front, z: (u, v) => away(face(u, v)), up: sky ? 0 : SKIRT });
  const around = [[0, 0], [0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]].map(([x, y]) => away(face(clamp(at[0] + x), clamp(at[1] + y)))).sort((m, n) => m - n);
  // the nearest thing in the camera's way decides how far it may go
  const way: number[] = [];
  for (let y = -0.26; y <= 0.26; y += 0.02) for (let x = -0.26; x <= 0.26; x += 0.02) way.push(away(face(clamp(at[0] + x / Math.max(1, ratio)), clamp(at[1] + y))));
  way.sort((m, n) => m - n);
  return { kind, far: at, ratio, sheets, sky: !!sky, reach: around[2], clear: way[Math.floor(way.length * 0.04)], calm: clamp(1.25 - (d.reduce((n, _, i) => n + (torn[i] > 0.5 ? 1 : 0), 0) / d.length) * 4.5, 0.3, 1), air, light, wall: (u, v) => away(face(clamp(u), clamp(v))) };
}

/* ---------- drawing it ---------- */

/** Where the camera is and what it frames. Positions are in the picture's own units. */
export type View = { x: number; y: number; z: number; /** centre of the frame */ ox: number; oy: number; /** how much of the picture's height is in frame */ s: number; /** banking, like a drone's */ roll?: number };
/** Something small adrift in the space, seen in front of or behind what is in the picture. */
export type Mote = { x: number; y: number; z: number; size: number; spin: [number, number, number]; pic: HTMLCanvasElement };
export type Lens = {
  t?: number;
  /** distance from the camera that is sharp, and how quickly the rest goes soft */ focus?: number; blur?: number;
  /** 0..1: the picture opens up, from where the camera is heading outwards and from far to near, onto what comes next */ melt?: number;
  motes?: Mote[]; /** how bright the place is, for them */ glow?: number;
};

const PLACE = `
uniform vec3 cam; uniform vec4 lens; uniform vec2 bank;
vec4 seen(vec3 at) {
  float w = at.z - cam.z; vec2 q = at.xy - cam.xy - lens.xy * w; float a = lens.z / lens.w;
  q = vec2(q.x * bank.x - q.y * bank.y, q.x * bank.y + q.y * bank.x);
  return vec4(q / lens.zw, w - .08, w);
}`;
const VERT = `#version 300 es
in vec3 p; uniform float ratio; out vec2 uv; out float near; out float deep;${PLACE}
void main() { uv = p.xy; deep = p.z; gl_Position = seen(vec3(vec2((p.x - .5) * ratio, .5 - p.y) * p.z, p.z)); near = gl_Position.w; }`;
const FRAG = `#version 300 es
precision highp float; in vec2 uv; in float near; in float deep; uniform sampler2D pic; uniform vec3 soft; uniform vec4 melt; uniform vec2 size; uniform float water, t, ratio; out vec4 col;
vec2 fold(vec2 a) { return 1. - abs(1. - mod(abs(a), 2.)); }
void main() {
  vec2 a = uv;
  if (water > 0. && uv.y > water) {
    // ripples lie flat on the water, so they run smaller and slower into the distance
    vec2 g = vec2((uv.x - .5) * ratio * deep, deep); float k = smoothstep(0., .1, uv.y - water);
    float r = sin(g.y * 21. + g.x * 5. - t * 1.5) + sin(g.y * 33. - g.x * 9. + t * 1.9) * .7 + sin(g.x * 27. + g.y * 13. + t * 1.2) * .5;
    a += vec2(r * .0012, r * .0028) * k;
  }
  // what is not in focus goes soft, as through a real lens
  float b = clamp(abs(1. / max(near, .05) - 1. / soft.x) * soft.y - .012, 0., 1.);
  float away = smoothstep(.1, .42, near);
  if (b > .02) {
    float r = min(b * .03, .016); float lod = max(0., log2(r * soft.z * .55)); vec4 sum = vec4(0.);
    for (int i = 0; i < 14; i++) { float q = sqrt((float(i) + .5) / 14.) * r, h = float(i) * 2.39996; sum += textureLod(pic, fold(a + q * vec2(cos(h) / ratio, sin(h))), lod); }
    col = sum / 14.;
  } else col = texture(pic, fold(a));
  // things about to pass the lens melt away rather than snap
  col *= away;
  if (melt.x > 0.) {
    vec2 e = (gl_FragCoord.xy / size - melt.yz) * vec2(size.x / size.y, 1.); float wide = max(1., size.x / size.y);
    float cut = mix(melt.w, .75, pow(melt.x, .75)), R = mix(.12, 2.6 * wide, melt.x * melt.x);
    col *= 1. - smoothstep(cut * .86, cut, deep) * (1. - smoothstep(R * .55, R, length(e)));
  }
  if (col.a < .02) discard;
}`;
const MOTE_VERT = `#version 300 es
in vec3 p; uniform vec3 where; uniform vec4 spin; out vec2 uv; out float near; out vec3 n;${PLACE}
mat3 about(vec3 a) { vec3 c = cos(a), s = sin(a); return mat3(c.y, 0., -s.y, 0., 1., 0., s.y, 0., c.y) * mat3(1., 0., 0., 0., c.x, s.x, 0., -s.x, c.x) * mat3(c.z, s.z, 0., -s.z, c.z, 0., 0., 0., 1.); }
void main() {
  vec2 q = p.xy - .5; mat3 m = about(spin.xyz); vec3 a = vec3(q.x, -q.y, (q.x * q.x * 1.5 + q.y * q.y) * .7);
  n = m * normalize(vec3(-2.1 * q.x, 1.4 * q.y, 1.)); uv = p.xy; gl_Position = seen(where + m * a * spin.w); near = gl_Position.w;
}`;
const MOTE_FRAG = `#version 300 es
precision highp float; in vec2 uv; in float near; in vec3 n; uniform sampler2D pic; uniform vec3 soft; uniform float glow; out vec4 col;
void main() {
  float b = clamp(abs(1. / max(near, .05) - 1. / soft.x) * soft.y, 0., 1.);
  col = textureLod(pic, uv, b * 5.); vec3 m = normalize(n); float l = abs(dot(m, normalize(vec3(-.45, .75, -.5))));
  col.rgb *= glow * (.38 + .8 * l); col *= smoothstep(.12, .5, near) * (1. - b * .35); if (col.a < .01) discard;
}`;
const FULL = `#version 300 es
out vec2 u; void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); u = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
/** Real cloud: light gathered step by step along each line of sight through billowing vapour. */
const CLOUD = `#version 300 es
precision highp float; precision highp sampler3D; in vec2 u; uniform sampler3D noise; uniform vec4 fly; uniform vec3 tone, shade; uniform vec2 size; out vec4 col;
float fog(vec3 p, bool fine) {
  vec2 a = texture(noise, p * .11).rg; float base = a.r * .62 + a.g * .38 - mix(.66, .3, fly.w);
  if (base < -.02) return 0.;
  float puff = texture(noise, p * .37 + .31).g; float f = base - (1. - puff) * .17;
  if (fine) f -= (1. - texture(noise, p * 1.13 + .13).g) * .07;
  return clamp(f * 7., 0., 1.);
}
void main() {
  vec3 from = fly.xyz, dir = normalize(vec3((u - .5) * vec2(size.x / size.y, 1.) * 1.05, 1.));
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  float left = 1.; vec3 sum = vec3(0.); const float N = 44.; vec3 sun = normalize(vec3(-.35, .8, .45));
  // vapour between us and the sun glows
  float halo = .5 + .5 * pow(max(dot(dir, sun), 0.), 3.);
  for (float i = 0.; i < N; i++) {
    float s = (i + grain) / N, d = .1 + s * s * 9., step_ = (2. * s * 9.) / N + .02; vec3 p = from + dir * d; float f = fog(p, true) * smoothstep(0., .9, d) * (1. - smoothstep(6.5, 9., d));
    if (f > .003) {
      // how much cloud lies between here and the sun
      float over = fog(p + sun * .22, false) * .5 + fog(p + sun * .6, false) * .7 + fog(p + sun * 1.3, false) * .8;
      float lit = .16 + .34 * exp(-over * .45) + .5 * exp(-over * 2.1) * (1. - exp(-f * 7. - .6)); float hide = exp(-f * step_ * 5.5);
      sum += mix(shade, tone * (1. + .18 * halo), lit) * left * (1. - hide); left *= hide; if (left < .015) break;
    }
  }
  float a = 1. - left, all = smoothstep(.74, 1., fly.w); vec3 mid = from + dir * 1.6;
  // in the thick of it: nothing but light, brighter here and there
  vec3 flat_ = mix(shade, tone * 1.04, clamp(.3 + texture(noise, mid * .2).r * .75 + (u.y - .5) * .35, 0., 1.));
  col = vec4(mix(sum, flat_, all), mix(a, 1., all));
}`;
const COPY = `#version 300 es
precision mediump float; in vec2 u; uniform sampler2D pic; out vec4 col;
void main() { vec2 e = 1.1 / vec2(textureSize(pic, 0)); col = texture(pic, u) * .25; for (int i = 0; i < 8; i++) { float a = float(i) * .7854; col += texture(pic, u + e * vec2(cos(a), sin(a)) * (i % 2 == 0 ? 1. : 1.6)) * .09375; } }`;

type Prog = { p: WebGLProgram; at: (n: string) => WebGLUniformLocation | null };
type Gpu = { gl: WebGL2RenderingContext; el: HTMLCanvasElement; scene: Prog; mote: Prog; cloud: Prog; copy: Prog; made: Map<HTMLCanvasElement, { tex: WebGLTexture; buf: WebGLBuffer; n: number }>; motes: Map<HTMLCanvasElement, WebGLTexture>; grid: WebGLBuffer; leaf: WebGLBuffer; leafIx: WebGLBuffer; noise: WebGLTexture | null; small: { f: WebGLFramebuffer; t: WebGLTexture; w: number; h: number } | null };
let gpu: Gpu | null | undefined;
const COLS = 220;
const ROWS = 220;
const LEAF = 6;
/** The picture carries on past its edges, mirrored, so a sideways move never shows a gap. */
const SKIRT = 0.16;

const gridIx = (cols: number, rows: number) => {
  const ix: number[] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const a = y * (cols + 1) + x;
    ix.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1);
  }
  return new Uint16Array(ix);
};
function start(): Gpu | null {
  const el = document.createElement("canvas");
  const gl = el.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const prog = (vs: string, fs: string): Prog | null => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, "p");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p), ...(gl.getAttachedShaders(p) ?? []).map((s) => gl.getShaderInfoLog(s))); return null; }
    const names = new Map<string, WebGLUniformLocation | null>();
    return { p, at: (n) => names.get(n) ?? (names.set(n, gl.getUniformLocation(p, n)), names.get(n)!) };
  };
  const [scene, mote, cloud, copy] = [prog(VERT, FRAG), prog(MOTE_VERT, MOTE_FRAG), prog(FULL, CLOUD), prog(FULL, COPY)];
  if (!scene || !mote || !cloud || !copy) return null;
  gl.enableVertexAttribArray(0);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const [grid, leafIx, leaf] = [gl.createBuffer(), gl.createBuffer(), gl.createBuffer()];
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, leafIx);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, gridIx(LEAF, LEAF), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, grid);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, gridIx(COLS, ROWS), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, leaf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Array.from({ length: (LEAF + 1) ** 2 }, (_, i) => [(i % (LEAF + 1)) / LEAF, Math.floor(i / (LEAF + 1)) / LEAF, 0]).flat()), gl.STATIC_DRAW);
  el.addEventListener("webglcontextlost", () => { gpu = undefined; });
  return { gl, el, scene, mote, cloud, copy, grid, leaf, leafIx, made: new Map(), motes: new Map(), noise: null, small: null };
}

function texture(gl: WebGL2RenderingContext, pic: HTMLCanvasElement) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  // ground seen at a low angle stays crisp
  const any = gl.getExtension("EXT_texture_filter_anisotropic");
  if (any) gl.texParameterf(gl.TEXTURE_2D, any.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return tex;
}
function upload(g: Gpu, pic: HTMLCanvasElement, depth: (u: number, v: number) => number, up: number) {
  const { gl, made } = g;
  const had = made.get(pic);
  if (had) return had;
  if (made.size > 27) {
    const [k, old] = made.entries().next().value!;
    gl.deleteTexture(old.tex);
    gl.deleteBuffer(old.buf);
    made.delete(k);
  }
  const tex = texture(gl, pic);
  const pts = new Float32Array((COLS + 1) * (ROWS + 1) * 3);
  let i = 0;
  for (let y = 0; y <= ROWS; y++) for (let x = 0; x <= COLS; x++) {
    const u = lerp(-SKIRT, 1 + SKIRT, x / COLS);
    const v = lerp(-up, 1 + SKIRT, y / ROWS);
    pts[i++] = u;
    pts[i++] = v;
    pts[i++] = depth(clamp(u), clamp(v));
  }
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
  const out = { tex, buf, n: COLS * ROWS * 6 };
  made.set(pic, out);
  return out;
}

const SKY_AWAY = 14;
function ready(w: number, h: number): Gpu | null {
  if (gpu === undefined) gpu = start();
  if (!gpu || gpu.gl.isContextLost()) return null;
  const { el, gl } = gpu;
  if (el.width !== w || el.height !== h) [el.width, el.height] = [w, h];
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, w, h);
  return gpu;
}
/** One frame of a space, `w` by `h` pixels. Null when this device can't draw in 3D. */
export function renderSpace(sp: Space, v: View, w: number, h: number, o: Lens = {}): HTMLCanvasElement | null {
  [w, h] = [Math.max(2, Math.round(w)), Math.max(2, Math.round(h))];
  const on = ready(w, h);
  if (!on) return null;
  const { gl, el, scene, mote } = on;
  const [r, g, b] = sp.air.match(/\d+/g)!.map((x) => +x / 255);
  const melt = o.melt ?? 0;
  if (melt > 0) gl.clearColor(0, 0, 0, 0);
  else gl.clearColor(r, g, b, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.activeTexture(gl.TEXTURE0);
  const roll = v.roll ?? 0;
  const half = [(v.s * w) / h / 2, v.s / 2];
  const focus = o.focus ?? 4;
  const aim = (p: Prog) => {
    gl.useProgram(p.p);
    gl.uniform3f(p.at("cam"), v.x, v.y, v.z);
    gl.uniform4f(p.at("lens"), v.ox, v.oy, half[0], half[1]);
    gl.uniform2f(p.at("bank"), Math.cos(roll), Math.sin(roll));
  };
  aim(scene);
  gl.uniform1f(scene.at("ratio"), sp.ratio);
  gl.uniform2f(scene.at("size"), w, h);
  gl.uniform1f(scene.at("t"), (o.t ?? 0) % 1000);
  gl.uniform1f(scene.at("water"), sp.water ?? 0);
  // where on the screen the camera is heading
  const to = [((sp.far[0] - 0.5) * sp.ratio * sp.reach - v.x) / (sp.reach - v.z) - v.ox, ((0.5 - sp.far[1]) * sp.reach - v.y) / (sp.reach - v.z) - v.oy];
  gl.uniform4f(scene.at("melt"), melt, 0.5 + to[0] / half[0] / 2, 0.5 + to[1] / half[1] / 2, sp.reach * 1.02);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, on.grid);
  for (const { pic, z, up } of sp.sheets) {
    const m = upload(on, pic, z, up);
    gl.uniform3f(scene.at("soft"), focus, o.blur ?? 0, pic.height);
    gl.bindTexture(gl.TEXTURE_2D, m.tex);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
  }
  if (o.motes?.length) {
    aim(mote);
    gl.uniform3f(mote.at("soft"), focus, (o.blur ?? 0) * 1.6, 0);
    gl.uniform1f(mote.at("glow"), o.glow ?? 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, on.leafIx);
    gl.bindBuffer(gl.ARRAY_BUFFER, on.leaf);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.depthMask(false);
    for (const q of o.motes) {
      let tex = on.motes.get(q.pic);
      if (!tex) {
        if (on.motes.size > 11) { const [k, old] = on.motes.entries().next().value!; gl.deleteTexture(old); on.motes.delete(k); }
        on.motes.set(q.pic, (tex = texture(gl, q.pic)));
      }
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform3f(mote.at("where"), q.x, q.y, q.z);
      gl.uniform4f(mote.at("spin"), ...q.spin, q.size);
      gl.drawElements(gl.TRIANGLES, LEAF * LEAF * 6, gl.UNSIGNED_SHORT, 0);
    }
    gl.depthMask(true);
  }
  return el;
}

/** Noise that repeats in three directions: soft drifts in red, round billows in green. */
const MIST = 48;
let mist: Promise<Uint8Array> | null = null;
let misted: Uint8Array | null = null;
/** Call before the first cloud is drawn; it takes a moment, a piece at a time. */
export const readyCloud = () => (mist ??= vapour().then((m) => (misted = m)));
async function vapour() {
  const n = MIST;
  let seed = 7;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const soft = new Float32Array(n * n * n);
  const puff = new Float32Array(n * n * n);
  for (const [cells, much] of [[4, 0.55], [8, 0.3], [16, 0.15]]) {
    await breath();
    const knots = Float32Array.from({ length: cells ** 3 }, r);
    const at = (x: number, y: number, z: number) => knots[(x % cells) + (y % cells) * cells + (z % cells) * cells * cells];
    const s = (t: number) => t * t * (3 - 2 * t);
    for (let z = 0, i = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, i++) {
      const [a, b, c] = [(x / n) * cells, (y / n) * cells, (z / n) * cells];
      const [i0, j0, k0] = [a | 0, b | 0, c | 0];
      const [u, v, w] = [s(a - i0), s(b - j0), s(c - k0)];
      const edge = (j: number, k: number) => lerp(at(i0, j, k), at(i0 + 1, j, k), u);
      soft[i] += much * lerp(lerp(edge(j0, k0), edge(j0 + 1, k0), v), lerp(edge(j0, k0 + 1), edge(j0 + 1, k0 + 1), v), w);
    }
  }
  for (const [cells, much] of [[4, 0.62], [8, 0.38]]) {
    await breath();
    const pts = Float32Array.from({ length: cells ** 3 * 3 }, r);
    for (let z = 0, i = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, i++) {
      const [a, b, c] = [(x / n) * cells, (y / n) * cells, (z / n) * cells];
      const [i0, j0, k0] = [a | 0, b | 0, c | 0];
      let best = 9;
      for (let k = k0 - 1; k <= k0 + 1; k++) for (let j = j0 - 1; j <= j0 + 1; j++) for (let h = i0 - 1; h <= i0 + 1; h++) {
        const q = (((h + cells) % cells) + ((j + cells) % cells) * cells + ((k + cells) % cells) * cells * cells) * 3;
        const d = (h + pts[q] - a) ** 2 + (j + pts[q + 1] - b) ** 2 + (k + pts[q + 2] - c) ** 2;
        if (d < best) best = d;
      }
      puff[i] += much * (1 - Math.min(1, Math.sqrt(best)));
    }
  }
  return Uint8Array.from({ length: soft.length * 2 }, (_, i) => clamp(i % 2 ? puff[i >> 1] : soft[i >> 1]) * 255);
}
function mistOn(gl: WebGL2RenderingContext, mist: Uint8Array) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_3D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.RG8, MIST, MIST, MIST, 0, gl.RG, gl.UNSIGNED_BYTE, mist);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return tex;
}
type Rgb = [number, number, number];
/** Cloud around the camera at `at`, `thick` 0..1 (1 hides everything), to lay over a frame. */
export function renderCloud(w: number, h: number, at: Rgb, thick: number, tone: Rgb, shade: Rgb): HTMLCanvasElement | null {
  [w, h] = [Math.max(2, Math.round(w)), Math.max(2, Math.round(h))];
  const on = misted && ready(w, h);
  if (!on || !misted) return null;
  const { gl, el, cloud, copy } = on;
  on.noise ??= mistOn(gl, misted);
  // cloud is soft, so a small picture of it is enough
  const k = Math.min(0.6, 640 / Math.max(w, h));
  const [sw, sh] = [Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k))];
  if (on.small?.w !== sw || on.small.h !== sh) {
    if (on.small) { gl.deleteFramebuffer(on.small.f); gl.deleteTexture(on.small.t); }
    const [f, t] = [gl.createFramebuffer(), gl.createTexture()];
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, sw, sh);
    for (const c of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, c, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    on.small = { f, t, w: sw, h: sh };
  }
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, on.small.f);
  gl.viewport(0, 0, sw, sh);
  gl.useProgram(cloud.p);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_3D, on.noise);
  gl.uniform4f(cloud.at("fly"), at[0], at[1], at[2], clamp(thick));
  gl.uniform3f(cloud.at("tone"), ...tone);
  gl.uniform3f(cloud.at("shade"), ...shade);
  gl.uniform2f(cloud.at("size"), sw, sh);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, w, h);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(copy.p);
  gl.bindTexture(gl.TEXTURE_2D, on.small.t);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND);
  return el;
}
