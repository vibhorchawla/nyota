/**
 * The first thing a visitor sees: the cards on a photographer's set, under an arch.
 * Scrolling walks the camera up to the middle card, which opens.
 */
import { rngFrom } from "../rng";
import { canvas, ease, lerp, span, TAU } from "./paint";
import { loadImage } from "./photo";
import { at, type At } from "./solid";
import { drum, Studio, type Stuff, type Thing } from "./studio";

const WALL = "#a93a62";
const GOLD: Stuff = { color: "#e9b658", metal: 1, rough: 0.2 };
const SATIN_GOLD: Stuff = { color: "#dca650", metal: 1, rough: 0.34 };
const PAPER: Stuff = { color: "#f6eee0", rough: 0.85 };
/** Card, across, back, height of its plinth, turn. */
const CARDS: [string, number, number, number, number][] = [
  ["rang-mahal", -1.95, -0.5, 0.75, 0.38], ["balloon-room", 1.95, -0.5, 0.6, -0.38],
  ["kalyanam", -1.15, -2.1, 1.75, 0.16], ["thirty-something", 1.2, -2.1, 1.6, -0.16],
  ["noor", -3.05, -2.2, 1.35, 0.5], ["salt-air", 3.1, -2.2, 1.2, -0.5],
];
const BALLOONS = [[-2.5, 4.3, -2.7, 0.5, "#f2a324"], [-1.75, 5, -3, 0.44, "#f7e6d2"], [2.5, 4.4, -2.7, 0.5, "#e8608f"], [1.75, 5.05, -3, 0.46, "#f2a324"], [3.3, 4.95, -2.9, 0.42, "#f7e6d2"], [-3.35, 4.9, -2.9, 0.42, "#e8608f"]] as const;

/** `w` by `h` pixels; `k` how far scrolled, `t` seconds, `look` where the pointer is. */
export type Showroom = (w: number, h: number, k: number, t: number, look: [number, number]) => void;

const petal = (color: string, deep: string) => {
  const [c, x] = canvas(128, 128);
  const g = x.createRadialGradient(64, 116, 4, 64, 56, 78);
  g.addColorStop(0, "#f3d3b8");
  g.addColorStop(0.35, color);
  g.addColorStop(1, deep);
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(64, 124);
  x.bezierCurveTo(-8, 88, 4, 2, 52, 7);
  x.quadraticCurveTo(64, 14, 76, 7);
  x.bezierCurveTo(124, 2, 136, 88, 64, 124);
  x.fill();
  x.clip();
  x.strokeStyle = "rgb(70 0 25 / .12)";
  for (let i = -7; i <= 7; i++) { x.beginPath(); x.moveTo(64, 122); x.quadraticCurveTo(64 + i * 7, 70, 64 + i * 8, 4); x.stroke(); }
  return c;
};

