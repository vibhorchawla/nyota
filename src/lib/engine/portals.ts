/**
 * The flight to the venue, built in the same studio as the opening scene: a plaster wall with an
 * arch in it opens onto the first photograph, and another arch, hung with marigolds, stands in
 * front of that one and opens onto the next. The arches, flowers and brass are solid; each
 * photograph is a shallow relief far behind them, so nothing in it tears as the camera moves.
 */
import { mix, type Card, type PlaceKind } from "../card";
import { rngFrom } from "../rng";
import { canvas, clamp, ease, lerp, span, TAU, type Ctx } from "./paint";
import { loadImage } from "./photo";
import { petal } from "./petal";
import { at, type At, type Shape } from "./solid";
import { depthAt, type Far, type Near } from "./space";
import { archLine, drum, Studio, type Gate, type Stuff, type Thing } from "./studio";

type V3 = [number, number, number];
/** From one arch to the next, and from an arch to the picture behind it. */
const STEP = 9;
const AWAY = STEP * 2.6;
/** The near parts of a picture come this much closer than its far parts. */
const RELIEF = 0.28;
const ARCH = { w: 3.75, foot: 2.5, top: 6.3 };

const LEAD = 1;
const LEG = 1.3;
const LAST = 1.55;
const wholeOf = (n: number) => LEAD + LEG * (n - 1) + LAST;
/** When the camera goes through arch `g`, as a share of the flight through `n` pictures. */
export const throughAt = (n: number, g: number) => (LEAD + LEG * g) / wholeOf(n);
/** When the words come up. */
export const wordsAfter = (n: number) => lerp(throughAt(n, n - 1), 1, 0.3);
/** Where the camera is, `k` of the way along. `eye` is the height of the middle of an arch. */
export function courseOf(n: number, k: number, tall: boolean, eye: number): { from: V3; to: V3; roll: number } {
  const t = clamp(k) * wholeOf(n);
  const start = tall ? 6.9 : 7;
  let z: number;
  let bow = 0;
  let side = 1;
  if (t < LEAD) z = start * (1 - (t / LEAD) ** 1.35);
  else if (t < LEAD + LEG * (n - 1)) {
    const g = Math.floor((t - LEAD) / LEG);
    const q = (t - LEAD) / LEG - g;
    // quick through the arches, slower where there is something to look at
    z = -STEP * (g + q + 0.085 * Math.sin(TAU * q));
    bow = Math.sin(Math.PI * q) ** 2;
    side = g % 2 ? 1 : -1;
  } else {
    const q = clamp((t - LEAD - LEG * (n - 1)) / LAST);
    z = -STEP * (n - 1) - 4.4 * (1 - (1 - q) ** 2);
  }
  const begin = 1 - ease(span(t, 0, LEAD * 0.85));
  const x = side * bow * (tall ? 0.6 : 1.25) - begin * (tall ? 0.3 : 1.1);
  const y = eye + bow * 0.75 + begin * 0.35;
  return { from: [x, y, z], to: [x * 0.2, eye + (y - eye) * 0.25, z - 6], roll: side * bow * -0.035 };
}

