/**
 * One moment in 3D for each template, built from the card's own names, colours and pictures.
 * Guests turn it by scrolling; the video plays it through. Every one is a different thing
 * from the day: brass bells for Bappa, a ring box for an engagement, a record for a thirtieth.
 */
import { luminance, mix, MOMENTS, type Card, type Moment } from "../card";
import { album } from "../photos";
import { rngFrom } from "../rng";
import { archPath, canvas, clamp, ease, easeBack, easeOut, lerp, span, TAU, vgrad, type Ctx } from "./paint";
import { loadImage, soften } from "./photo";
import { at, blob, Cast, type At, type Eye, type Light, type Paint } from "./solid";
import { FEST } from "./moments-fest";
import { drawStack, FACES, layout, loadFaces, stack } from "./type";

export type Pic = HTMLCanvasElement;
export type Kit = {
  card: Card;
  /** Pictures from the card, square and then some; asks wrap round. */
  photo: (i: number, ratio?: number) => Pic;
  cover: Pic;
  /** The cover with its edges melted away, for the far end of a walk. */
  end: Pic;
  tex: Record<string, HTMLImageElement | null>;
  rnd: () => number;
  gold: string;
  glow: (c: string) => Pic;
};
export type V3 = [number, number, number];
export type Act = {
  eye: (k: number, t: number, tall: boolean) => Eye;
  cast: (c: Cast, k: number, t: number, tall: boolean) => void;
  lamp?: V3; warm?: string; strength?: number; clear?: number;
  /** What is behind it all: the card's picture out of focus, or plain colour top to bottom. */
  back: number | [string, string];
  /** How much nearer a tall phone screen stands. */
  near?: number;
  /** Height of the names, -1 foot to 1 head, and when they come. */
  words?: number; when?: number; dim?: number;
};

