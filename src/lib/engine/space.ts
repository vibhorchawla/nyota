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
};

/** How near each part of a photo is, 0..1, as read by the depth model. */
export type Near = { d: Float32Array; w: number; h: number };
const BEYOND = 8;
const away = (near: number) => 1 / (near * (1 - 1 / BEYOND) + 1 / BEYOND);
const SKY = 0.014;

/** The largest (or smallest) value within `r` of each point. */
export function spread({ d, w, h }: Near, r: number, most: boolean): Float32Array {
  const pick = most ? Math.max : Math.min;
  const run = (src: Float32Array, step: number, span: number, lines: number, next: number) => {
    const out = new Float32Array(src.length);
    for (let l = 0; l < lines; l++) for (let i = 0; i < span; i++) {
      let v = src[l * next + i * step];
      for (let k = Math.max(0, i - r); k <= Math.min(span - 1, i + r); k++) v = pick(v, src[l * next + k * step]);
      out[l * next + i * step] = v;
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
  const [c, x] = canvas(w, h);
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
const copy = (pic: HTMLCanvasElement) => {
  const [c, x] = canvas(pic.width, pic.height);
  x.drawImage(pic, 0, 0);
  return c;
};

/** The sky carried on behind everything that stands in front of it, coarse to fine. `mask` is solid where the sky is. */
function skyBehind(pic: HTMLCanvasElement, mask: HTMLCanvasElement, air: string) {
  const [fill, gx] = canvas(mask.width, mask.height);
  gx.drawImage(pic, 0, 0, fill.width, fill.height);
  keep(fill, mask, "destination-in");
  const [back, bx] = canvas(pic.width, pic.height);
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
  const own = copy(pic);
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

export function buildSpace(kind: PlaceKind, im: HTMLImageElement, far: Far | undefined, max: number, near?: Near | null): Space {
  const [front] = sized(im, max);
  const ratio = front.width / front.height;
  const [tiny, tx] = sized(im, 256, true);
  const px = tx.getImageData(0, 0, tiny.width, tiny.height);
  const a = [0, 0, 0];
  const top = tiny.width * 6;
  for (let i = 0; i < top; i++) for (let c = 0; c < 3; c++) a[c] += px.data[i * 4 + c] / top;
  const air = `rgb(${a.map(Math.round).join(" ")})`;
  const at = far ?? farOf(kind, im, near);
  const outside = kind === "above" || kind === "front";
  if (!near) {
    const sky = outside ? skyOf(px) : null;
    const sheets: Sheet[] = [];
    if (sky) {
      // the sky, cut a little small so the building keeps its edge
      const { width: w, height: h } = tiny;
      const inner = spread({ d: Float32Array.from(sky), w, h }, 1, false);
      const mask = veil(w, h, (i) => inner[i]);
      sheets.push({ pic: skyBehind(front, mask, air), z: () => SKY_AWAY, up: 1.7 });
      keep(front, mask, "destination-out");
    }
    sheets.push({ pic: front, z: (u, v) => depthAt(kind, at, u, v), up: sky ? 0 : SKIRT });
    return { kind, far: at, ratio, sheets, sky: !!sky, reach: depthAt(kind, at, ...at), clear: 3, calm: 1, air };
  }

  const { w, h } = near;
  const sky = outside ? openSky(near) : null;
  // near things keep a thin rim of what is behind them, so every cut falls on the far side of an edge
  const d = spread(near, 3, true);
  const hi = spread({ d, w, h }, 3, true);
  const lo = spread({ d, w, h }, 3, false);
  const torn = (i: number) => clamp((hi[i] - lo[i] - 0.05) / 0.06);
  const sheets: Sheet[] = [];
  let gone: HTMLCanvasElement | null = null;
  if (sky) {
    const inner = spread({ d: Float32Array.from(sky), w, h }, 2, false);
    gone = veil(w, h, (i) => inner[i]);
    sheets.push({ pic: skyBehind(front, gone, air), z: () => SKY_AWAY, up: 1.7 });
  }

  // what near things hide: from every torn edge, carry the far side in underneath, a ring at a time
  const [small, sx] = canvas(w, h, true);
  sx.drawImage(front, 0, 0, w, h);
  const paint = sx.getImageData(0, 0, w, h);
  const p = paint.data;
  const behind = Float32Array.from(d);
  const filled = new Uint8Array(w * h);
  let edge: number[] = [];
  for (let i = 0; i < d.length; i++) if (hi[i] - lo[i] > 0.07 && d[i] - lo[i] < (hi[i] - lo[i]) * 0.35) edge.push(i);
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
      for (let c = 0; c < 3; c++) p[j * 4 + c] = same.reduce((n, i) => n + p[i * 4 + c], 0) / same.length;
      filled[j] = 1;
      edge.push(j);
    }
  }
  sx.putImageData(paint, 0, 0);
  const soft = copy(small);
  soft.getContext("2d")!.filter = "blur(3px)";
  soft.getContext("2d")!.drawImage(small, 0, 0);
  const cut = Float32Array.from(filled);
  const wide = spread({ d: cut, w, h }, 1, true);
  keep(soft, veil(w, h, (i) => wide[i]), "destination-in");
  const hidden = copy(front);
  hidden.getContext("2d")!.drawImage(soft, 0, 0, hidden.width, hidden.height);
  if (sky) keep(hidden, veil(w, h, (i) => (behind[i] < 0.045 ? 1 : 0)), "destination-out");
  const rear = sampler(behind, w, h);
  sheets.push({ pic: hidden, z: (u, v) => away(rear(u, v)) * 1.01, up: sky ? 0 : SKIRT });

  if (gone) keep(front, gone, "destination-out");
  keep(front, veil(w, h, torn), "destination-out");
  // anything that ran off the top of the photo fades into the sky above it
  if (sky) for (const pic of [hidden, front]) fadeTop(pic);
  const face = sampler(d, w, h);
  sheets.push({ pic: front, z: (u, v) => away(face(u, v)), up: sky ? 0 : SKIRT });
  const around = [[0, 0], [0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]].map(([x, y]) => away(face(clamp(at[0] + x), clamp(at[1] + y)))).sort((m, n) => m - n);
  // the nearest thing in the camera's way decides how far it may go
  const way: number[] = [];
  for (let y = -0.26; y <= 0.26; y += 0.02) for (let x = -0.26; x <= 0.26; x += 0.02) way.push(away(face(clamp(at[0] + x / Math.max(1, ratio)), clamp(at[1] + y))));
  way.sort((m, n) => m - n);
  return { kind, far: at, ratio, sheets, sky: !!sky, reach: around[2], clear: way[Math.floor(way.length * 0.04)], calm: clamp(1.25 - (d.reduce((n, _, i) => n + (torn(i) > 0.5 ? 1 : 0), 0) / d.length) * 4.5, 0.3, 1), air };
}

/* ---------- drawing it ---------- */

/** Where the camera is and what it frames. Positions are in the picture's own units. */
export type View = { x: number; y: number; z: number; /** centre of the frame */ ox: number; oy: number; /** how much of the picture's height is in frame */ s: number };

const VERT = `#version 300 es
in vec3 p; uniform vec3 cam; uniform vec4 lens; uniform float ratio; out vec2 uv; out float near;
void main() {
  uv = p.xy;
  float w = p.z - cam.z;
  vec2 at = vec2((p.x - .5) * ratio, .5 - p.y) * p.z - cam.xy;
  gl_Position = vec4((at - lens.xy * w) / lens.zw, w - .08, w); near = w;
}`;
const FRAG = `#version 300 es
precision mediump float; in vec2 uv; in float near; uniform sampler2D pic; out vec4 col;
void main() {
  vec2 m = 1. - abs(1. - mod(abs(uv), 2.));
  // things about to pass the lens melt away rather than snap
  col = texture(pic, m) * smoothstep(.1, .42, near);
  if (col.a < .02) discard;
}`;

type Gpu = { gl: WebGL2RenderingContext; el: HTMLCanvasElement; at: (n: string) => WebGLUniformLocation | null; made: Map<HTMLCanvasElement, { tex: WebGLTexture; buf: WebGLBuffer; n: number }>; grid: WebGLBuffer };
let gpu: Gpu | null | undefined;
const COLS = 150;
const ROWS = 180;
/** The picture carries on past its edges, mirrored, so a sideways move never shows a gap. */
const SKIRT = 0.16;

function start(): Gpu | null {
  const el = document.createElement("canvas");
  const gl = el.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.bindAttribLocation(prog, 0, "p");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.enableVertexAttribArray(0);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const ix: number[] = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const a = y * (COLS + 1) + x;
    ix.push(a, a + 1, a + COLS + 1, a + 1, a + COLS + 2, a + COLS + 1);
  }
  const grid = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, grid);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  el.addEventListener("webglcontextlost", () => { gpu = undefined; });
  const names = new Map<string, WebGLUniformLocation | null>();
  return { gl, el, grid, made: new Map(), at: (n) => names.get(n) ?? (names.set(n, gl.getUniformLocation(prog, n)), names.get(n)!) };
}

