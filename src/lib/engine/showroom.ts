/**
 * The first thing a visitor sees: a photographer's set with the cards standing in it.
 * Scrolling walks the camera up to the middle card, which opens. Same stage as the 3D moments.
 */
import { canvas, clamp, ease, lerp, span, TAU, vgrad, type Ctx } from "./paint";
import { loadImage } from "./photo";
import { at, blob, Cast, type At, type Paint } from "./solid";

const SET = { high: "#e3488d", wall: "#c51a69", floor: "#d22c78", deep: "#8f0a4a" };
const GOLD: Paint = { color: "#e2ab45", metal: 0.95, gloss: 0.8 };
/** Card, across, back, height of its plinth, turn. */
const CARDS: [string, number, number, number, number][] = [
  ["rang-mahal", -1.95, -0.5, 0.75, 0.38], ["balloon-room", 1.95, -0.5, 0.6, -0.38],
  ["kalyanam", -1.15, -2.1, 1.75, 0.16], ["thirty-something", 1.2, -2.1, 1.6, -0.16],
  ["noor", -3.3, -2.3, 1.35, 0.5], ["salt-air", 3.35, -2.3, 1.2, -0.5],
];
const BALLOONS = [[-2.5, 4.3, -3, 0.5, "#ffb02e"], [-1.7, 5, -3.4, 0.44, "#fff3e6"], [2.5, 4.4, -3, 0.5, "#ff8fb8"], [1.7, 5.1, -3.5, 0.46, "#ffb02e"], [3.5, 5, -3.2, 0.42, "#fff3e6"], [-3.6, 4.9, -3.3, 0.42, "#ff8fb8"]] as const;

export type Showroom = (ctx: Ctx, W: number, H: number, k: number, t: number, look: [number, number]) => void;