/* ---------- things drawn once and wrapped round an object ---------- */
const melted = (pic: Pic): Pic => {
  const [c, x] = canvas(pic.width, pic.height);
  x.drawImage(pic, 0, 0);
  const g = x.createRadialGradient(c.width / 2, c.height / 2, c.width * 0.3, c.width / 2, c.height / 2, c.width * 0.5);
  g.addColorStop(0, "#000");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.globalCompositeOperation = "destination-in";
  x.fillStyle = g;
  x.fillRect(0, 0, c.width, c.height);
  return c;
};
export const print = (pic: Pic, pad = 0.06, paper = "#faf7ef"): Pic => {
  const [c, x] = canvas(pic.width, pic.height);
  const p = pic.width * pad;
  x.fillStyle = paper;
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage(pic, p, p, c.width - p * 2, c.height - p * 2);
  return c;
};
const cutArch = (fill: HTMLImageElement | Pic | null, kind: "cusp" | "gothic" | "round", tone: string): Pic => {
  const [c, x] = canvas(700, 980);
  x.fillStyle = tone;
  x.fillRect(0, 0, 700, 980);
  if (fill) { x.globalCompositeOperation = "multiply"; x.drawImage(fill, 0, 0, 980, 980); x.globalCompositeOperation = "source-over"; }
  const hole = archPath(kind, 350, 190, 430, 985);
  x.lineWidth = 34;
  x.strokeStyle = "rgba(90,60,30,.28)";
  x.stroke(hole);
  x.lineWidth = 16;
  x.strokeStyle = mix(tone, "#b98a3a", 0.55);
  x.stroke(hole);
  x.globalCompositeOperation = "destination-out";
  x.fill(hole);
  return c;
};
/** A carved screen of eight-pointed stars. */
const lattice = (tone: string): Pic => {
  const [c, x] = canvas(768, 1024);
  x.fillStyle = tone;
  x.fillRect(0, 0, 768, 1024);
  const s = 128;
  const starAt = (cx: number, cy: number, r: number) => { x.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const q = i % 2 ? r * 0.7 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); };
  for (const pass of [0, 1]) {
    x.globalCompositeOperation = pass ? "destination-out" : "source-over";
    for (let y = 0; y <= 8; y++) for (let q = 0; q <= 6; q++) {
      for (const [dx, dy, r] of [[0, 0, 52], [s / 2, s / 2, 26]]) {
        starAt(q * s + dx, y * s + dy, r + (pass ? 0 : 7));
        x.fillStyle = pass ? "#000" : mix(tone, "#ffffff", 0.35);
        x.fill();
      }
    }
  }
  x.globalCompositeOperation = "source-over";
  x.strokeStyle = mix(tone, "#ffffff", 0.3);
  x.lineWidth = 34;
  x.strokeRect(17, 17, 734, 990);
  return c;
};
/** A marigold head: hundreds of crimped petals, each shaded from its root. */
export const marigold = (color: string, seed: number): Pic => {
  const [c, x] = canvas(300, 300);
  const r = rngFrom(seed);
  for (let ring = 15; ring >= 0; ring--) {
    const n = 9 + ring * 3;
    const d = ring * 7.6;
    const len = 20 + ring * 0.8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + ring * 1.7 + r() * 0.25;
      x.save();
      x.translate(150 + Math.cos(a) * d, 150 + Math.sin(a) * d);
      x.rotate(a + (r() - 0.5) * 0.5);
      const lit = 0.02 + 0.3 * (0.5 - 0.5 * Math.sin(a + 0.8)) + r() * 0.14;
      const g = x.createLinearGradient(-8, 0, len, 0);
      g.addColorStop(0, mix(color, "#3d0f00", 0.72));
      g.addColorStop(0.55, mix(color, "#8a2c00", 0.42));
      g.addColorStop(1, mix(color, "#fff0b8", lit));
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(-8, -3);
      const w = 8 + r() * 4;
      x.quadraticCurveTo(len * 0.4, -w, len * 0.86, -w * 0.8);
      for (let q = 0; q < 4; q++) x.quadraticCurveTo(len * (1.02 + r() * 0.12), -w * 0.8 + (q + 0.5) * w * 0.4, len * (0.9 + r() * 0.06), -w * 0.8 + (q + 1) * w * 0.4);
      x.quadraticCurveTo(len * 0.4, w, -8, 3);
      x.fill();
      x.restore();
    }
  }
  return c;
};
export const petalPic = (color: string): Pic => {
  const [c, x] = canvas(128, 128);
  const g = x.createRadialGradient(64, 110, 4, 64, 60, 76);
  g.addColorStop(0, mix(color, "#fff2d8", 0.5));
  g.addColorStop(0.5, color);
  g.addColorStop(1, mix(color, "#20000a", 0.35));
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(64, 122);
  x.bezierCurveTo(-8, 88, 6, 2, 52, 8);
  x.quadraticCurveTo(64, 16, 76, 8);
  x.bezierCurveTo(122, 2, 136, 88, 64, 122);
  x.fill();
  return c;
};
/** The moon's face: broad dark seas, then thousands of craters, most of them tiny. */
const moonPic = (): Pic => {
  const [c, x] = canvas(2048, 1024);
  const r = rngFrom(12);
  x.fillStyle = "#c9c5bc";
  x.fillRect(0, 0, 2048, 1024);
  const wash = (a: number, b: number, q: number, tone: string, k: number) => { for (const o of [-2048, 0, 2048]) { const g = x.createRadialGradient(a + o, b, 0, a + o, b, q); g.addColorStop(0, `rgba(${tone},${k})`); g.addColorStop(0.6, `rgba(${tone},${k * 0.7})`); g.addColorStop(1, `rgba(${tone},0)`); x.fillStyle = g; x.fillRect(a + o - q, b - q, q * 2, q * 2); } };
  for (let i = 0; i < 9; i++) { const [a, b] = [r() * 2048, 260 + r() * 460]; for (let k = 0; k < 9; k++) wash(a + (r() - 0.5) * 260, b + (r() - 0.5) * 190, 50 + r() * 110, "78,76,78", 0.16); }
  for (let i = 0; i < 260; i++) wash(r() * 2048, r() * 1024, 12 + r() * 70, r() < 0.5 ? "90,88,86" : "236,232,222", 0.09);
  for (let i = 0; i < 5200; i++) {
    const [a, b, q] = [r() * 2048, r() * 1024, 0.8 + r() ** 11 * 34];
    const k = 0.1 + r() * 0.16;
    const g = x.createLinearGradient(a - q, b - q, a + q, b + q);
    g.addColorStop(0, `rgba(54,52,52,${k * 1.5})`);
    g.addColorStop(1, `rgba(244,240,230,${k})`);
    x.fillStyle = g;
    x.beginPath(); x.ellipse(a, b, q, q * (0.86 + r() * 0.14), r() * 3, 0, TAU); x.fill();
  }
  for (const [a, b, q] of [[620, 780, 300], [1500, 300, 220], [1180, 640, 160]]) { for (let i = 0; i < 46; i++) { const t = r() * TAU; const l = q * (0.3 + r() * 0.7); x.strokeStyle = `rgba(246,243,234,${0.05 + r() * 0.1})`; x.lineWidth = 1 + r() * 4; x.beginPath(); x.moveTo(a + Math.cos(t) * 14, b + Math.sin(t) * 14); x.lineTo(a + Math.cos(t) * l, b + Math.sin(t) * l); x.stroke(); } wash(a, b, 26, "250,247,240", 0.8); }
  return c;
};
/** A dark texture made pale, keeping its grain. */
const pale = (im: HTMLImageElement | null, base: string, grain: number): Pic => {
  const [c, x] = canvas(768, 768);
  x.fillStyle = base;
  x.fillRect(0, 0, 768, 768);
  if (im) { x.globalCompositeOperation = "overlay"; x.globalAlpha = grain; x.filter = "contrast(1.5) brightness(1.5)"; x.drawImage(im, 0, 0, 768, 768); }
  return c;
};
export const whiteCloud = (im: HTMLImageElement | null): Pic | null => {
  if (!im) return null;
  const [c, x] = canvas(600, (600 * im.naturalHeight) / im.naturalWidth);
  x.drawImage(im, 0, 0, c.width, c.height);
  x.globalCompositeOperation = "source-atop";
  x.fillStyle = "rgba(255,255,255,.82)";
  x.fillRect(0, 0, c.width, c.height);
  return c;
};
const windowsPic = (seed: number): Pic => {
  const [c, x] = canvas(128, 256);
  const r = rngFrom(seed);
  x.fillStyle = "#0d1020";
  x.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 26; y++) for (let i = 0; i < 9; i++) { if (r() < 0.5) continue; x.fillStyle = mix(["#ffd48a", "#ffe9c4", "#9fc4ff"][Math.floor(r() * 2.3)], "#0d1020", r() * 0.6); x.fillRect(5 + i * 13.5, 5 + y * 9.6, 8, 5.4); }
  return c;
};
const facePic = (k: Kit, i: number): Pic => {
  const [c, x] = canvas(400, 560);
  const red = i % 2 === 0;
  x.fillStyle = "#fbf8f0";
  x.beginPath(); x.roundRect(0, 0, 400, 560, 26); x.fill();
  const p = k.photo(i, 0.8);
  x.drawImage(p, 62, 62, 276, 436);
  x.fillStyle = red ? "#b3122c" : "#16131a";
  x.textAlign = "center";
  for (const s of [0, 1]) { x.save(); if (s) { x.translate(400, 560); x.rotate(Math.PI); } x.font = '700 50px "Playfair Display", Georgia, serif'; x.fillText(["A", "K", "Q", "J", "10"][i % 5], 32, 54); x.font = "40px serif"; x.fillText(["♥", "♠", "♦", "♣"][i % 4], 32, 94); x.restore(); }
  return c;
};
const backPic = (a: string, gold: string): Pic => {
  const [c, x] = canvas(400, 560);
  x.fillStyle = "#fbf8f0"; x.beginPath(); x.roundRect(0, 0, 400, 560, 26); x.fill();
  x.fillStyle = a; x.beginPath(); x.roundRect(20, 20, 360, 520, 14); x.fill();
  x.strokeStyle = gold; x.lineWidth = 2;
  x.save(); x.beginPath(); x.rect(30, 30, 340, 500); x.clip();
  for (let i = -560; i < 960; i += 34) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 560, 560); x.moveTo(i + 560, 0); x.lineTo(i, 560); x.stroke(); }
  x.restore(); x.strokeRect(30, 30, 340, 500);
  return c;
};
const recordPic = (k: Kit): Pic => {
  const [c, x] = canvas(900, 900);
  x.fillStyle = "#0b0b0d"; x.fillRect(0, 0, 900, 900);
  for (let r = 180; r < 445; r += 2.2) { x.strokeStyle = `rgba(255,255,255,${0.03 + 0.05 * Math.abs(Math.sin(r * 0.37))})`; x.lineWidth = 1; x.beginPath(); x.arc(450, 450, r, 0, TAU); x.stroke(); }
  for (const a of [0.7, 3.84]) { const g = x.createConicGradient(a, 450, 450); g.addColorStop(0, "rgba(255,255,255,.3)"); g.addColorStop(0.08, "rgba(255,255,255,0)"); g.addColorStop(0.92, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,.3)"); x.fillStyle = g; x.beginPath(); x.arc(450, 450, 445, 0, TAU); x.fill(); }
  x.fillStyle = k.card.palette.bloom[0]; x.beginPath(); x.arc(450, 450, 158, 0, TAU); x.fill();
  x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `700 84px "${FACES[k.card.font].display.family}", serif`; x.fillText(k.card.text.monogram, 450, 380, 250);
  x.fillStyle = "#111"; x.beginPath(); x.arc(450, 450, 12, 0, TAU); x.fill();
  return c;
};
const letterPic = (ch: string, color: string, wood: HTMLImageElement | null): Pic => {
  const [c, x] = canvas(256, 256);
  x.fillStyle = "#ecd2a6"; x.fillRect(0, 0, 256, 256);
  if (wood) { x.globalAlpha = 0.16; x.drawImage(wood, 0, 0, 512, 512); x.globalAlpha = 1; }
  x.strokeStyle = color; x.lineWidth = 14; x.strokeRect(20, 20, 216, 216);
  x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.font = '600 168px "Fredoka", sans-serif'; x.fillText(ch, 128, 140);
  return c;
};
export const roundPic = (p: Pic): Pic => { const [c, x] = canvas(p.width, p.width); x.beginPath(); x.arc(p.width / 2, p.width / 2, p.width / 2 - 2, 0, TAU); x.clip(); x.drawImage(p, 0, 0, p.width, p.width); return c; };

export const BRASS: Paint = { color: "#d9a441", metal: 0.92, gloss: 0.72 };
export const gold = (c: string): Paint => ({ color: mix(c, "#e0a93f", 0.35), metal: 0.95, gloss: 0.8 });
const thread = (c: Cast, x: number, y: number, z: number, top: number, color = "#cdb98a", r = 0.008) => c.add("tube", at(x, (y + top) / 2, z).size(r, top - y, r), { color, gloss: 0.3 });
/** A light that always faces the camera's side of the stage. */
const shine = (c: Cast, x: number, y: number, z: number, s: number, pic: Pic, a = 1) => c.add("card", at(x, y, z).size(s), { pic, glow: 1.5, a: a * 0.98 });

/* ---------- the moments ---------- */
const ACTS: Record<Exclude<Moment, "none">, (k: Kit) => Act> = {
  arches(k) {
    const arch = cutArch(k.tex.marble, "cusp", "#f6ead8");
    return {
      back: 0.15, clear: 16, lamp: [2, 5, 2], warm: "#ffe2b8", strength: 1.15, when: 0.66,
      eye: (q, t) => ({ from: [Math.sin(q * 5) * 0.35, 0.1 + Math.sin(t * 0.4) * 0.03, lerp(3.4, -11.6, ease(q))], to: [0, 0.15, lerp(-4, -19, ease(q))], zoom: 0.92 }),
      cast(c) {
        c.add("card", at(0, 2.5, -19).size(23), { pic: k.cover, glow: 1 });
        c.add("sheet", at(0, -2.45, -8).x(-TAU / 4).size(36, 26), { pic: k.tex.marble, tile: [12, 9], color: "#efe0c8", gloss: 0.75 });
        for (let i = 0; i < 6; i++) {
          const z = -i * 2.5;
          for (const d of [0.34, 0.17, 0]) c.add("card", at(0, 0, z - d).size(5, 7), { pic: arch, color: d ? "#a8906c" : "#ffffff", gloss: 0.3 });
          for (const s of [-1, 1]) c.add("card", at(s * 7.5, 0, z).size(10, 7), { pic: k.tex.marble, color: "#f6ead8", tile: [2, 1.4], gloss: 0.3 });
          c.add("card", at(0, 6, z).size(25, 5), { pic: k.tex.marble, color: "#f6ead8", tile: [5, 1], gloss: 0.3 });
          for (const s of [-1, 1]) { c.add("can", at(s * 2.1, -0.6, z + 0.35).size(0.2, 3.7, 0.2), { pic: k.tex.marble, color: "#fbf0dd", gloss: 0.6 }); c.add("can", at(s * 2.1, 1.3, z + 0.35).size(0.28, 0.14, 0.28), gold(k.gold)); c.add("can", at(s * 2.1, -2.38, z + 0.35).size(0.3, 0.2, 0.3), gold(k.gold)); }
        }
      },
    };
  },
  jaali(k) {
    const pic = lattice(mix(k.card.palette.deep, "#3a5a80", 0.35));
    const lit = k.glow("#ffc46a");
    return {
      back: [mix(k.card.palette.deep, "#000000", 0.4), "#02040a"], lamp: [0, 1, -1], warm: "#ffc98a", strength: 1.3, clear: 12, when: 0.6,
      eye: (q) => ({ from: [Math.sin(q * 3) * 0.3, 0, lerp(4.2, -3.2, ease(q))], to: [0, 0, -12] }),
      cast(c, q, t) {
        c.add("card", at(0, 0.2, -11).size(21), { pic: k.end, glow: 0.95 });
        for (let i = 0; i < 4; i++) {
          const o = ease(span(q, i * 0.15, 0.3 + i * 0.17));
          for (const s of [-1, 1]) c.add("card", at(s * (1.3 + o * 2.1), 0, -i * 1.7).y(-s * o * 0.95).size(2.6, 6.4), { pic, gloss: 0.5, metal: 0.25 });
        }
        for (let i = 0; i < 6; i++) { const [x, z] = [(i % 2 ? 1 : -1) * (0.9 + (i % 3) * 0.35), -1 - i * 1.25]; const y = 0.9 + Math.sin(t * 0.8 + i) * 0.04; thread(c, x, y + 0.3, z, 5); c.add("lantern", at(x, y, z).y(t * 0.3 + i).size(0.27, 0.34, 0.27), { color: "#ffb65c", glow: 0.85, gloss: 0.6 }); c.add("can", at(x, y - 0.24, z).size(0.19, 0.05, 0.19), gold(k.gold)); shine(c, x, y, z + 0.05, 1.7, lit, 0.55); }
      },
    };
  },
  garlands(k) {
    const f = ["#f08a12", "#ffc21f", "#e8570e", "#fff1cf"].map((c, i) => marigold(c, i + 2));
    return {
      back: 0.3, clear: 15, lamp: [0, 2, 3], warm: "#ffe0ae", strength: 1.25, when: 0.64,
      eye: (q, t) => ({ from: [Math.sin(t * 0.3) * 0.06, 0, lerp(4.5, -9.5, ease(q))], to: [0, 0, -30], roll: lerp(-0.25, 0.1, q) }),
      cast(c, q) {
        c.add("card", at(0, 0, -17).size(9.5, 9.5), { pic: roundPic(k.photo(0)), glow: 0.95 });
        for (let r = 0; r < 11; r++) {
          const n = 16;
          const R = 1.75 + Math.sin(r * 1.3) * 0.25;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU + r * 0.2 + q * (r % 2 ? 1.5 : -1.5);
            c.add("card", at(Math.cos(a) * R, Math.sin(a) * R * 1.25, -r * 1.35).z(a * 3).x(0.3).size(0.74), { pic: f[(r + (i % 4 === 0 ? 1 : 0)) % 4], gloss: 0.1 });
          }
        }
      },
    };
  },
  popup(k) {
    const sheet = pale(k.tex.paper, "#f4eee0", 0.5);
    const arch = cutArch(sheet, "gothic", "#fbf7ee");
    const arch2 = cutArch(sheet, "gothic", mix(k.card.palette.bloom[0], "#f4eee6", 0.55));
    const page = k.photo(0, 0.75);
    return {
      near: 1.22, back: [mix(k.card.palette.sky[0], "#ffffff", 0.35), mix(k.card.palette.deep, "#a9a2c4", 0.55)], lamp: [-3, 5, 5], warm: "#fff0da", strength: 1.1, when: 0.7, words: -0.66, clear: 30,
      eye: (q, t) => ({ from: [lerp(-2.6, 0.5, ease(q)) + Math.sin(t * 0.3) * 0.05, lerp(5.6, 2.2, ease(q)), lerp(5.2, 6.4, q)], to: [0, lerp(0.2, 0.75, q), 0] }),
      cast(c, q) {
        const o = ease(span(q, 0.06, 0.6));
        const up = o * (TAU / 4);
        c.add("card", at(0, -0.03, 0.5).x(-TAU / 4).size(7, 6), { pic: k.glow("#1a1020"), a: 0.55 });
        c.add("box", at(0, 0, 1.45).size(3.5, 0.05, 2.9), { pic: sheet });
        const lid = at(0, 0.03, 0).x(TAU / 4 - up);
        c.add("box", lid.to(0, 1.45, 0).size(3.5, 2.9, 0.05), { pic: sheet });
        c.add("card", lid.to(0, 1.5, 0.045).size(2.1, 2.6), { pic: page, gloss: 0.2 });
        const fold = (z: number, w: number, h: number, pic: Pic) => { const g = at(0, 0.04, z).x(-TAU / 4 * (1 - o)); c.add("card", g.to(0, h / 2, 0).size(w, h), { pic }); };
        fold(0.5, 3.2, 2.9, arch);
        fold(1.15, 2.9, 2.35, arch2);
        fold(1.8, 2.5, 1.8, arch);
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const g = at(s * (1.15 + i * 0.12), 0.04, 0.9 + i * 0.6).x(-TAU / 4 * (1 - o)); c.add("heart", g.to(0, 0.45 - i * 0.06, 0).size(0.2, 0.2, 0.05), { color: k.card.palette.bloom[i % 3], gloss: 0.2 }); }
      },
    };
  },
  ring(k) {
    const petals = [0, 1, 2].map((i) => petalPic(k.card.palette.bloom[i]));
    const fall = Array.from({ length: 26 }, () => [(k.rnd() - 0.5) * 7, k.rnd() * 8, (k.rnd() - 0.5) * 5, k.rnd() * TAU]);
    return {
      near: 1.45, back: 0.45, lamp: [2.5, 4, 4], warm: "#fff0d8", strength: 1.25, words: -0.62, when: 0.62, clear: 30,
      eye: (q, t) => ({ from: [lerp(2.8, -0.9, ease(q)), lerp(2.6, 1.35, ease(q)), lerp(5.8, 4.6, ease(q)) + Math.sin(t * 0.4) * 0.04], to: [0, lerp(0.3, 0.75, q), 0] }),
      cast(c, q, t) {
        const o = easeBack(span(q, 0.08, 0.48));
        const v: Paint = { pic: k.tex.velvet, color: mix(k.card.palette.bloom[0], "#5b0a26", 0.5), gloss: 0.1 };
        c.add("card", at(0, -0.79, 0).x(-TAU / 4).size(6), { pic: k.glow("#0a0206"), a: 0.7 });
        c.add("box", at(0, -0.4, 0).size(2, 0.75, 1.9), v);
        c.add("box", at(0, 0.01, 0).size(1.86, 0.1, 1.76), { pic: k.tex.satin, color: "#fff3ea", gloss: 0.4 });
        c.add("box", at(0, -0.03, 0).size(2.03, 0.05, 1.93), gold(k.gold));
        const lid = at(0, 0.02, -0.95).x(-o * 1.95);
        c.add("box", lid.to(0, 0.3, 0.95).size(2, 0.5, 1.9), v);
        c.add("box", lid.to(0, 0.03, 0.95).size(1.86, 0.05, 1.76), { pic: k.tex.satin, color: "#fff3ea", gloss: 0.4 });
        const r = at(0, 0.62 + ease(span(q, 0.4, 0.9)) * 0.55, 0.05).y(0.5 + q * 5 + t * 0.25).size(0.52);
        if (q > 0.12) {
          c.add("band", r, gold(k.gold));
          c.add("drop", r.to(0, 1.42, 0).size(0.62, 0.42, 0.62), { color: "#f4fbff", glass: true, gloss: 1 });
          for (let i = 0; i < 4; i++) c.add("tube", r.to(Math.cos(i * TAU / 4) * 0.2, 1.2, Math.sin(i * TAU / 4) * 0.2).size(0.028, 0.34, 0.028), gold(k.gold));
        }
        fall.forEach(([x, y, z, f], i) => c.add("sheet", at(x + Math.sin(t * 0.7 + f) * 0.3, ((y - t * 0.3 - q * 2) % 8 + 8) % 8 - 2.5, z).x(f + t * 0.6).y(f * 2 + t * 0.4).size(0.34), { pic: petals[i % 3], bend: 1.3, gloss: 0.2 }));
      },
    };
  },
  silk(k) {
    const FLAGS = [0, 1, 4, 5];
    return {
      back: 0.75, lamp: [-3, 4, 5], warm: "#ffe3c0", strength: 1.2, clear: 18, when: 0.66, words: -0.05,
      eye: (q, t) => ({ from: [lerp(-1.2, 0, ease(q)) + Math.sin(t * 0.3) * 0.08, lerp(0.5, 0, q), lerp(4.6, -6.2, ease(q))], to: [0, 0.05, lerp(-2, -14, ease(q))] }),
      cast(c, q, t) {
        for (let i = 0; i < 5; i++) {
          const s = i % 2 ? 1 : -1;
          const last = i === 4;
          const [w, h] = last ? [6.4, 6.4] : [2.7, 3.5];
          const g = last ? at(0, 0, -11.4) : at(s * (1.45 + i * 0.12), 0.1, -i * 2.3).y(-s * 0.5);
          c.add("can", g.to(-w / 2 - 0.05, -0.6, 0).size(0.045, h + 1.6, 0.045), { pic: k.tex.wood, color: "#e6cfa4" });
          c.add("sheet", g.size(w, h), { pic: last ? k.cover : k.photo(FLAGS[i]), wave: 0.1 + 0.05 * Math.sin(t * 0.5 + i), gloss: 0.35, back: last ? k.cover : k.photo(FLAGS[i]) });
        }
      },
    };
  },
  crystals(k) {
    const lit = k.glow("#ffd9a0");
    return {
      near: 1.25, back: [mix(k.card.palette.deep, "#3a1a30", 0.35), "#08040c"], lamp: [0, 0.4, 2.2], warm: "#ffe2b4", strength: 1.5, clear: 30, words: -0.64, when: 0.58,
      eye: (q, t) => ({ from: [Math.sin(q * 2.2 - 1) * 2.2, lerp(-4.2, 0.1, ease(q)), lerp(2.6, 6.2, ease(q)) + Math.sin(t * 0.3) * 0.05], to: [0, lerp(0.8, 0.35, q), 0], roll: lerp(0.3, 0, ease(q)) }),
      cast(c, q, t) {
        const spin = q * 2.4 + t * 0.12;
        thread(c, 0, 1.9, 0, 6, "#caa14f", 0.03);
        [[0.5, 1.75, 10], [1.05, 1.15, 18], [1.6, 0.45, 26], [1.2, -0.25, 20], [0.7, -0.8, 12], [0.25, -1.25, 5]].forEach(([r, y, n], tier) => {
          c.add("ring", at(0, y + 0.1, 0).x(TAU / 4).size(r), gold(k.gold));
          for (let i = 0; i < n; i++) { const a = (i / n) * TAU + spin * (tier % 2 ? 1 : -0.7); c.add("drop", at(Math.cos(a) * r, y - 0.14, Math.sin(a) * r).y(a + t * 0.5).size(0.13, 0.24, 0.13), { color: "#fff6e6", glass: true, gloss: 1 }); }
          if (tier === 1 || tier === 2) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU - spin * 0.4; const [x, z] = [Math.cos(a) * r, Math.sin(a) * r]; c.add("can", at(x, y + 0.27, z).size(0.035, 0.3, 0.035), { color: "#fff4dc", glow: 0.5 }); shine(c, x, y + 0.5, z, 0.62 + Math.sin(t * 5 + i * 2) * 0.03, lit, 0.9); }
        });
      },
    };
  },
  skylamps(k) {
    const lit = k.glow("#ff9a3c");
    const paper = (() => { const [c, x] = canvas(256, 256); x.fillStyle = vgrad(x, 0, 256, [[0, "#c2451a"], [0.55, "#ff9b3d"], [1, "#fff0b4"]]); x.fillRect(0, 0, 256, 256); if (k.tex.paper) { x.globalCompositeOperation = "multiply"; x.globalAlpha = 0.5; x.drawImage(k.tex.paper, 0, 0, 256, 256); } return c; })();
    const all = Array.from({ length: 46 }, (_, i) => ({ x: (k.rnd() - 0.5) * (i < 12 ? 4 : 13), y: k.rnd() * 13 - 8, z: 1 - k.rnd() * 15, s: 0.22 + k.rnd() * 0.2, f: k.rnd() * TAU }));
    return {
      back: ["#070513", "#3a1420"], lamp: [0, -3, 4], warm: "#ffb469", strength: 0.9, clear: 20, when: 0.55,
      eye: (q, t) => ({ from: [Math.sin(q * 2) * 0.7, lerp(-1.5, 1.5, q), lerp(6, 2.2, ease(q))], to: [0, lerp(0.5, 2.6, q) + Math.sin(t * 0.2) * 0.1, -6] }),
      cast(c, q, t) {
        for (const l of all) {
          const y = l.y + q * 6.5 + t * 0.1;
          const x = l.x + Math.sin(t * 0.35 + l.f) * 0.2;
          c.add("lantern", at(x, y, l.z).z(Math.sin(t * 0.5 + l.f) * 0.07).y(l.f).size(l.s, l.s * 1.3, l.s), { pic: paper, glow: 1.05, gloss: 0.1 });
          shine(c, x, y - l.s * 0.4, l.z + 0.02, l.s * 5.5, lit, 0.42 + 0.07 * Math.sin(t * 4 + l.f));
        }
      },
    };
  },
  deck(k) {
    const n = 18;
    const faces = Array.from({ length: 6 }, (_, i) => facePic(k, i));
    const back = backPic(k.card.palette.bloom[0], k.gold);
    return {
      back: [mix(k.card.palette.deep, "#0c5a3a", 0.4), mix(k.card.palette.deep, "#000000", 0.6)], lamp: [-2, 4, 5], warm: "#fff2dc", clear: 30, words: -0.68, when: 0.68,
      eye: (q, t) => ({ from: [Math.sin(q * 3 - 1.4) * 2.4, lerp(1.6, 0.2, q), 6.2 + Math.sin(t * 0.3) * 0.05], to: [0, 0.1, 0] }),
      cast(c, q, t) {
        for (let i = 0; i < n; i++) {
          const f = i / (n - 1);
          const e = ease(span(q, 0.42 + f * 0.16, 0.66 + f * 0.16));
          const a = f * TAU * 1.5 + q * 5;
          const fly = [Math.cos(a) * 1.9, (f - 0.5) * 6.4 + Math.sin(t * 0.6 + i) * 0.06, Math.sin(a) * 1.9];
          const fan = (f - 0.5) * 1.9;
          const g = at(lerp(fly[0], Math.sin(fan) * 2.3, e), lerp(fly[1], Math.cos(fan) * 2.3 - 1.9, e), lerp(fly[2], i * 0.03, e)).z(-fan * e).y((1 - e) * (a * 2 + f * 9));
          c.add("sheet", g.size(1.06, 1.49), { pic: faces[i % 6], back, bend: (1 - e) * 0.5, gloss: 0.45 });
        }
      },
    };
  },
  burst(k) {
    const tones = [...k.card.palette.bloom, k.card.palette.sky[0], k.card.palette.sky[2], "#ffd21f"];
    const puffs = tones.map((t, i) => { const src = k.tex[i % 2 ? "powder1" : "powder2"]; const [c, x] = canvas(420, 420); if (src) { x.drawImage(src, 0, 0, 420, 420); x.globalCompositeOperation = "source-in"; } x.fillStyle = t; if (src) x.fillRect(0, 0, 420, 420); else x.drawImage(blob(t), 0, 0, 420, 420); return c; });
    const bits = Array.from({ length: 54 }, (_, i) => { const a = k.rnd() * TAU; return { a, r: 0.5 + k.rnd() * 3.2, z: -6 + k.rnd() * 9, s: 1.3 + k.rnd() * 2, n: i % puffs.length, w: k.rnd() * 0.25 }; });
    return {
      back: ["#ffffff", mix(k.card.palette.sky[2], "#ffffff", 0.6)], lamp: [0, 3, 6], warm: "#ffffff", clear: 40, when: 0.5,
      eye: (q) => ({ from: [0, 0, lerp(6.5, 4.6, q)], to: [0, 0, -5], roll: q * 0.5 - 0.25 }),
      cast(c, q, t) {
        for (let i = 0; i < 4; i++) { const e = easeOut(span(q, 0.12 + i * 0.05, 0.85)); const a = i * (TAU / 4) + 0.7; c.add("sheet", at(Math.cos(a) * e * 2.1, Math.sin(a) * e * 2.9, lerp(-5, 0.4, e)).z(a + e * 2 - 2.4).y((1 - e) * 4).size(1.5), { pic: print(k.photo(i)), bend: 0.3, back: null }); }
        for (const b of bits) { const e = easeOut(span(q, b.w, 0.55 + b.w)); c.add("card", at(Math.cos(b.a) * b.r * e * 1.25, Math.sin(b.a) * b.r * e * 1.5, b.z * e - (1 - e) * 5).z(b.a + e * 1.3 + t * 0.04).size(b.s * (0.3 + e)), { pic: puffs[b.n], a: 0.88 * (1 - span(q, 0.75, 1.5)), glow: 0.55 }); }
      },
    };
  },
  moon(k) {
    const m = moonPic();
    const halo = k.glow("#cfd8ff");
    const dots = Array.from({ length: 90 }, () => [(k.rnd() - 0.5) * 26, (k.rnd() - 0.5) * 30, -9 - k.rnd() * 6, 0.05 + k.rnd() * 0.16]);
    const hang = Array.from({ length: 11 }, (_, i) => [((i * 0.618) % 1 - 0.5) * 6.4, 0.5 + k.rnd() * 2.6, (k.rnd() - 0.5) * 4, 0.13 + k.rnd() * 0.15]);
    return {
      near: 1.35, back: ["#04040d", mix(k.card.palette.deep, "#1a1c3c", 0.5)], lamp: [-7, 2, 3.4], warm: "#fff6e2", strength: 1.9, dim: 0.002, clear: 40, words: -0.55, when: 0.55,
      eye: (q, t) => ({ from: [lerp(-4.6, 4.9, ease(q)), lerp(-0.6, 0.3, q), lerp(4, 3.2, ease(q)) + Math.sin(t * 0.3) * 0.05], to: [0, 0.35, 0] }),
      cast(c, q, t) {
        dots.forEach(([x, y, z, s], i) => shine(c, x, y, z, s * (1.2 + Math.sin(t * 2 + i) * 0.4), halo));
        c.add("ball", at(0, 0.55, 0).y(0.6 + q * 1.1 + t * 0.02).z(0.15).size(1.5), { pic: m, gloss: 0 });
        hang.forEach(([x, y, z, s], i) => { thread(c, x, y + s, z, 8, "#a9976a", 0.005); c.add("star", at(x, y + Math.sin(t * 0.6 + i) * 0.04, z).y(t * 0.5 + i + q * 3).size(s), gold(k.gold)); });
      },
    };
  },
  baubles(k) {
    const tone = ["#b3122c", "#d9a441", "#c9d2da", "#1f5b3c", "#b3122c", "#d9a441", "#c9d2da"];
    const lit = ["#ffdf9c", "#ffb0a0", "#fff4d8"].map(k.glow);
    const bok = Array.from({ length: 34 }, () => [(k.rnd() - 0.5) * 15, (k.rnd() - 0.5) * 20, -5 - k.rnd() * 4, 0.5 + k.rnd() * 1.1]);
    return {
      near: 1.2, back: [mix(k.card.palette.deep, "#0b2018", 0.5), "#060a08"], lamp: [-3, 4, 5], warm: "#fff0d0", strength: 1.25, clear: 30, words: -0.62, when: 0.6,
      eye: (q, t) => ({ from: [lerp(-2.4, 0.5, ease(q)), lerp(1.5, 0, ease(q)), lerp(2.7, 6.4, ease(q))], to: [lerp(-0.9, 0, ease(q)), 0.35 + Math.sin(t * 0.3) * 0.03, 0] }),
      cast(c, q, t) {
        bok.forEach(([x, y, z, s], i) => shine(c, x, y, z, s * (1 + Math.sin(t * 1.4 + i * 3) * 0.14), lit[i % 3], 0.6));
        [[-0.95, 0.75, 0.6, 0.72], [0.95, 1.15, 0.1, 0.6], [0.15, -0.15, 1, 0.5], [-1.8, 1.9, -1, 0.5], [1.9, -0.05, -0.8, 0.55], [-1.7, -0.5, -0.6, 0.42], [0.2, 2.5, -0.9, 0.56]].forEach(([x, y, z, s], i) => {
          const g = at(x, y + s * 4, z).z(Math.sin(t * 0.7 + i) * 0.035 + Math.sin(q * 9 + i) * 0.05);
          const b = g.to(0, -s * 4, 0);
          c.add("tube", g.to(0, 0, 0).size(0.007, s * 7, 0.007), { color: "#d8c48c" });
          c.add("ball", b.y(q * 4 + t * 0.2 + i * 2).size(s), i === 0 || i === 2 ? { pic: k.photo(i, 2), gloss: 0.9 } : { color: tone[i], metal: 0.9, gloss: 0.95 });
          c.add("can", b.to(0, s * 1.05, 0).size(s * 0.17, s * 0.2, s * 0.17), gold(k.gold));
          c.add("ring", b.to(0, s * 1.24, 0).size(s * 0.1), gold(k.gold));
        });
      },
    };
  },
  city(k) {
    const w = [1, 2, 3, 4].map(windowsPic);
    const sparks = k.card.palette.bloom.concat([k.gold]).map((c) => k.glow(mix(c, "#ffffff", 0.35)));
    const blocks = Array.from({ length: 60 }, (_, i) => { const s = i % 2 ? 1 : -1; const row = Math.floor(i / 4); return { x: s * (1.75 + (Math.floor(i / 2) % 2) * 1.7 + k.rnd() * 0.3), z: 3 - row * 1.75, h: 2 + k.rnd() * 5.5 + (Math.floor(i / 2) % 2) * 1.5, n: i % 4 }; });
    const bangs = Array.from({ length: 6 }, () => [(k.rnd() - 0.5) * 6, 2.4 + k.rnd() * 5, -24 - k.rnd() * 3, k.rnd()]);
    return {
      back: ["#03040f", mix(k.card.palette.sky[1], "#1a1030", 0.6)], lamp: [0, 9, 2], warm: "#bcd0ff", strength: 0.5, clear: 22, when: 0.6, words: 0.05,
      eye: (q, t) => ({ from: [Math.sin(q * 4) * 0.5, lerp(4.4, 1.1, ease(span(q, 0, 0.55))) + ease(span(q, 0.6, 1)) * 2.6, lerp(7, -12.5, ease(q))], to: [0, lerp(0.2, 3.4, ease(q)) + Math.sin(t * 0.3) * 0.05, lerp(-6, -26, ease(q))], roll: Math.sin(q * 4) * 0.06 }),
      cast(c, q, t) {
        c.add("sheet", at(0, 0, -10).x(-TAU / 4).size(4, 40), { color: "#14151f", gloss: 0.8 });
        for (let i = 0; i < 26; i++) for (const s of [-1, 1]) shine(c, s * 0.3, 0.06, ((i * 1.6 + s * t * 2) % 40 + 40) % 40 - 30, 0.2, sparks[s > 0 ? 3 : 0], 0.9);
        for (const b of blocks) c.add("box", at(b.x, b.h / 2, b.z).size(1.45, b.h, 1.5), { pic: w[b.n], tile: [1, Math.max(1, Math.round(b.h / 3))], glow: 0.85, gloss: 0.7 });
        bangs.forEach(([x, y, z, f], n) => { const e = (q * 2.2 + t * 0.16 + f) % 1; for (let i = 0; i < 26; i++) { const a = i * 2.4; const v = Math.acos(1 - (2 * (i + 0.5)) / 26); const r = easeOut(e) * 3.4; shine(c, x + Math.sin(v) * Math.cos(a) * r, y + Math.cos(v) * r - e * e * 0.7, z + Math.sin(v) * Math.sin(a) * r, 0.75 * (1 - e * 0.5), sparks[(n + (i % 2)) % 4], (1 - e) * ease(span(q, 0.3, 0.5))); } });
      },
    };
  },
  bells() {
    const f = ["#f08a12", "#ffc21f"].map((c, i) => marigold(c, i + 5));
    const rows = [[0, 0.1, 1.4, 0.62], [-1.5, 0.5, -0.4, 0.52], [1.5, 0.5, -0.4, 0.52], [-0.75, 1.3, -2, 0.44], [0.75, 1.3, -2, 0.44]];
    return {
      near: 1.2, back: 0.28, lamp: [-3, 4, 5], warm: "#ffdfa8", strength: 1.3, clear: 24, words: -0.66, when: 0.6,
      eye: (q, t) => ({ from: [lerp(2.5, 0, ease(q)), lerp(-1.9, 0.1, ease(q)), lerp(3.3, 6.6, ease(q)) + Math.sin(t * 0.3) * 0.04], to: [0, 0.75, 0] }),
      cast(c, q, t) {
        rows.forEach(([x, y, z, s], i) => {
          const swing = Math.sin(t * 1.7 + i * 1.1) * 0.06 + Math.sin(q * 16 + i) * 0.28 * (1 - q * 0.7);
          const g = at(x, y + 3.6, z).z(swing);
          c.add("tube", g.to(0, -0.95, 0).size(0.028, 1.9, 0.028), { ...BRASS, color: "#b8862f" });
          c.add("bell", g.to(0, -3.6 + s * 1.2, 0).size(s), BRASS);
          c.add("ball", g.to(Math.sin(t * 1.7 + i) * 0.05, -3.6 + s * 1.12, 0).size(s * 0.17), { ...BRASS, color: "#9c6b22" });
        });
        for (let r = 0; r < 2; r++) for (let i = 0; i < 17; i++) { const u = (i / 16) * 2 - 1; c.add("card", at(u * 3.1, 3.5 - r * 0.5 + u * u * 0.9 - 0.8 + Math.sin(t + i) * 0.01, 1.2 - r).z(i * 2).size(0.5), { pic: f[(i + r) % 2] }); }
      },
    };
  },
  key(k) {
    const wood: Paint = { pic: k.tex.wood, color: "#c98f5a", gloss: 0.35 };
    const wall = pale(k.tex.paper, "#efe3cd", 0.35);
    return {
      back: 0.9, lamp: [-2.5, 3.5, 5], warm: "#ffe4ba", strength: 1.25, clear: 30, when: 0.7, words: 0,
      eye: (q, t) => ({ from: [lerp(-2.2, 0, ease(span(q, 0, 0.5))), lerp(1, 0.1, ease(q)), lerp(4.2, 3, ease(span(q, 0, 0.5))) + ease(span(q, 0.5, 1)) * 2.4], to: [0, Math.sin(t * 0.3) * 0.02, -1] }),
      cast(c, q) {
        const o = ease(span(q, 0.58, 0.95)) * 1.75;
        for (const s of [-1, 1]) { c.add("card", at(s * 8.4, 0, -0.66).size(12, 14), { pic: wall, gloss: 0.1 }); c.add("box", at(s * 2.52, 0, -0.55).size(0.24, 9.4, 0.3), { ...wood, color: "#8a5a34" }); }
        c.add("card", at(0, 0.1, -5).size(13), { pic: k.end, glow: 1 });
        for (const s of [-1, 1]) {
          const g = at(s * 2.4, 0, -0.6).y(s * o);
          c.add("box", g.to(-s * 1.2, 0, 0).size(2.4, 9, 0.18), wood);
          for (const y of [-2.5, 0.05, 2.6]) { c.add("box", g.to(-s * 1.2, y, 0.1).size(1.7, 1.9, 0.07), wood); c.add("box", g.to(-s * 1.2, y, 0.15).size(1.3, 1.5, 0.05), { ...wood, color: "#e0aa74" }); }
        }
        const plate = at(2.4, 0, -0.6).y(o).to(-2.15, 0, 0.13);
        c.add("can", plate.x(TAU / 4).size(0.26, 0.05, 0.4), BRASS);
        c.add("can", plate.to(0, 0, 0.03).x(TAU / 4).size(0.05, 0.02, 0.05), { color: "#120a04" });
        const go = ease(span(q, 0.05, 0.36));
        const key = plate.to(lerp(-0.7, 0, go), lerp(0.5, 0, go), lerp(2.1, 0.62, go)).z(-ease(span(q, 0.38, 0.54)) * (TAU / 4) + (1 - go) * 0.6).y((1 - go) * 1.1);
        c.add("tube", key.x(TAU / 4).size(0.032, 0.95, 0.032), BRASS);
        c.add("ring", key.to(0, 0, 0.66).y(TAU / 4).size(0.2), BRASS);
        c.add("ring", key.to(0, 0.12, 0.72).y(TAU / 4).size(0.08), BRASS);
        c.add("ring", key.to(0, -0.12, 0.72).y(TAU / 4).size(0.08), BRASS);
        c.add("can", key.to(0, 0, 0.42).x(TAU / 4).size(0.055, 0.05, 0.055), BRASS);
        for (const [z, h] of [[-0.42, 0.17], [-0.32, 0.12]]) c.add("box", key.to(0, -h / 2 - 0.02, z).size(0.035, h, 0.06), BRASS);
      },
    };
  },
  mobile(k) {
    const puff = ["cloud1", "cloud2"].map((n) => whiteCloud(k.tex[n]));
    const oak = pale(k.tex.wood, "#dcb27c", 0.55);
    const soft = k.card.palette.bloom.map((b) => mix(b, "#ffffff", 0.15));
    return {
      near: 1.15, back: [mix(k.card.palette.sky[0], "#ffffff", 0.35), mix(k.card.palette.sky[2], "#ffffff", 0.3)], lamp: [-3, 5, 5], warm: "#fff3e2", strength: 1.1, clear: 30, words: -0.66, when: 0.58,
      eye: (q, t) => ({ from: [0, lerp(-3.6, 0.1, ease(q)), lerp(2.4, 6.6, ease(q))], to: [0, lerp(1.6, 0.55, ease(q)) + Math.sin(t * 0.3) * 0.03, 0], roll: lerp(-0.3, 0, ease(q)) }),
      cast(c, q, t) {
        const spin = q * 3.4 + t * 0.2;
        for (let i = 0; i < 6; i++) { const s = puff[i % 2]; if (s) c.add("card", at((i % 2 ? 1 : -1) * (1.5 + i * 0.5), 3 - i * 1.3 + Math.sin(t * 0.2 + i) * 0.1, -4 - i * 0.4).size(4.5), { pic: s, a: 0.9, glow: 1 }); }
        thread(c, 0, 2.5, 0, 7, "#e9dcc4", 0.02);
        c.add("ring", at(0, 2.45, 0).x(TAU / 4).size(1.45, 1.45, 1.45), { pic: oak, gloss: 0.35 });
        for (const a of [0, TAU / 4]) c.add("tube", at(0, 2.45, 0).y(a + spin).z(TAU / 4).size(0.05, 2.9, 0.05), { pic: oak });
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU + spin;
          const [x, z] = [Math.cos(a) * 1.45, Math.sin(a) * 1.45];
          const y = [0.9, 0.2, 1.2, -0.1][i % 4] + Math.sin(t * 0.8 + i) * 0.05;
          thread(c, x, y + 0.3, z, 2.45, "#f6efe0", 0.007);
          const g = at(x, y, z).y(t * 0.4 + i + q * 2);
          if (i % 4 === 0) c.add("star", g.size(0.42), { color: "#ffd166", gloss: 0.45 });
          else if (i % 4 === 1) c.add("heart", g.size(0.36), { color: soft[0], gloss: 0.45 });
          else if (i % 4 === 2) { c.add("can", g.x(TAU / 4).size(0.44, 0.07, 0.44), { color: "#fffaf0", gloss: 0.3 }); for (const s of [0, Math.PI]) c.add("card", g.y(s).to(0, 0, 0.05).size(0.78), { pic: roundPic(k.photo(i)) }); }
          else { c.add("ball", g.size(0.26), { color: soft[i % 3], gloss: 0.5 }); c.add("ball", at(x, y - 0.36, z).size(0.14), { color: "#fffaf0", gloss: 0.5 }); }
        }
      },
    };
  },
  cubes(k) {
    const name = (k.card.text.title.split(/[\s,&]+/).filter((w) => /^\p{L}{2,}/u.test(w)).at(-1) ?? k.card.text.monogram).toUpperCase().slice(0, 8);
    const tones = ["#c8553d", "#3d7a8c", "#b5601a", "#5b8c5a", "#a35c8f"];
    const oak = pale(k.tex.wood, "#d9b482", 0.5);
    const all = Array.from(name).map((ch, i) => letterPic(ch, tones[i % 5], k.tex.wood));
    const per = all.length > 4 ? Math.ceil(all.length / 2) : all.length;
    return {
      back: [mix(k.card.palette.sky[0], "#fff8ee", 0.55), mix(k.card.palette.sky[2], "#f1dcc4", 0.5)], lamp: [-3, 5, 4], warm: "#fff0d8", strength: 1.15, clear: 30, near: 1.2, words: -0.64, when: 0.66,
      eye: (q, t) => ({ from: [lerp(3.4, 0.5, ease(q)), lerp(3.4, 1.1, ease(q)), lerp(4.4, 6.3, ease(q)) + Math.sin(t * 0.3) * 0.04], to: [0, lerp(0.1, 0.5, q), 0] }),
      cast(c, q, t) {
        c.add("sheet", at(0, -0.5, 0).x(-TAU / 4).size(60), { pic: oak, tile: [11, 11], gloss: 0.2 });
        const put = (g: At, x: number, y: number, p: Pic, i: number) => {
          const e = span(q, 0.03 + i * 0.055, 0.34 + i * 0.055);
          const hop = Math.abs(Math.cos(e * Math.PI * 2.5)) * (1 - e) * 2;
          const r = (1 - easeOut(e)) * 5;
          c.add("card", at(x, -0.49, 0.05).x(-TAU / 4).size(1.7), { pic: k.glow("#3a2010"), a: 0.45 * e });
          c.add("box", g.to(x + (1 - ease(e)) * (i % 2 ? 4 : -4), y + (1 - e) * 5 + hop, 0).x(r).z(r * 0.7).y((i % 2 ? 0.14 : -0.12) + r * 0.3).size(0.94), { pic: p, gloss: 0.3 });
        };
        all.forEach((p, i) => { const row = Math.floor(i / per); const count = row ? all.length - per : per; put(at(), ((i % per) - (count - 1) / 2) * 1.02, row ? 0 : all.length > per ? 0.97 : 0, p, i); });
        [0, 1].forEach((i) => { const s = i ? 1 : -1; c.add("box", at(s * 2.3, 0.1, -1.6).y(s * -0.5 + Math.sin(t * 0.3) * 0.02).size(1.25), { pic: print(k.photo(i), 0.05, "#f5e3c6"), gloss: 0.3, a: 1 }); });
      },
    };
  },
  book(k) {
    const pages = Array.from({ length: 6 }, (_, i) => { const [c, x] = canvas(600, 760); x.fillStyle = "#f6f0e2"; x.fillRect(0, 0, 600, 760); if (k.tex.paper) { x.globalAlpha = 0.4; x.drawImage(k.tex.paper, 0, 0, 760, 760); x.globalAlpha = 1; } const p = k.photo(i, 0.8); x.fillStyle = "#fff"; x.shadowColor = "rgba(0,0,0,.4)"; x.shadowBlur = 16; x.shadowOffsetY = 5; x.fillRect(66, 76, 468, 590); x.shadowColor = "transparent"; x.drawImage(p, 84, 94, 432, 540); return c; });
    const cover: Paint = { pic: k.tex.velvet, color: mix(k.card.palette.deep, "#4a2c20", 0.45), gloss: 0.2 };
    return {
      near: 1.25, back: [mix(k.card.palette.deep, "#57483c", 0.5), "#15100c"], lamp: [-2.5, 5, 4], warm: "#ffe9c8", strength: 1.3, clear: 30, words: -0.68, when: 0.68,
      eye: (q, t) => ({ from: [lerp(-2, 0.2, ease(q)), lerp(4.6, 5.3, q), lerp(4.4, 3.6, ease(q)) + Math.sin(t * 0.3) * 0.03], to: [0, 0, lerp(0.1, 0.35, q)], zoom: 1.08 }),
      cast(c, q) {
        c.add("sheet", at(0, -0.24, 0).x(-TAU / 4).size(54), { pic: k.tex.wood, tile: [6, 6], color: "#a07048", gloss: 0.3 });
        c.add("card", at(0, -0.22, 0.1).x(-TAU / 4).size(7, 5.6), { pic: k.glow("#050202"), a: 0.8 });
        const open = ease(span(q, 0.02, 0.24));
        c.add("box", at(1.08, -0.16, 0).size(2.2, 0.07, 2.8), cover);
        const lid = at(0, -0.12, 0).z(open * Math.PI);
        c.add("box", lid.to(1.08, open < 0.5 ? 0.22 : 0.02, 0).size(2.2, 0.06, 2.8), cover);
        c.add("card", lid.to(1.08, 0.26, 0).x(-TAU / 4).size(1.2), { pic: k.glow(k.gold), a: 0.25 * (1 - open) });
        c.add("box", at(1.03, -0.05, 0).size(2.05, 0.14, 2.62), { pic: k.tex.paper, color: "#efe6d2" });
        c.add("card", at(1.02, 0.024, 0).x(-TAU / 4).size(2.02, 2.56), { pic: pages[0], gloss: 0.18 });
        if (open > 0.5) c.add("box", at(-1.03, -0.07, 0).size(2.05, 0.1, 2.62), { pic: k.tex.paper, color: "#efe6d2" });
        for (let i = 0; i < 5; i++) {
          const e = ease(span(q, 0.2 + i * 0.13, 0.42 + i * 0.13));
          const g = at(0, 0.028 + (e > 0.5 ? i : 5 - i) * 0.006, 0).z(e * Math.PI).to(1.02, 0, 0).x(-TAU / 4);
          c.add("sheet", g.size(2.02, 2.56), { pic: pages[i], back: pages[i + 1], bend: -Math.sin(e * Math.PI) * 1.1, gloss: 0.18 });
        }
      },
    };
  },
  water(k) {
    const flame = k.glow("#ffc27a");
    const all = Array.from({ length: 22 }, (_, i) => [(k.rnd() - 0.5) * (4 + i * 0.3), 2.5 - i * 0.62 - k.rnd() * 0.5, k.rnd() * TAU]);
    const frame = print(k.photo(0, 0.8), 0.07, "#f4f1ea");
    return {
      near: 1.6, back: 0.6, lamp: [0, 3, 5], warm: "#ffe9cf", strength: 0.9, clear: 14, words: -0.74, when: 0.5,
      eye: (q, t) => ({ from: [Math.sin(t * 0.12) * 0.08, lerp(1.9, 0.95, ease(q)), lerp(6.8, 4.9, ease(q))], to: [0, lerp(0.3, 0.75, ease(q)), -3] }),
      cast(c, q, t) {
        const bob = Math.sin(t * 0.5) * 0.02;
        for (const s of [1, -1]) {
          const a = s > 0 ? 1 : 0.32;
          c.add("box", at(0, s * (1.35 + bob), -2.2).y(Math.sin(t * 0.2) * 0.03 + lerp(0.35, 0, ease(q))).size(1.95, s * 2.44, 0.07), { pic: frame, a, gloss: 0.25 });
          all.forEach(([x, z, f], i) => {
            const y = Math.sin(t * 0.7 + f) * 0.012;
            const xx = x + Math.sin(t * 0.1 + f) * 0.25;
            if (Math.abs(xx) < 1.1 && z < -1.4 && z > -3) return;
            c.add("can", at(xx, s * (0.07 + y), z).size(0.11, 0.13, 0.11), { color: "#fff3da", glow: 0.55, a });
            shine(c, xx, s * (0.2 + y), z + 0.02, 0.62 + Math.sin(t * 5 + i) * 0.03, flame, a * 0.9);
          });
        }
        c.add("sheet", at(0, 0, -6).x(-TAU / 4).size(90, 26), { color: mix(k.card.palette.deep, "#16242e", 0.5), a: 0.6, gloss: 0.9 });
      },
    };
  },
  balloons(k) {
    const tones = [...k.card.palette.bloom, "#f7c948", "#3fb6c9", k.card.palette.bloom[0]];
    const all = Array.from({ length: 17 }, (_, i) => ({ x: ((i * 0.618) % 1 - 0.5) * 7, y: -4.5 - k.rnd() * 7, z: 1.3 - k.rnd() * 7, s: 0.55 + k.rnd() * 0.3, f: k.rnd() * TAU }));
    return {
      back: 0.95, lamp: [-3, 5, 6], warm: "#fff8ec", strength: 1.2, clear: 30, when: 0.55,
      eye: (q, t) => ({ from: [Math.sin(q * 3) * 0.7, lerp(-0.6, 0.5, q), 6.5], to: [0, lerp(0, 0.5, q) + Math.sin(t * 0.3) * 0.04, 0] }),
      cast(c, q, t) {
        all.forEach((b, i) => {
          const y = b.y + q * 12.5 + Math.sin(t * 0.9 + b.f) * 0.09;
          const g = at(b.x + Math.sin(t * 0.5 + b.f) * 0.12, y, b.z).z(Math.sin(t * 0.7 + b.f) * 0.07).y(b.f + q * 2);
          c.add("balloon", g.size(b.s), i % 5 === 2 ? { pic: k.photo(i, 1.6), gloss: 0.85 } : { color: tones[i % 6], gloss: 0.95, metal: 0.12 });
          c.add("tube", g.to(0, -b.s * 1.34 - 1.1, 0).size(0.007, 2.2, 0.007), { color: "#f3ead8" });
        });
      },
    };
  },
  vinyl(k) {
    const disc = roundPic(recordPic(k));
    const sleeve = k.photo(0);
    const neon = k.glow(k.card.palette.bloom[0]);
    return {
      near: 1.12, back: [mix(k.card.palette.deep, "#2a1030", 0.4), "#0a0510"], lamp: [3, 4, 4], warm: mix(k.card.palette.bloom[0], "#fff0e0", 0.6), strength: 1.35, clear: 30, words: -0.66, when: 0.62,
      eye: (q, t) => ({ from: [lerp(-3.4, 1.2, ease(q)), lerp(0.4, 1.3, q), lerp(4.6, 5.6, ease(q)) + Math.sin(t * 0.3) * 0.05], to: [0, 0.35, 0] }),
      cast(c, q, t) {
        const o = ease(span(q, 0.12, 0.6));
        for (const s of [-1, 1]) shine(c, s * 2.6, 1.4, -3, 7, neon, 0.5);
        const g = at(-0.55 * o, 0.45, 0).y(lerp(0.5, -0.1, ease(q)));
        for (const y of [0, Math.PI]) c.add("card", g.to(1.75 * o, 0, 0).y(y).to(0, 0, 0.012).z((t * 1.7 + q * 8) * (y ? 1 : -1)).size(2.5), { pic: disc, gloss: 0.75 });
        c.add("box", g.to(0, 0, 0.06).size(2.62, 2.62, 0.02), { pic: sleeve, gloss: 0.45 });
        c.add("box", g.to(0, 0, -0.06).size(2.62, 2.62, 0.02), { color: "#1a1418", gloss: 0.3 });
        c.add("sheet", at(0, -0.9, 0).x(-TAU / 4).size(70), { color: "#150d18", gloss: 0.45 });
        c.add("card", at(0, -0.89, 0.2).x(-TAU / 4).size(5.5, 3), { pic: k.glow("#000000"), a: 0.8 });
      },
    };
  },
  heart(k) {
    const p = ["#a8102e", "#cf2a4c", "#7d0820"].map(petalPic);
    const all = Array.from({ length: 84 }, (_, i) => { const a = (i / 84) * TAU; return { hx: (16 * Math.sin(a) ** 3) / 17, hy: (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17 + 0.12, x: (k.rnd() - 0.5) * 8, y: (k.rnd() - 0.5) * 13, z: k.rnd() * 7 - 3, f: k.rnd() * TAU, r: 0.9 + k.rnd() * 0.2 }; });
    return {
      near: 1.25, back: ["#fdf3ee", "#eec3bd"], lamp: [-3, 4, 5], warm: "#ffe6da", strength: 1.3, clear: 30, words: -0.68, when: 0.6,
      eye: (q, t) => ({ from: [Math.sin(q * 3.6 - 1.9) * 2.6, 0.2, lerp(4.6, 6.2, q) + Math.sin(t * 0.3) * 0.04], to: [0, 0.25, 0] }),
      cast(c, q, t) {
        const e0 = ease(span(q, 0.25, 0.6));
        const beat = 1 + 0.035 * Math.max(0, Math.sin(t * 2.4)) ** 6;
        c.add("heart", at(0, 0.45, 0).y((1 - e0) * 3 + Math.sin(t * 0.4) * 0.12).size(1.02 * (0.2 + 0.8 * e0) * beat), { color: "#b0122f", gloss: 0.9, metal: 0.1, a: e0 > 0.02 ? 1 : 0 });
        all.forEach((b, i) => { const e = ease(span(q, 0.1 + (i % 17) * 0.02, 0.5 + (i % 17) * 0.02)); const s = 1.62 * b.r; c.add("sheet", at(lerp(b.x, b.hx * s, e), lerp(b.y, b.hy * s + 0.42, e) + Math.sin(t * 0.8 + b.f) * 0.03, lerp(b.z, Math.sin(b.f) * 0.2, e)).z(b.f + t * 0.1).x(0.5 + (1 - e) * (b.f + t * 0.5)).y(b.f).size(0.42), { pic: p[i % 3], bend: 1.4, gloss: 0.25, back: p[(i + 1) % 3] }); });
      },
    };
  },
  frames(k) {
    const tones = [k.card.palette.bloom[0], k.card.palette.bloom[1], "#ffffff", k.card.palette.bloom[2]];
    const halo = tones.map((c) => k.glow(mix(c, "#ffffff", 0.2)));
    return {
      back: ["#020206", "#07060f"], lamp: [0, 3, 2], warm: "#dfe6ff", strength: 0.6, clear: 15, when: 0.62,
      eye: (q, t) => ({ from: [Math.sin(q * 5) * 0.3, Math.cos(q * 4) * 0.2, lerp(3.5, -17, ease(q))], to: [0, 0, lerp(-6, -28, ease(q))], roll: q * 1.1 - 1.1 + Math.sin(t * 0.2) * 0.02 }),
      cast(c, q, t) {
        c.add("card", at(0, 0, -25.5).z(q * 1.1 - 1.1).size(21), { pic: k.end, glow: 0.9 });
        for (let i = 0; i < 15; i++) {
          const g = at(0, 0, -i * 1.45).z(i * 0.14 + q * 0.5);
          const [w, h] = [1.75, 1.75];
          const on = 0.75 + 0.5 * Math.max(0, Math.sin(t * 2.2 - i * 0.7));
          for (let s = 0; s < 4; s++) { const b = g.z(s * (TAU / 4)).to(w, 0, 0); c.add("box", b.size(0.05, h * 2 + 0.05, 0.05), { color: tones[i % 4], glow: 1 + on * 0.5 }); c.add("card", b.size(0.7, h * 2.5), { pic: halo[i % 4], a: 0.5 * on, glow: 1 }); }
          if (i % 3 === 1) { const s = i % 2 ? 1 : -1; c.add("card", at(s * 1.15, 0, -i * 1.45 - 0.7).y(-s * 0.9).size(1.25, 1.6), { pic: k.photo(i, 0.8), glow: 0.8 }); }
        }
      },
    };
  },
  caps(k) {
    const all = Array.from({ length: 11 }, (_, i) => ({ x: ((i * 0.618) % 1 - 0.5) * 5.6, z: 1.2 - k.rnd() * 5, v: 0.8 + k.rnd() * 0.35, w: k.rnd() * 0.22, f: k.rnd() * TAU, s: 0.62 + k.rnd() * 0.22 }));
    const cloth: Paint = { pic: k.tex.velvet, color: mix(k.card.palette.deep, "#23233a", 0.6), gloss: 0.25 };
    return {
      near: 1.15, back: ["#6fa9dc", "#f6e7cc"], lamp: [-3, 6, 5], warm: "#fff2da", strength: 1.35, clear: 30, when: 0.58, words: -0.3,
      eye: (q, t) => ({ from: [Math.sin(q * 2.4 - 1) * 1.2, lerp(-2.6, -0.5, ease(q)), 6.4], to: [0, lerp(1, 0.9, q) + Math.sin(t * 0.3) * 0.03, 0] }),
      cast(c, q, t) {
        for (const b of all) {
          const p = clamp((q * 1.12 - b.w) / 0.95);
          const y = -4.6 + (4 * (p * 0.72) * (1 - p * 0.72)) * 7.4 * b.v;
          const g = at(b.x * (0.6 + p * 0.5), y + Math.sin(t * 0.7 + b.f) * 0.06, b.z).x(0.5 + p * 5 + b.f * 0.3 + Math.sin(t * 0.4 + b.f) * 0.08).y(b.f + p * 3).z(Math.sin(b.f) * 0.4);
          c.add("box", g.to(0, 0.2 * b.s, 0).size(2 * b.s, 0.05, 2 * b.s), cloth);
          c.add("can", g.size(0.56 * b.s, 0.4 * b.s, 0.56 * b.s), cloth);
          c.add("ball", g.to(0, 0.25 * b.s, 0).size(0.05), gold(k.gold));
          const tip = g.to(0.95 * b.s, 0.24 * b.s, 0.2);
          c.add("tube", g.to(0.48 * b.s, 0.25 * b.s, 0.1).y(-0.2).z(TAU / 4).size(0.014, 0.98 * b.s, 0.014), gold(k.gold));
          c.add("tube", tip.to(0.03, -0.3 * b.s, 0).size(0.04, 0.55 * b.s, 0.04), { color: k.gold, gloss: 0.4 });
        }
      },
    };
  },
  ...FEST,
};