export async function buildShowroom(el: HTMLCanvasElement): Promise<Showroom | null> {
  const [front, inside, marble, plaster, ...stills] = await Promise.all([
    loadImage("/stills/rose-gate.webp"), loadImage("/photos/s/couplehands.webp"), loadImage("/textures/marble.webp"), loadImage("/textures/stone.webp"),
    ...CARDS.map(([id]) => loadImage(`/stills/${id}.webp`)),
  ]);
  await document.fonts.load('80px "Great Vibes"').catch(() => null);

  const [note, nx] = canvas(540, 960);
  nx.fillStyle = "#f8f1e4";
  nx.fillRect(0, 0, 540, 960);
  nx.strokeStyle = "#b98a30";
  nx.lineWidth = 4;
  nx.strokeRect(34, 34, 472, 892);
  nx.lineWidth = 1.5;
  nx.strokeRect(44, 44, 452, 872);
  nx.fillStyle = "#8f0a4a";
  nx.textAlign = "center";
  nx.font = '104px "Great Vibes", cursive';
  ["You are", "invited"].forEach((w, i) => nx.fillText(w, 270, 440 + i * 120));
  const [picture, px] = canvas(540, 960);
  px.fillStyle = "#f8f1e4";
  px.fillRect(0, 0, 540, 960);
  if (inside) {
    const s = Math.max(472 / inside.naturalWidth, 892 / inside.naturalHeight);
    px.beginPath();
    px.rect(34, 34, 472, 892);
    px.clip();
    px.drawImage(inside, 270 - (inside.naturalWidth * s) / 2, 480 - (inside.naturalHeight * s) / 2, inside.naturalWidth * s, inside.naturalHeight * s);
  }
  const petals = [petal("#c4164f", "#8a0a35"), petal("#e56a93", "#c23868"), petal("#f0a63a", "#d9741a")];
  const rnd = rngFrom(21);
  const lying = Array.from({ length: 46 }, () => { const a = rnd() * TAU; const r = 1.5 + rnd() * 2.6; return { x: Math.cos(a) * r, z: 1.1 + Math.sin(a) * r * 0.62, turn: rnd() * TAU, lean: (rnd() - 0.5) * 0.5, s: 0.13 + rnd() * 0.1, c: Math.floor(rnd() * 3) }; }).filter((p) => p.z > 0.2);
  const falling = Array.from({ length: 13 }, () => ({ x: (rnd() - 0.5) * 7, z: -1.6 + rnd() * 5.2, y: rnd() * 6, v: 0.3 + rnd() * 0.25, turn: rnd() * TAU, s: 0.13 + rnd() * 0.08, c: Math.floor(rnd() * 3) }));

  const studio = Studio.on(el, plaster, {
    ...Object.fromEntries(CARDS.map(([id, , , h]) => [`drum-${id}`, () => drum(0.62, h - 0.05, 0.012)])),
    top: () => drum(0.645, 0.05, 0.018), stand: () => drum(0.95, 0.25, 0.014), lid: () => drum(0.985, 0.055, 0.02),
  });
  if (!studio) return null;

  return (w, h, k, t, look) => {
    const tall = h > w;
    const narrow = tall ? 0.62 : 1;
    const e = ease(span(k, 0.05, 0.7));
    const things: Thing[] = [];
    const add = (shape: string, where: At, p: Stuff) => { things.push({ shape, m: where.m, p }); };
    const slab = (g: At, w: number, h: number, face: Stuff["pic"], back?: HTMLCanvasElement) => {
      add("box", g.size(w, h, 0.034), PAPER);
      if (face) add("card", g.to(0, 0, 0.0185).size(w * 0.992, h * 0.995), { pic: face, rough: 0.55, coat: 0.12 });
      if (back) add("card", g.to(0, 0, -0.0185).y(Math.PI).size(w * 0.992, h * 0.995), { pic: back, rough: 0.8 });
    };

    add("sweep", at(), { color: WALL, rough: 0.42, grain: 0.35 });
    add("arch", at(0, 0, -3.5).size(tall ? 0.74 : 1, 1, 1), { color: "#b5486f", rough: 0.9, grain: 0.8 });
    CARDS.forEach(([id, x0, z, h, yaw], i) => {
      const x = x0 * narrow;
      add(`drum-${id}`, at(x, 0, z).y(i * 1.3), { pic: marble, tile: [2, 1 + h * 0.5], color: "#f3ece4", rough: 0.24, coat: 0.3 });
      add("top", at(x, h - 0.05, z), SATIN_GOLD);
      slab(at(x, h + 0.862, z).y(yaw + Math.sin(t * 0.3 + i) * 0.02).x(-0.07), 0.97, 1.72, stills[i]);
    });

    // the card in the middle opens as you come up to it
    const open = ease(span(k, 0.22, 0.66));
    add("stand", at(0, 0, 0.7), { pic: marble, tile: [3, 1.2], color: "#f3ece4", rough: 0.22, coat: 0.3 });
    add("lid", at(0, 0.245, 0.7), SATIN_GOLD);
    const spine = at(-0.66 + open * 0.42, 0.3 + 1.157, 0.85).y(0.12 - open * 0.3);
    slab(spine.to(0.65, 0, 0), 1.3, 2.31, picture);
    slab(spine.to(0, 0, 0.04).y(-0.07 - open * 2.15).to(0.65, 0, 0), 1.3, 2.31, front, note);

    // small brass things, close to the lens
    const bx = -1.35 * narrow;
    add("bell", at(bx, 0, 1.9).z(Math.sin(t * 1.3) * 0.006).size(0.4), { ...GOLD, rough: 0.26 });
    const gx = 1.3 * narrow;
    add("ball", at(gx, 0.34, 1.85).size(0.34), { ...GOLD, color: "#f0b04a", rough: 0.1 });
    add("ball", at(gx + 0.5, 0.15, 2.25).size(0.15), { color: "#b9104e", rough: 0.16, coat: 1 });
    add("band", at(gx - 0.58, 0.245, 2.35).y(0.7 + k * 3 + t * 0.15).size(0.22), { ...GOLD, rough: 0.12 });

    for (const p of lying) add("leaf", at(p.x * (tall ? 0.7 : 1), 0.03, p.z).y(p.turn).x(-TAU / 4 + p.lean * 0.3).size(p.s, p.s * 1.1, p.s), { pic: petals[p.c], rough: 0.6, thin: 0.5, curl: 0.55 });
    for (const p of falling) {
      const y = 6 - ((((6 - p.y + (t + k * 6) * p.v) % 6) + 6) % 6);
      add("leaf", at(p.x * narrow + Math.sin(t * 0.7 + p.turn) * 0.25, y, p.z).y(p.turn + t * 0.6).x(t * 0.9 + p.turn).z(Math.sin(t + p.turn)).size(p.s, p.s * 1.1, p.s), { pic: petals[p.c], rough: 0.6, thin: 0.6, curl: 0.6 });
    }

    // on a phone the words are where they would fly
    const up = tall ? 0 : ease(span(k, 0.55, 1)) * 5;
    BALLOONS.forEach(([x, y, z, s, color], i) => {
      const lean = Math.sin(t * 0.6 + i) * 0.04;
      const b = at(x * narrow + Math.sin(t * 0.5 + i) * 0.05, y - (tall ? 0.75 : 0) + Math.sin(t * 0.8 + i * 2) * 0.06 + up * (0.7 + (i % 3) * 0.25), z).z(lean);
      add("balloon", b.size(s), { color, rough: 0.2, thin: 1, coat: 0.9 });
      // the string hangs with a little slack, in short lengths
      let g = b.to(0, -s * 1.26, 0);
      for (let n = 0; n < 7; n++) { g = g.z(-lean / 7 + Math.sin(n * 1.1 + t * 0.9 + i) * 0.035); add("tube", g.to(0, -0.2, 0).size(0.0055, 0.405, 0.0055), { color: "#f1dfc8", rough: 0.7 }); g = g.to(0, -0.4, 0); }
    });

    const from: [number, number, number] = [lerp(-0.9, 0.5, e) + look[0] * 0.5 + Math.sin(t * 0.37) * 0.025, lerp(1.9, 1.75, e) - look[1] * 0.25 + Math.sin(t * 0.51) * 0.015, lerp(tall ? 6.3 : 7.4, tall ? 5.5 : 5.3, e)];
    studio.draw(w, h, things, {
      from, to: [0, lerp(tall ? 2.2 : 1.75, tall ? 2 : 1.5, e), 0], shift: tall ? 0 : lerp(0.36, 0.42, e),
      focus: from[2] - 0.9, aperture: lerp(0.75, 1.2, e), lamp: [-5.2, 6.6, 6.2], wide: tall ? 0.8 : 1, seed: (t * 24) % 97 | 0,
    });
  };
}