export async function buildShowroom(): Promise<Showroom | null> {
  const [front, inside, marble, ...stills] = await Promise.all([
    loadImage("/stills/rose-gate.webp"), loadImage("/photos/s/couplehands.webp"), loadImage("/textures/marble.webp"),
    ...CARDS.map(([id]) => loadImage(`/stills/${id}.webp`)),
  ]);
  await document.fonts.load('80px "Great Vibes"').catch(() => null);

  // what shiny things see: a softbox overhead, pink all round, the floor below
  const [room, rx] = canvas(256, 128);
  rx.fillStyle = vgrad(rx, 0, 128, [[0, "#fff8ee"], [0.3, "#f3a6c6"], [0.55, SET.wall], [1, "#5a0630"]]);
  rx.fillRect(0, 0, 256, 128);
  rx.fillStyle = "#fffdf8";
  for (const x of [30, 150]) rx.fillRect(x, 14, 46, 34);

  const [note, nx] = canvas(540, 960);
  nx.fillStyle = "#fbf5ea";
  nx.fillRect(0, 0, 540, 960);
  nx.strokeStyle = "#c99a3c";
  nx.lineWidth = 4;
  nx.strokeRect(34, 34, 472, 892);
  nx.fillStyle = "#8f0a4a";
  nx.textAlign = "center";
  nx.font = '104px "Great Vibes", cursive';
  ["You are", "invited"].forEach((w, i) => nx.fillText(w, 270, 440 + i * 120));
  const [picture, px] = canvas(540, 960);
  px.fillStyle = "#fbf5ea";
  px.fillRect(0, 0, 540, 960);
  if (inside) {
    const s = Math.max(472 / inside.naturalWidth, 892 / inside.naturalHeight);
    px.beginPath();
    px.rect(34, 34, 472, 892);
    px.clip();
    px.drawImage(inside, 270 - (inside.naturalWidth * s) / 2, 480 - (inside.naturalHeight * s) / 2, inside.naturalWidth * s, inside.naturalHeight * s);
  }
  const shade = blob("#4a0226");
  const light = { lamp: [-3.5, 6.5, 5] as [number, number, number], warm: "#fff3e4", strength: 1.2, fog: SET.wall, clear: 7.5, room, dim: 0.4 };

  const draw: Showroom = (ctx, W, H, k, t, look) => {
    const m = ctx.getTransform();
    const q = Math.hypot(m.a, m.b);
    const tall = H > W;
    const g = ctx.createRadialGradient(W * (tall ? 0.5 : 0.62), H * 0.3, 0, W * 0.55, H * 0.4, Math.max(W, H) * 0.75);
    g.addColorStop(0, SET.high);
    g.addColorStop(0.55, SET.wall);
    g.addColorStop(1, SET.deep);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const e = ease(span(k, 0.05, 0.7));
    const narrow = tall ? 0.62 : 1;
    const c = new Cast({
      from: [lerp(-0.9, 0.5, e) + look[0] * 0.5, lerp(1.9, 1.75, e) - look[1] * 0.25, lerp(tall ? 7.3 : 7.4, tall ? 5.9 : 5.3, e)],
      to: [0, lerp(tall ? 2.1 : 1.75, tall ? 1.95 : 1.5, e), 0],
      shift: tall ? 0 : lerp(0.36, 0.42, e), zoom: 1,
    }, light, t);
    const flat = (x: number, y: number, z: number, w: number, d = w, a = 0.75) => c.add("card", at(x, y, z).x(-TAU / 4).size(w, d), { pic: shade, a });
    const plinth = (x: number, z: number, h: number, r: number) => {
      flat(x + 0.3, 0.012, z - 0.2, r * 4.2, r * 3.4);
      c.add("can", at(x, h / 2, z).size(r, h, r), { pic: marble, color: "#fff4ec", gloss: 0.45 });
      c.add("can", at(x, h - 0.02, z).size(r * 1.03, 0.045, r * 1.03), GOLD);
    };
    const slab = (g: At, w: number, h: number, face: HTMLImageElement | HTMLCanvasElement | null, back?: HTMLCanvasElement) => {
      c.add("box", g.size(w, h, 0.045), { color: "#fffaf1", gloss: 0.15 });
      if (face) c.add("card", g.to(0, 0, 0.026).size(w * 0.985, h * 0.99), { pic: face, gloss: 0.4 });
      if (back) c.add("card", g.to(0, 0, -0.026).y(Math.PI).size(w * 0.985, h * 0.99), { pic: back, gloss: 0.1, glow: 0.8 });
    };

    c.add("sheet", at(0, 0, 0).x(-TAU / 4).size(60), { color: SET.floor, gloss: 0.25 });
    CARDS.forEach(([, x0, z, h, yaw], i) => {
      const x = x0 * narrow;
      plinth(x, z, h, 0.62);
      flat(x, h + 0.008, z, 1.2, 0.7);
      slab(at(x, h + 0.87, z).y(yaw + Math.sin(t * 0.3 + i) * 0.03).x(-0.07), 0.97, 1.72, stills[i]);
    });

    // the card in the middle opens as you come up to it
    const open = ease(span(k, 0.22, 0.66));
    plinth(0, 0.7, 0.3, 0.95);
    flat(0.05, 0.31, 0.75, 1.9, 1);
    const spine = at(-0.66 + open * 0.42, 0.32 + 1.16, 0.85).y(0.12 - open * 0.3);
    slab(spine.to(0.65, 0, 0), 1.3, 2.31, open > 0.01 ? picture : null);
    slab(spine.to(0, 0, 0.05).y(-0.16 - open * 2.15).to(0.65, 0, 0), 1.3, 2.31, front, note);

    // small brass and glass things, close to the lens
    const bx = -1.35 * narrow;
    flat(bx, 0.012, 1.9, 1.3);
    c.add("bell", at(bx, 0.02, 1.9).z(Math.sin(t * 1.3) * 0.015).size(0.4), GOLD);
    const gx = 1.3 * narrow;
    flat(gx + 0.1, 0.012, 1.85, 1.2);
    c.add("ball", at(gx, 0.36, 1.85).y(t * 0.15).size(0.36), { color: "#ffb02e", metal: 0.9, gloss: 0.95 });
    flat(gx - 0.55, 0.014, 2.35, 0.6);
    c.add("band", at(gx - 0.55, 0.245, 2.35).y(0.7 + k * 3 + t * 0.15).size(0.22), GOLD);

    // on a phone the words are where they would fly
    const up = tall ? 0 : ease(span(k, 0.55, 1)) * 5;
    BALLOONS.forEach(([x, y, z, s, color], i) => {
      const b = at(x * narrow + Math.sin(t * 0.5 + i) * 0.06, y - (tall ? 0.75 : 0) + Math.sin(t * 0.8 + i * 2) * 0.08 + up * (0.7 + (i % 3) * 0.25), z).z(Math.sin(t * 0.6 + i) * 0.05);
      c.add("balloon", b.size(s), { color, gloss: 0.95, metal: 0.1 });
      c.add("tube", b.to(0, -s * 1.34 - 1.4, 0).size(0.008, 2.8, 0.008), { color: "#ffe9d2" });
    });
    const el = c.draw(W * q, H * q);
    if (el) ctx.drawImage(el, 0, 0, W, H);
  };
  const [, warm] = canvas(110, 64);
  draw(warm, 110, 64, clamp(0.5), 0, [0, 0]);
  return draw;
}