/* ---------- putting one on ---------- */
export type Showing = { draw: (ctx: Ctx, W: number, H: number, k: number, t: number) => void };

export async function buildMoment(card: Card, max: number): Promise<Showing | null> {
  if (card.moment === "none" || !(card.moment in ACTS)) return null;
  const pics = album(card);
  const small = max < 1300;
  const shots = [...pics.moments, ...pics.events, pics.message, pics.close, pics.date];
  const names = ["marble", "paper", "velvet", "satin", "wood", "cloud1", "cloud2", "powder1", "powder2"];
  const [ims, cover, ...tex] = await Promise.all([
    Promise.all(shots.slice(0, 8).map((s) => loadImage(s.own || !small ? s.src : s.small).then((im) => im && ([s, im] as const)))),
    loadImage(small && !pics.hero.own ? pics.hero.small : pics.hero.src),
    ...names.map((n) => loadImage(`/textures/${n}.webp`)),
    loadFaces(card.font, card.text.title + card.text.monogram + "ABCDEFGHIJKLMNOPQRSTUVWXYZ", [FACES.playful.display]).then(() => null),
  ]);
  const have = ims.filter((x) => !!x);
  const p = card.palette;
  const [plain, px] = canvas(64, 64);
  px.fillStyle = vgrad(px, 0, 64, p.sky.map((s, i) => [i / 2, s]));
  px.fillRect(0, 0, 64, 64);
  const made = new Map<string, Pic>();
  const crop = (im: HTMLImageElement | HTMLCanvasElement, fx: number, fy: number, ratio: number, h = 620) => {
    const [iw, ih] = im instanceof HTMLImageElement ? [im.naturalWidth, im.naturalHeight] : [im.width, im.height];
    const [c, x] = canvas(h * ratio, h);
    const s = Math.max(c.width / iw, c.height / ih);
    x.imageSmoothingQuality = "high";
    x.drawImage(im, clamp(c.width / 2 - fx * iw * s, c.width - iw * s, 0), clamp(c.height / 2 - fy * ih * s, c.height - ih * s, 0), iw * s, ih * s);
    return c;
  };
  const photo = (i: number, ratio = 1) => {
    const key = `${have.length ? i % have.length : 0} ${ratio}`;
    let c = made.get(key);
    if (!c) { const one = have[i % (have.length || 1)]; made.set(key, (c = one ? crop(one[1], one[0].fx, one[0].fy, ratio) : plain)); }
    return c;
  };
  const glows = new Map<string, Pic>();
  const front = cover ? crop(cover, small ? pics.hero.sx : pics.hero.fx, pics.hero.fy, 1, 1100) : plain;
  const kit: Kit = {
    card, photo, rnd: rngFrom(`moment${card.seed ?? 5}`), gold: p.foil,
    cover: front, end: melted(front),
    tex: Object.fromEntries(names.map((n, i) => [n, tex[i]])),
    glow: (c) => { let g = glows.get(c); if (!g) glows.set(c, (g = blob(c))); return g; },
  };
  const act = ACTS[card.moment](kit);
  const room = soften(kit.cover, 256, 128, 8);
  const far = soften(kit.cover, 400, 400, 8);
  const low = luminance(typeof act.back === "number" ? "#000000" : act.back[1]) > 0.35;
  const ink = low ? mix(p.deep, "#1a0a14", 0.4) : "#fffaf0";

  // the names, printed once and then stood up in the scene
  const [label, lx] = canvas(1400, 900);
  const words = stack([
    layout(lx, card.font, { text: card.text.title, role: "display", size: 190, fill: { color: ink }, max: 1240, maxLines: 2, lead: 1.12 }),
    card.text.date && layout(lx, card.font, { text: card.text.date, role: "body", size: 74, fill: { color: ink }, max: 1200, maxLines: 1, gap: 22 }),
  ]);
  lx.translate(700, 450 - words.h / 2);
  lx.shadowColor = low ? "rgba(255,255,255,.9)" : "rgba(0,0,0,.75)";
  lx.shadowBlur = 26;
  drawStack(lx, words, 0, 60);
  const shade = blob(low ? "#ffffff" : "#05020a");
  const light: Light = { lamp: act.lamp ?? [-3, 4, 5], warm: act.warm ?? "#fff0dc", strength: act.strength, fog: typeof act.back === "number" ? mix(p.deep, p.sky[1], act.back * 0.5) : act.back[1], clear: act.clear ?? 30, room, dim: act.dim };

  const showing: Showing = {
    draw(ctx, W, H, k, t) {
      k = clamp(k);
      const m = ctx.getTransform();
      const q = Math.hypot(m.a, m.b);
      const tall = H > W;
      if (typeof act.back === "number") {
        const s = Math.max(W, H) * 1.1;
        ctx.drawImage(far, (W - s) / 2, (H - s) / 2, s, s);
        ctx.fillStyle = `rgba(6,2,10,${0.62 * (1 - act.back)})`;
        ctx.fillRect(0, 0, W, H);
      } else {
        ctx.fillStyle = vgrad(ctx, 0, H, [[0, act.back[0]], [1, act.back[1]]]);
        ctx.fillRect(0, 0, W, H);
      }
      const eye = act.eye(k, t, tall);
      const e = ease(span(k, act.when ?? 0.6, (act.when ?? 0.6) + 0.24));
      // on a wide screen an object makes room, and the names stand beside it
      const beside = !tall && (act.words ?? 0) < -0.25;
      // a wide screen sees less above and below, so stand back a little
      const stageCast = new Cast(tall ? { ...eye, zoom: (eye.zoom ?? 1) * (act.near ?? 1) } : { ...eye, zoom: (eye.zoom ?? 1) * (beside ? 0.92 : 0.8), shift: beside ? -0.34 * e : 0 }, light, t);
      act.cast(stageCast, k, t, tall);
      const el = stageCast.draw(W * q, H * q);
      if (el) ctx.drawImage(el, 0, 0, W, H);
      else {
        // no 3D on this device: the same photographs, each drifting closer and melting into the next
        const n = Math.min(3, have.length || 1);
        const now = Math.min(n - 1, Math.floor(k * n));
        for (const i of [now, now + 1]) {
          const a = i === now ? 1 : ease(span(k * n - now, 0.7, 1));
          if (i >= n || a <= 0) continue;
          const pic = photo(i, tall ? 0.6 : 1.5);
          const s = Math.max(W / pic.width, H / pic.height) * (1.04 + 0.1 * (k * n - i + 0.3));
          ctx.save();
          ctx.globalAlpha *= a;
          ctx.drawImage(pic, (W - pic.width * s) / 2, (H - pic.height * s) / 2, pic.width * s, pic.height * s);
          ctx.restore();
        }
      }
      if (e <= 0) return;
      const y = beside ? 0 : (act.words ?? 0);
      const cx = beside ? W * 0.7 : W / 2;
      const cy = H / 2 - (y * H) / 2;
      const w = Math.min(W * 0.94, H * 0.9) * (0.8 + 0.2 * e);
      ctx.save();
      ctx.globalAlpha *= e * 0.85;
      ctx.drawImage(shade, cx - w * 0.75, cy - w * 0.42, w * 1.5, w * 0.84);
      ctx.restore();
      const sign = new Cast({ from: [0, 0, 2], to: [0, 0, 0] }, light, t);
      sign.add("card", at(0, 0, (1 - e) * -1.6).x((1 - e) * 0.9).y(Math.sin(t * 0.5) * 0.05).size(2, 2 * (900 / 1400)), { pic: label, glow: 1, a: e });
      const s2 = sign.draw(w * q, w * q * 0.7);
      if (s2) return ctx.drawImage(s2, cx - w / 2, cy - w * 0.35, w, w * 0.7);
      ctx.save();
      ctx.globalAlpha *= e;
      ctx.drawImage(label, cx - w / 2, cy - w * 0.32, w, (w * 900) / 1400);
      ctx.restore();
    },
  };
  // drawn once out of sight, so nothing stalls when it first comes into view
  const [, warm] = canvas(64, 110);
  await new Promise((ok) => setTimeout(ok));
  showing.draw(warm, 64, 110, 0.9, 0);
  return showing;
}
export const MOMENT_LIST = Object.keys(MOMENTS) as Moment[];