/* ---------- shapes ---------- */
/** A band laid along the arch between its inner and outer edge; `cross` is [share across, forward]. */
function loft(inner: [number, number][], outer: [number, number][], cross: [number, number][]): Shape {
  const n = inner.length;
  const pos = cross.flatMap(([s, z]) => inner.map(([x, y], k) => [lerp(x, outer[k][0], s), lerp(y, outer[k][1], s), z]));
  const nor = pos.map(() => [0, 0, 0]);
  const i: number[] = [];
  for (let r = 1; r < cross.length; r++) for (let k = 1; k < n; k++) {
    const b = r * n + k;
    for (const tri of [[b - n - 1, b - n, b - 1], [b - n, b, b - 1]]) {
      const [p, q, s] = tri.map((j) => pos[j]);
      const [u, w] = [q.map((c, j) => c - p[j]), s.map((c, j) => c - p[j])];
      const f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      for (const j of tri) f.forEach((c, a) => { nor[j][a] += c; });
      i.push(...tri);
    }
  }
  return { v: pos.flatMap((p, j) => { const l = Math.hypot(...nor[j]) || 1; return [...p, ...nor[j].map((c) => c / l), p[0] / 5, p[1] / 5]; }), i };
}
const INNER = archLine(ARCH.w, ARCH.foot, ARCH.top);
const OUTER = archLine(ARCH.w + 0.95, ARCH.foot, ARCH.top + 1.15, 90, 0);
const frame = () => loft(INNER, OUTER, [[0, -0.75], [0, -0.08], [0.015, -0.03], [0.06, 0], [0.5, 0], [0.94, 0], [0.985, -0.03], [1, -0.08], [1, -0.75], [0.5, -0.76], [0, -0.75]]);
const trim = () => loft(INNER, OUTER, [[0.03, -0.01], [0.035, 0.05], [0.06, 0.085], [0.1, 0.085], [0.125, 0.05], [0.13, -0.01]]);
/** Marigolds threaded along the arch; every other one, so two colours can be strung together. */
const garland = (odd: number) => (): Shape => {
  const v: number[] = [];
  const i: number[] = [];
  const r = rngFrom(`marigold${odd}`);
  const line = INNER.map(([x, y], k): [number, number] => [lerp(x, OUTER[k][0], 0.56), lerp(y, OUTER[k][1], 0.56)]);
  let gone = 0;
  let count = 0;
  for (let k = 1; k < line.length; k++) {
    const [a, b] = [line[k - 1], line[k]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; gone < l; gone += 0.29) {
      if (count++ % 2 !== odd) continue;
      const c = [lerp(a[0], b[0], gone / l), lerp(a[1], b[1], gone / l), 0.1];
      const size = 0.2 + r() * 0.035;
      const [spin, lean] = [r() * TAU, r() * 2];
      const from = v.length / 8;
      for (let y = 0; y <= 9; y++) for (let x = 0; x <= 14; x++) {
        const [p, q] = [(y / 9) * Math.PI, (x / 14) * TAU + spin];
        // ruffled: every second point sits deeper, like layered petals
        const ruff = (x + y) % 2 ? 0.8 : 1;
        const d = [Math.sin(p) * Math.cos(q), Math.cos(p), Math.sin(p) * Math.sin(q)];
        const e = [d[0], d[1] * Math.cos(lean) - d[2] * Math.sin(lean), d[1] * Math.sin(lean) + d[2] * Math.cos(lean)];
        v.push(...e.map((m, j) => c[j] + m * size * ruff), ...e, x / 14, y / 9);
        if (y && x) { const t = from + y * 15 + x; i.push(t - 16, t - 15, t - 1, t - 15, t, t - 1); }
      }
    }
    gone -= l;
  }
  return { v, i };
};
/** A picture seen from where the camera comes in: each point is pushed out along its own line of sight. */
function relief(near: (u: number, v: number) => number): Shape {
  const n = 120;
  const v: number[] = [];
  const i: number[] = [];
  for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) {
    const [u, w] = [lerp(-0.2, 1.2, x / n), lerp(-0.2, 1.2, y / n)];
    const d = 1 - RELIEF * near(clamp(u), clamp(w));
    v.push((u * 2 - 1) * d, (1 - w * 2) * d, -d, 0, 0, 1, u, w);
    if (y && x) { const t = y * (n + 1) + x; i.push(t - n - 2, t - n - 1, t - 1, t - n - 1, t, t - 1); }
  }
  return { v, i };
}
function closeness(kind: PlaceKind, far: Far, near: Near | null) {
  if (!near) { const back = depthAt(kind, far, ...far); return (u: number, v: number) => clamp((1 / depthAt(kind, far, u, v) - 1 / back) / (1 - 1 / back)); }
  const { d, w, h } = near;
  const most = d.reduce((a, b) => Math.max(a, b), 0.01);
  // softened, so a tower's edge slopes back to the sky instead of ripping away from it
  return (u: number, v: number) => {
    let s = 0;
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) s += d[Math.round(clamp(v + y * 0.011) * (h - 1)) * w + Math.round(clamp(u + x * 0.011) * (w - 1))];
    return s / 25 / most;
  };
}
/** What can be seen through an arch, for the renderer to cut by. 8 by 8 units, foot at the top. */
const opening = () => {
  const [c, x] = canvas(512, 512);
  x.fillStyle = "#000";
  x.fillRect(0, 0, 512, 512);
  x.fillStyle = x.strokeStyle = "#fff";
  x.lineWidth = 7;
  x.beginPath();
  INNER.forEach(([a, b], k) => x[k ? "lineTo" : "moveTo"](256 + a * 64, b * 64));
  x.closePath();
  x.fill();
  x.stroke();
  return c;
};