function upload(g: Gpu, pic: HTMLCanvasElement, depth: (u: number, v: number) => number, up: number) {
  const { gl, made } = g;
  const had = made.get(pic);
  if (had) return had;
  if (made.size > 17) {
    const [k, old] = made.entries().next().value!;
    gl.deleteTexture(old.tex);
    gl.deleteBuffer(old.buf);
    made.delete(k);
  }
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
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
/** One frame of a space, `w` by `h` pixels. Null when this device can't draw in 3D. */
export function renderSpace(sp: Space, v: View, w: number, h: number): HTMLCanvasElement | null {
  if (gpu === undefined) gpu = start();
  if (!gpu || gpu.gl.isContextLost()) return null;
  const { gl, el, at } = gpu;
  [w, h] = [Math.max(2, Math.round(w)), Math.max(2, Math.round(h))];
  if (el.width !== w || el.height !== h) [el.width, el.height] = [w, h];
  gl.viewport(0, 0, w, h);
  const [r, g, b] = sp.air.match(/\d+/g)!.map((x) => +x / 255);
  gl.clearColor(r, g, b, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniform3f(at("cam"), v.x, v.y, v.z);
  gl.uniform4f(at("lens"), v.ox, v.oy, (v.s * w) / h / 2, v.s / 2);
  gl.uniform1f(at("ratio"), sp.ratio);
  for (const { pic, z, up } of sp.sheets) {
    const m = upload(gpu, pic, z, up);
    gl.bindTexture(gl.TEXTURE_2D, m.tex);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
  }
  return el;
}