/* ---------- the one studio every flight is shot in ---------- */
type Props = { studio: Studio; el: HTMLCanvasElement; marble: HTMLImageElement | null; petals: HTMLCanvasElement[] };
let shared: Promise<Props | null> | null = null;
const studioOf = () => (shared ??= (async () => {
  const [marble, plaster] = await Promise.all([loadImage("/textures/marble.webp"), loadImage("/textures/stone.webp")]);
  const el = document.createElement("canvas");
  const studio = Studio.on(el, plaster, { frame, trim, marigold: garland(0), genda: garland(1), dais: () => drum(5.6, 0.5, 0.03), rim: () => drum(5.7, 0.1, 0.035), post: () => drum(0.5, 0.9, 0.014), cap: () => drum(0.53, 0.06, 0.02) }, opening());
  if (!studio) return null;
  el.addEventListener("webglcontextlost", () => { shared = null; });
  return { studio, el, marble, petals: [petal("#c4164f", "#8a0a35"), petal("#e56a93", "#c23868"), petal("#f0a63a", "#d9741a")] };
})());

export type Seen = { kind: PlaceKind; im: HTMLImageElement; near: Near | null; far: Far };
let made = 0;

/** Null where this device can't draw it. */
export async function buildPortals(card: Card, seen: Seen[], max: number) {
  const props = await studioOf();
  if (!props) return null;
  const { studio, el, marble, petals } = props;
  const n = seen.length;
  const p = card.palette;
  const wall = mix(mix(p.deep, p.bloom[0], 0.5), "#c0a4ae", 0.2);
  const arch = mix(wall, "#ffffff", 0.1);
  const GOLD: Stuff = { color: mix(p.foil, "#e9b658", 0.6), metal: 1, rough: 0.24 };
  const MARBLE: Stuff = { pic: marble, color: "#f3ece4", rough: 0.24, coat: 0.3 };
  const views: { pic: HTMLCanvasElement; shape: string; far: Far; ratio: number }[] = [];
  for (const s of seen) {
    const k = Math.min(1, max / Math.max(s.im.naturalWidth, s.im.naturalHeight));
    const [pic, x] = canvas(s.im.naturalWidth * k, s.im.naturalHeight * k);
    x.imageSmoothingQuality = "high";
    x.drawImage(s.im, 0, 0, pic.width, pic.height);
    const shape = `view${made++}`;
    studio.add(shape, () => relief(closeness(s.kind, s.far, s.near)));
    views.push({ pic, shape, far: s.far, ratio: pic.width / pic.height });
    await new Promise((ok) => setTimeout(ok));
  }
  const rnd = rngFrom(`petals${card.seed ?? 3}`);
  const long = STEP * n + 7;
  const falling = Array.from({ length: 16 + n * 9 }, (_, i) => ({ x: (rnd() - 0.5) * 6.5, z: 6.5 - ((i + rnd()) / (16 + n * 9)) * long, y: rnd() * 6, v: 0.25 + rnd() * 0.25, turn: rnd() * TAU, s: 0.12 + rnd() * 0.08, c: Math.floor(rnd() * 3) }));
  const lying = Array.from({ length: 34 }, () => ({ x: (rnd() - 0.5) * 7.5, z: 0.3 + rnd() * 4.6, turn: rnd() * TAU, s: 0.12 + rnd() * 0.09, c: Math.floor(rnd() * 3) }));

  function shoot(w: number, h: number, k: number, t: number) {
    if (el.width !== w || el.height !== h) [el.width, el.height] = [w, h];
    const tall = h > w;
    const g = tall ? 0.5 : 0.6;
    const zoom = tall ? 1.35 : 1;
    const eye = 1.75;
    const { from, to, roll } = courseOf(n, k, tall, eye);
    from[0] += Math.sin(t * 0.37) * 0.025;
    from[1] += Math.sin(t * 0.51) * 0.018;
    const things: Thing[] = [];
    const gates: Gate[] = seen.map((_, i) => [0, 0, -STEP * i, g]);
    // which side of the arches something is on
    const put = (world: number, shape: string, where: At, p: Stuff, more?: Partial<Thing>) => {
      if (world < n && from[2] < gates[world][2] - 0.9) return;
      things.push({ shape, m: where.m, p, world, ...more });
    };
    const own = { frame: true };

    put(0, "ground", at(0, 0, -0.45), { color: wall, rough: 0.42, grain: 0.35 }, own);
    put(0, "arch", at().size(g, g, 1), { color: arch, rough: 0.9, grain: 0.7 }, own);
    gates.forEach(([, , z], i) => {
      const here = at(0, 0, z).size(g);
      if (i) {
        put(i, "frame", here, { color: arch, rough: 0.9, grain: 0.7 }, own);
        put(i, "dais", at(0, -0.5, z - 0.2).size(g, 1, g * 0.42), { ...MARBLE, tile: [6, 0.6] }, own);
        put(i, "rim", at(0, -0.2, z - 0.2).size(g, 1, g * 0.42), { ...GOLD, rough: 0.34 }, own);
      }
      put(i, "trim", here, { ...GOLD, rough: 0.3 }, own);
      put(i, "marigold", here, { color: "#f08a12", rough: 0.85, thin: 0.35, grain: 0.5 }, own);
      put(i, "genda", here, { color: "#f7bd2c", rough: 0.85, thin: 0.35, grain: 0.5 }, own);
      // a pair of things standing either side
      const wide = (ARCH.w + 0.15) * g;
      for (const s of [-1, 1]) {
        const x = s * (i ? wide : wide + (tall ? 0.1 : 0.55));
        const zz = z + (i ? 0.52 : 0.95);
        const small = i ? 0.55 : 1;
        put(i, "post", at(x, 0, zz).size(small).y(s), { ...MARBLE, tile: [2, 1] });
        put(i, "cap", at(x, 0.9 * small, zz).size(small), { ...GOLD, rough: 0.34 });
        if ((i + (s > 0 ? 1 : 0)) % 2) put(i, "ball", at(x, (0.96 + 0.3) * small, zz).size(0.3 * small), { ...GOLD, color: "#f0b04a", rough: 0.1 });
        else put(i, "bell", at(x, 0.96 * small, zz).z(Math.sin(t * 1.3 + i) * 0.006).size(0.34 * small), { ...GOLD, rough: 0.26 });
      }
      if (!tall || i) for (let b = 0; b < 4; b++) {
        const s = b % 2 ? 1 : -1;
        const size = (b < 2 ? 0.42 : 0.35) * (i ? 0.8 : 1);
        const lean = Math.sin(t * 0.6 + b + i) * 0.04;
        const m = at(s * (wide + (b < 2 ? 0.95 : 1.55) * (tall ? 0.45 : 1)) + Math.sin(t * 0.5 + b) * 0.05, (b < 2 ? 3.1 : 2.45) + Math.sin(t * 0.8 + b * 2) * 0.06, z + (b < 2 ? 0.7 : 1.2)).z(lean);
        put(i, "balloon", m.size(size), { color: ["#f2a324", "#e8608f", "#f7e6d2", "#f2a324"][(b + i) % 4], rough: 0.2, thin: 1, coat: 0.9 });
        let rope = m.to(0, -size * 1.26, 0);
        for (let q = 0; q < 6; q++) { rope = rope.z(-lean / 6 + Math.sin(q * 1.1 + t * 0.9 + b) * 0.035); put(i, "tube", rope.to(0, -0.17, 0).size(0.005, 0.345, 0.005), { color: "#f1dfc8", rough: 0.7 }); rope = rope.to(0, -0.34, 0); }
      }
    });
    const leaf = (c: number, thin: number): Stuff => ({ pic: petals[c], rough: 0.6, thin, curl: 0.55 });
    for (const q of lying) put(0, "leaf", at(q.x * (tall ? 0.6 : 1), 0.03, q.z).y(q.turn).x(-TAU / 4).size(q.s, q.s * 1.1, q.s), leaf(q.c, 0.5));
    for (const q of falling) {
      if (q.z > from[2] - 0.7) continue;
      const y = 6 - ((((6 - q.y + (t + k * 8) * q.v) % 6) + 6) % 6) - (q.z < 0 ? 1.2 : 0);
      if (q.z > 0 && y < 0.05) continue;
      put(q.z > 0 ? 0 : Math.min(n, Math.floor(-q.z / STEP) + 1), "leaf", at(q.x * (tall ? 0.6 : 1) + Math.sin(t * 0.7 + q.turn) * 0.25, y, q.z).y(q.turn + t * 0.6).x(t * 0.9 + q.turn).z(Math.sin(t + q.turn)).size(q.s, q.s * 1.1, q.s), leaf(q.c, 0.6));
    }
    // each picture fills the frame as the camera comes through its arch, aimed at its furthest point
    const [hw, hh] = (w > h ? [w / h, 1] : [1, h / w]).map((x) => x / 2 / zoom);
    views.forEach((v, i) => {
      const th = Math.max(hh, hw / v.ratio) * 1.08;
      const tw = th * v.ratio;
      const aim = (want: number, size: number, need: number) => clamp(want * size, -(size - need), size - need);
      const [sx, sy] = [aim(v.far[0] * 2 - 1, tw, hw), aim(1 - v.far[1] * 2, th, hh)];
      things.push({ shape: v.shape, m: [AWAY * tw, 0, 0, 0, 0, AWAY * th, 0, 0, AWAY * sx, AWAY * sy, AWAY, 0, 0, eye, gates[i][2], 1], p: { pic: v.pic }, world: i + 1, photo: true });
    });
    const next = gates.find((q) => from[2] > q[2] + 0.4);
    const ahead = next ? from[2] - next[2] : AWAY * 0.8;
    // the lens lets go of an arch as it nears, and settles on what is behind it
    const focus = next ? lerp(AWAY * 0.8, ahead, ease(span(ahead, 1.5, 5))) : ahead;
    studio.draw(w, h, things.filter((q) => (q.world ?? 0) >= n || !q.photo || from[2] > gates[q.world!][2]), {
      from, to, roll, zoom, gates, shift: 0, focus, aperture: 0.55, lamp: [-5.2, 6.6, 6.2], wide: tall ? 0.8 : 1.15, seed: ((t * 24) % 97) | 0, along: from[2] - 5, key: wall, step: STEP,
    });
  }
  // once now, unseen, so nothing stalls when the page gets there
  shoot(320, 200, 0, 0);
  for (let i = 0; i < n; i++) { await new Promise((ok) => setTimeout(ok)); shoot(320, 200, throughAt(n, i) + 0.02, 0); }

  return {
    kinds: seen.map((s) => s.kind),
    words: wordsAfter(n),
    draw(ctx: Ctx, W: number, H: number, k: number, t: number) {
      const m = ctx.getTransform();
      shoot(Math.max(2, Math.round(W * Math.hypot(m.a, m.b))), Math.max(2, Math.round(H * Math.hypot(m.c, m.d))), k, t);
      if (el.width) ctx.drawImage(el, 0, 0, W, H);
    },
  };
}
