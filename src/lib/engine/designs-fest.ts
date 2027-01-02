/**
 * Eight more surfaces for the names, each from a day of its own: a school blackboard, a courtyard
 * floor, a silk border, the back of a truck, glazed tiles, cut paper, palm leaf and printed cotton.
 */
import { contrast, luminance, mix, readable, type Card } from "../card";
import type { Shot } from "../photos";
import { dyed, letters, pack, sheet, sunk, type Rows } from "./lettering";
import { archPath, canvas, clamp, ease, easeBack, easeOut, glow, lerp, light, rngFrom, span, sprite, TAU, vgrad, type Ctx } from "./paint";
import type { Picture, Plate, Stage } from "./photo";
import type { Face, TextItem } from "./type";

type Small = { it: TextItem; x: number; y: number };
type Draw = { draw: (ctx: Ctx, age: number, idle: number) => void };
type Column = {
  x?: number; y: number; h: number; w?: number; face?: Face; max?: number; lines?: number; lead?: number; caps?: boolean; fill?: boolean; share?: number;
  kick?: string; sub?: string; ks?: number; ss?: number; gap?: number; kickCaps?: boolean; smallFace?: Face; v?: number;
};
/** What the designs share, handed over by `buildTitle`. */
export type Bench = {
  card: Card; st: Stage; tex: Partial<Record<string, Picture>>; hero: Plate; heroIm: Picture | null; m: Ctx;
  wide: boolean; cw: number; own: Face; stout: Face; brass: string;
  small: (s: string, o: { size: number; color: string; max?: number; lines?: number; caps?: boolean; face?: Face; delay?: number; track?: number }) => TextItem | null;
  put: (ctx: Ctx, s: Small | null, age: number) => void;
  column: (o: Column) => { rows: Rows; kick: Small | null; sub: Small | null; bottom: number };
  maskOf: (r: Rows, stroke?: number) => HTMLCanvasElement;
  lay: (x: Ctx, im: Picture | undefined, w: number, h: number, size?: number, or?: string) => void;
  cover: (x: Ctx, im: Picture, shot: Shot, bx: number, by: number, bw: number, bh: number, zoom?: number) => void;
  drop: (x: Ctx, st: Stage, blur: number, dy: number, a?: number) => void;
  hand: Face; block: Face;
};

/* ---------- colours the later scenes need to know too ---------- */
const keralan = (c: Card) => /onam|vishu|kerala|kasavu|malayal/i.test(`${c.occasion} ${c.template ?? ""}`);
const sunk2 = (hex: string, most: number) => { let c = hex; for (let i = 0; i < 12 && luminance(c) > most; i++) c = mix(c, "#12040c", 0.14); return c; };
/** Cream and gold for Kerala, the card's deepest colour for everyone else. */
export const silkOf = (c: Card) => (keralan(c) ? "#f3e8cb" : sunk2(mix(c.palette.deep, c.palette.bloom[0], 0.22), 0.075));
export const enamelOf = (c: Card) => sunk2(mix(c.palette.deep, c.palette.bloom[2], 0.1), 0.1);
export const sheetOf = (c: Card) => sunk2(mix(c.palette.deep, c.palette.sky[0], 0.25), 0.06);

/* ---------- shared touches ---------- */
const tiles = new Map<string, HTMLCanvasElement>();
/** A tile of random see-through specks: how dry chalk, loose powder or thin ink covers a surface. */
function specks(keep: number, rest = 40, seed = 3): HTMLCanvasElement {
  const key = `${keep} ${rest} ${seed}`;
  let c = tiles.get(key);
  if (c) return c;
  const [made, x] = canvas(256, 256);
  const im = x.createImageData(256, 256);
  const r = rngFrom(seed);
  for (let i = 3; i < im.data.length; i += 4) im.data[i] = r() < keep ? 255 - r() * 60 : r() * rest;
  x.putImageData(im, 0, 0);
  tiles.set(key, (c = made));
  return c;
}
/** Lets a surface show through what is painted on this sheet. */
function thin(x: Ctx, st: Stage, tile: HTMLCanvasElement, grain = 1.5) {
  const k = Math.max(1, st.scale * grain);
  x.save();
  x.setTransform(k, 0, 0, k, 0, 0);
  x.globalCompositeOperation = "destination-in";
  x.fillStyle = x.createPattern(tile, "repeat")!;
  x.fillRect(0, 0, x.canvas.width / k, x.canvas.height / k);
  x.restore();
}
/** Shows lettering the way a hand makes it: line after line, left to right. Returns where the hand is. */
function write(ctx: Ctx, img: HTMLCanvasElement, W: number, H: number, rows: Rows, p: number): { x: number; y: number; s: number } | null {
  if (p <= 0) return null;
  if (p >= 1) { ctx.drawImage(img, 0, 0, W, H); return null; }
  const all = rows.rows.reduce((a, r) => a + r.w + 120, 0);
  let gone = p * all;
  const q = img.width / W;
  let at: { x: number; y: number; s: number } | null = null;
  rows.rows.forEach((r, i) => {
    if (gone <= 0) return;
    const part = clamp(gone / (r.w + 120));
    gone -= r.w + 120;
    const before = rows.rows[i - 1];
    const after = rows.rows[i + 1];
    const y0 = before ? (before.y + before.s * 0.2 + r.y - r.s * 0.76) / 2 : 0;
    const y1 = after ? (r.y + r.s * 0.2 + after.y - after.s * 0.76) / 2 : H;
    const x1 = part >= 1 ? W : lerp(r.x - r.w / 2 - 60, r.x + r.w / 2 + 60, part);
    const cut = (a: number, b: number) => b > a && ctx.drawImage(img, a * q, y0 * q, (b - a) * q, (y1 - y0) * q, a, y0, b - a, y1 - y0);
    cut(0, x1);
    if (part >= 1) return;
    const base = ctx.globalAlpha;
    for (let n = 0; n < 6; n++) { ctx.globalAlpha = base * (1 - (n + 1) / 7); cut(x1 + n * 9, x1 + n * 9 + 9); }
    ctx.globalAlpha = base;
    at = { x: x1, y: r.y - r.s * 0.3, s: r.s };
  });
  return at;
}
/** Dust or powder falling from where the hand is. */
function shed(ctx: Ctx, at: { x: number; y: number; s: number } | null, t: number, colors: string[], n = 16, fall = 190) {
  if (!at) return;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const k = (t * 1.5 + i * 0.618) % 1;
    const side = Math.sin(i * 12.99) * at.s * 0.4;
    const s = 3 + ((i * 7) % 5);
    ctx.globalAlpha = (1 - k) * 0.8;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(at.x + side - k * 26, at.y + Math.cos(i * 7.1) * at.s * 0.3 + k * k * fall, s * 0.6, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
/** One loaded brush-stroke, or one leaf: fat at the root, pointed at the tip. Points along +x. */
function dab(x: Ctx, len: number, w: number, root: string, tip: string) {
  const g = x.createLinearGradient(0, 0, len, 0);
  g.addColorStop(0, root);
  g.addColorStop(0.55, mix(root, tip, 0.45));
  g.addColorStop(1, tip);
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(0, 0);
  x.bezierCurveTo(len * 0.12, -w, len * 0.62, -w * 0.86, len, 0);
  x.bezierCurveTo(len * 0.62, w * 0.86, len * 0.12, w, 0, 0);
  x.fill();
}
const turned = (x: Ctx, px: number, py: number, a: number, f: () => void, s = 1) => { x.save(); x.translate(px, py); x.rotate(a); x.scale(s, s); f(); x.restore(); };
/** An outline: leaf from root to tip, for cutting or stamping. */
const leafPath = (x: Ctx, len: number, w: number) => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(len * 0.2, -w, len * 0.7, -w * 0.8, len, 0); x.bezierCurveTo(len * 0.7, w * 0.8, len * 0.2, w, 0, 0); };
/** The mango shape on every Indian border. */
function ambi(x: Ctx, s: number) {
  x.beginPath();
  x.moveTo(0, s * 0.5);
  x.bezierCurveTo(-s * 0.5, s * 0.5, -s * 0.46, -s * 0.12, -s * 0.06, -s * 0.34);
  x.bezierCurveTo(s * 0.1, -s * 0.44, s * 0.3, -s * 0.5, s * 0.3, -s * 0.3);
  x.bezierCurveTo(s * 0.3, -s * 0.2, s * 0.16, -s * 0.22, s * 0.2, -s * 0.1);
  x.bezierCurveTo(s * 0.5, s * 0.1, s * 0.42, s * 0.5, 0, s * 0.5);
}

export function festTitle(b: Bench): Draw | null {
  const { card, st, tex, hero, heroIm, wide, cw, stout, column, maskOf, put, lay, drop, cover } = b;
  const { W, H, scale } = st;
  const p = card.palette;
  const text = card.text;
  const cx = W / 2;
  const still = (ctx: Ctx, s: Small | null) => put(ctx, s, 60);
  const tooth = (x: Ctx, a = 0.5, size = 760) => {
    x.save();
    x.globalCompositeOperation = "soft-light";
    x.globalAlpha = a;
    lay(x, tex.paper, W, H, size);
    x.restore();
  };
  const appear = (ctx: Ctx, img: HTMLCanvasElement, age: number, long = 0.8) => {
    ctx.save();
    ctx.globalAlpha *= ease(age / long);
    ctx.drawImage(img, 0, 0, W, H);
    ctx.restore();
  };

  switch (card.design) {
    /* ---------- a school blackboard ---------- */
    case "chalk": {
      const rim = 54;
      const shelf = H - 132;
      const snap = !!heroIm;
      const c = wide
        ? column({ x: snap ? W * 0.37 : cx, w: snap ? W * 0.58 : W * 0.8, y: H * 0.12, h: H * 0.7, face: stout, max: 250, share: 0.72, kick: "#f3f1e6", ks: 56, ss: 62, smallFace: b.hand, kickCaps: false })
        : column({ w: W * 0.82, y: H * 0.085, h: H * (snap ? 0.47 : 0.72), face: stout, max: 240, share: 0.74, kick: "#f3f1e6", ks: 60, ss: 66, gap: 46, smallFace: b.hand, kickCaps: false });
      const hues = [p.bloom[0], p.bloom[1], p.foil].map((h) => mix(h, "#ffffff", luminance(h) < 0.25 ? 0.62 : 0.42));
      const ink = maskOf(c.rows);
      const edge = sheet(st, (x) => { x.strokeStyle = "#000"; x.textAlign = "center"; x.fillStyle = "transparent"; letters(x, c.rows, 0.022); });
      const fills = sheet(st, (x) => {
        // the side of the stick dragged slantwise, then its tip round the edge
        x.lineCap = "round";
        const r = rngFrom(4);
        for (const [i, l] of c.rows.rows.entries()) {
          x.strokeStyle = hues[i % hues.length];
          x.save();
          x.beginPath();
          x.rect(0, l.y - l.s * 0.95, W, l.s * 1.32);
          x.clip();
          x.globalAlpha = 0.5;
          x.fillStyle = hues[i % hues.length];
          x.fillRect(0, l.y - l.s, W, l.s * 1.4);
          for (let a = l.x - l.w / 2 - l.s; a < l.x + l.w / 2 + l.s; a += 12) {
            x.globalAlpha = 0.55 + r() * 0.45;
            x.lineWidth = 6 + r() * 5;
            x.beginPath();
            x.moveTo(a + r() * 5, l.y + l.s * 0.4);
            x.lineTo(a + l.s * 0.72 + r() * 8, l.y - l.s);
            x.stroke();
          }
          x.restore();
        }
      });
      const fill = sheet(st, (x) => { x.drawImage(fills, 0, 0, W, H); thin(x, st, specks(0.8, 150, 5), 1.15); x.globalCompositeOperation = "destination-in"; x.drawImage(ink, 0, 0, W, H); });
      const line = dyed(st, edge, "#fbf8ee");
      thin(line.getContext("2d")!, st, specks(0.9, 150, 6), 1.1);
      const names = sheet(st, (x) => {
        // dust thrown off the stroke settles round it
        x.globalAlpha = 0.16;
        x.filter = `blur(${9 * scale}px)`;
        x.drawImage(dyed(st, ink, "#ffffff"), 0, 5, W, H);
        x.filter = "none";
        x.globalAlpha = 0.34;
        for (const d of [0.028, 0.045]) x.drawImage(line, d * c.rows.s, d * 1.1 * c.rows.s, W, H);
        x.globalAlpha = 1;
        x.drawImage(fill, 0, 0, W, H);
        x.drawImage(line, 0, 0, W, H);
      });
      const r = rngFrom(12);
      const doodles = sheet(st, (x) => {
        x.lineCap = x.lineJoin = "round";
        const last = c.rows.rows.at(-1)!;
        const uy = last.y + last.s * 0.3;
        const half = Math.min(last.w, W * 0.6) / 2;
        const run = (pts: [number, number][], w: number, col: string) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); pts.forEach(([a, d], i) => (i ? x.lineTo(a, d) : x.moveTo(a, d))); x.stroke(); };
        const bend = (k: number, dy: number): [number, number][] => Array.from({ length: 30 }, (_, i) => { const u = i / 29; return [last.x - half * k + u * half * 2 * k, uy + dy - Math.sin(u * Math.PI) * 13 + Math.sin(u * 17) * 1.6]; });
        if (!text.subtitle || uy + 30 < (c.sub?.y ?? 1e9)) { run(bend(1, 0), 7, hues[1]); run(bend(0.5, 15), 5, "#f6f3e8"); }
        // stars and sums in the margins
        const star = (sx: number, sy: number, s: number, col: string) => { const q: [number, number][] = []; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (i * 2 * TAU) / 5; q.push([sx + Math.cos(a) * s + r() * 3, sy + Math.sin(a) * s + r() * 3]); } run(q, 5, col); };
        const sx = c.rows.rows[0].x;
        const top = c.rows.top;
        for (const s of [-1, 1]) {
          const kx = sx + s * ((c.kick?.it.lines[0]?.width ?? 200) / 2 + 74);
          if (kx > 110 && kx < W - 110 && c.kick) star(kx, c.kick.y + c.kick.it.h / 2, 26, hues[s > 0 ? 0 : 2]);
        }
        for (const [a, d, s, k] of [[0.1, top - 24, 22, 1], [0.91, top + c.rows.h * 0.96, 24, 2]] as const) if (!wide) star(W * a, d, s, hues[k]);
      });
      thin(doodles.getContext("2d")!, st, specks(0.84, 90, 8), 1.5);
      const board = sheet(st, (x) => {
        lay(x, tex.slate, W, H, 1300, "#27332f");
        glow(x, W * 0.3, H * 0.16, Math.max(W, H) * 0.62, "#cfe0d2", 0.17);
        // ghosts of yesterday's lesson
        x.save();
        x.globalAlpha = 0.045;
        x.filter = `blur(${5 * scale}px)`;
        x.fillStyle = "#ffffff";
        x.font = `600 ${120}px "Caveat"`;
        x.rotate(-0.03);
        for (const [s, a, d] of [["a² + b² = c²", 0.12, 0.3], ["12 × 12 = 144", 0.4, 0.62], ["A B C D", 0.1, 0.86]] as const) x.fillText(s, W * a, H * d);
        x.restore();
        for (const s of [0, 1]) { x.fillStyle = vgrad(x, 0, H, [[0, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,.34)"]]); if (!s) x.fillRect(0, 0, W, H); }
        if (heroIm) {
          const pw = wide ? Math.min(W * 0.25, 430) : W * 0.47;
          const ph = pw * (wide ? 1.16 : 0.84);
          turned(x, wide ? W * 0.815 : W * 0.53, wide ? H * 0.43 : (Math.max(c.bottom + 60, H * 0.56) + shelf - 30) / 2, wide ? 0.05 : -0.045, () => {
            drop(x, st, 26, 16, 0.6);
            x.fillStyle = "#f7f4ec";
            x.fillRect(-pw / 2 - 20, -ph / 2 - 20, pw + 40, ph + 62);
            x.shadowColor = "transparent";
            x.save();
            x.beginPath();
            x.rect(-pw / 2, -ph / 2, pw, ph);
            x.clip();
            cover(x, heroIm, hero.shot, -pw / 2, -ph / 2, pw, ph);
            x.restore();
            x.fillStyle = vgrad(x, -ph / 2, ph / 2, [[0, "rgba(255,255,255,.14)"], [0.4, "rgba(255,255,255,0)"], [1, "rgba(20,10,0,.16)"]]);
            x.fillRect(-pw / 2, -ph / 2, pw, ph);
            for (const s of [-1, 1]) turned(x, s * (pw / 2 - 12), -ph / 2 - 16, s * 0.62, () => { drop(x, st, 5, 3, 0.25); x.fillStyle = "rgba(244,232,196,.86)"; x.fillRect(-62, -19, 124, 38); x.shadowColor = "transparent"; x.fillStyle = "rgba(255,255,255,.28)"; x.fillRect(-62, -19, 124, 9); });
          });
        }
        // the wooden frame, mitred, and the shelf with its chalk
        x.save();
        drop(x, st, 26, 14, 0.75);
        x.beginPath();
        x.rect(-60, -60, W + 120, H + 120);
        x.rect(W - rim, shelf, -(W - rim * 2), -(shelf - rim));
        x.fillStyle = "#7d4f2b";
        x.fill("evenodd");
        x.restore();
        x.save();
        x.beginPath();
        x.rect(0, 0, W, H);
        x.rect(W - rim, shelf, -(W - rim * 2), -(shelf - rim));
        x.clip("evenodd");
        lay(x, tex.wood, W, H, 700, "#7d4f2b");
        x.fillStyle = "rgba(214,160,96,.42)";
        x.fillRect(0, 0, W, H);
        for (const [a, d, e, f, k] of [[0, 0, W, rim, 1], [0, shelf, W, H - shelf, 1]] as const) { x.fillStyle = vgrad(x, d, d + f, [[0, "rgba(255,236,200,.5)"], [0.14, "rgba(255,236,200,.06)"], [0.8, "rgba(40,16,0,.1)"], [1, "rgba(40,16,0,.5)"]]); x.fillRect(a, d, e, f * k); }
        for (const a of [0, W - rim]) { const g = x.createLinearGradient(a, 0, a + rim, 0); g.addColorStop(0, "rgba(255,236,200,.35)"); g.addColorStop(0.2, "rgba(255,236,200,0)"); g.addColorStop(1, "rgba(40,16,0,.42)"); x.fillStyle = g; x.fillRect(a, rim, rim, shelf - rim); }
        x.restore();
        x.fillStyle = vgrad(x, shelf + 2, shelf + 46, [[0, "rgba(20,8,0,.55)"], [1, "rgba(20,8,0,0)"]]);
        x.fillRect(0, shelf + 2, W, 44);
        const dust = sheet(st, (y) => { for (let i = 0; i < 9; i++) glow(y, W * (0.1 + r() * 0.8), shelf + 58 + r() * 20, 60 + r() * 90, "#ffffff", 0.3); });
        x.globalAlpha = 0.5;
        x.drawImage(dust, 0, 0, W, H);
        x.globalAlpha = 1;
        const sticks = [["#f8f6ee", 0.14, 150, 0.02], [hues[0], 0.3, 118, -0.05], [hues[1], 0.43, 84, 0.07], ["#f8f6ee", 0.54, 60, -0.03]] as const;
        for (const [col, a, len, tilt] of sticks) turned(x, W * a, shelf + 62, tilt, () => {
          drop(x, st, 9, 9, 0.6);
          x.fillStyle = vgrad(x, -14, 14, [[0, mix(col, "#ffffff", 0.5)], [0.35, col], [1, mix(col, "#3a2a2a", 0.42)]]);
          x.beginPath();
          x.roundRect(-len / 2, -14, len, 28, 6);
          x.fill();
          x.shadowColor = "transparent";
          x.fillStyle = mix(col, "#ffffff", 0.3);
          x.beginPath();
          x.ellipse(len / 2 - 4, 0, 6, 13, 0, 0, TAU);
          x.fill();
        });
        turned(x, W * 0.8, shelf + 44, -0.015, () => {
          drop(x, st, 14, 12, 0.6);
          x.fillStyle = vgrad(x, 4, 40, [[0, "#d8d2c4"], [1, "#8c8678"]]);
          x.fillRect(-110, 2, 220, 38);
          x.fillStyle = vgrad(x, -34, 6, [[0, "#c98d54"], [0.3, "#a96c38"], [1, "#6d3f1b"]]);
          x.beginPath();
          x.roundRect(-118, -32, 236, 38, 7);
          x.fill();
        });
      });
      return {
        draw(ctx, age) {
          appear(ctx, board, age);
          put(ctx, c.kick, age);
          const at = write(ctx, names, W, H, c.rows, span(age, 0.5, 2.7));
          shed(ctx, at, age, ["#ffffff", hues[0], hues[1]]);
          ctx.save();
          ctx.globalAlpha *= ease(span(age, 2.3, 3));
          ctx.drawImage(doodles, 0, 0, W, H);
          ctx.restore();
          put(ctx, c.sub, age - 0.3);
        },
      };
    }

    /* ---------- powder on a courtyard floor, seen from where you would stand ---------- */
    case "rangoli": {
      const edge = H * (heroIm ? (wide ? 0.3 : 0.335) : 0);
      const s0 = 0.8;
      const s1 = 1.1;
      const grow = (s1 - s0) / (H - edge);
      const A = 0.96 / (0.84 * grow);
      const deep = A * (1 / s0 - 1 / s1);
      const into = (y: number) => A * (1 / s0 - 1 / (s0 + grow * (y - edge)));
      const back = (v: number) => edge + (1 / (1 / s0 - v / A) - s0) / grow;
      const F: Stage = { W: W / s0, H: deep, scale };
      const fx = F.W / 2;
      const warp = (flat: HTMLCanvasElement) => sheet(st, (x) => {
        const q = 1 / scale;
        for (let y = edge; y < H; y += q) {
          const s = s0 + grow * (y - edge);
          const v = into(y);
          x.drawImage(flat, 0, v * scale, flat.width, Math.max(1, (into(y + q) - v) * scale), cx - (F.W * s) / 2, y, F.W * s, q * 1.6);
        }
      });
      const R = wide ? deep * 0.44 : Math.min(F.W * 0.42, deep * 0.36);
      const [ox, oy] = wide ? [F.W * 0.745, deep * 0.55] : [fx, deep - R * 0.52];
      const tx = wide ? F.W * 0.325 : fx;
      const reach = oy - R * 1.07;
      const c = column({ x: tx, w: wide ? F.W * 0.44 : W * 0.95, y: deep * 0.035 + (text.kicker ? 20 : 0), h: wide ? deep * 0.86 : reach - deep * 0.065, face: stout, max: 250, share: 0.68, kick: "#fff3dc", ks: 44, ss: 50, gap: wide ? 44 : 74 });
      const hue = [p.bloom[0], p.bloom[1], p.foil, p.leaf, p.bloom[2]].map((h) => mix(h, "#ffffff", 0.06));
      const white = "#fffaf0";
      const fat = frayed(F, maskOf2(F, c.rows, 0.13));
      const core = frayed(F, maskOf2(F, c.rows, 0));
      const lively = hue.slice(0, 3).sort((a, d) => contrast(d, "#7a3322") - contrast(a, "#7a3322"))[0];
      /** Heaped powder: lit along the upper left, shaded below, and never quite keeping to its edge. */
      const heap = (x: Ctx, mask: HTMLCanvasElement, fill: string | ((x: Ctx) => void), loose = 0.5) => {
        const haze = sheet(F, (y) => { y.filter = `blur(${7 * scale}px)`; y.drawImage(dyed(F, mask, fill, F.W, F.H), 0, 2, F.W, F.H); });
        thin(haze.getContext("2d")!, st, specks(0.22, 0, 9), 1.8);
        x.globalAlpha = loose;
        x.drawImage(haze, 0, 0, F.W, F.H);
        x.globalAlpha = 0.5;
        x.drawImage(dyed(F, mask, "#2a0d06", F.W, F.H), 2.5, 4, F.W, F.H);
        x.globalAlpha = 1;
        x.drawImage(sunkUp(F, mask, fill), 0, 0, F.W, F.H);
      };
      const names = sheet(F, (x) => {
        heap(x, fat, (y) => { y.fillStyle = vgrad(y, c.rows.top, c.rows.top + c.rows.h, [[0, lively], [1, mix(lively, hue[0], 0.6)]]); y.fillRect(0, 0, F.W, F.H); }, 0.8);
        heap(x, core, white, 0);
      });
      grit(names, st);
      // the rangoli: rings of petals, filled and then outlined in white
      const ring = (x: Ctx, n: number, r0: number, r1: number, w: number, turn = 0) => { for (let i = 0; i < n; i++) turned(x, ox, oy, ((i + turn) / n) * TAU, () => { x.translate(r0, 0); leafPath(x, r1 - r0, w); x.fill(); x.stroke(); }); };
      const art = (stroke: boolean) => sheet(F, (x) => {
        x.lineJoin = "round";
        x.lineWidth = stroke ? 7 : 0.01;
        x.strokeStyle = white;
        const paint = (c2: string) => (x.fillStyle = stroke ? "rgba(0,0,0,0)" : c2);
        const disc = (r: number, c2: string) => { paint(c2); x.beginPath(); x.arc(ox, oy, r, 0, TAU); x.fill(); x.stroke(); };
        const dots = (n: number, r: number, s: number, c2: string, turn = 0) => { if (!stroke) return; x.fillStyle = c2; for (let i = 0; i < n; i++) { const a = ((i + turn) / n) * TAU; x.beginPath(); x.arc(ox + Math.cos(a) * r, oy + Math.sin(a) * r, s, 0, TAU); x.fill(); } };
        paint(hue[1]);
        ring(x, 16, R * 0.76, R * 0.99, R * 0.088);
        disc(R * 0.8, mix(hue[0], "#5a0a20", 0.12));
        paint(hue[2]);
        ring(x, 16, R * 0.5, R * 0.78, R * 0.092, 0.5);
        disc(R * 0.53, mix(hue[3], "#0d3b2a", 0.1));
        paint(hue[4]);
        ring(x, 12, R * 0.24, R * 0.52, R * 0.085);
        disc(R * 0.27, hue[0]);
        paint(hue[1]);
        ring(x, 8, R * 0.06, R * 0.26, R * 0.07);
        disc(R * 0.075, white);
        dots(16, R * 1.03, 8, white, 0.5);
        dots(32, R * 0.655, 5, white, 0.5);
        dots(12, R * 0.47, 6, hue[1], 0.5);
      });
      const colours = sheet(F, (x) => { const a = art(false); x.globalAlpha = 0.45; x.drawImage(dyed(F, a, "#2a0d06", F.W, F.H), 2, 4, F.W, F.H); x.globalAlpha = 1; x.drawImage(a, 0, 0, F.W, F.H); });
      grit(colours, st);
      const lines = sheet(F, (x) => heap(x, frayed(F, art(true)), (y) => { y.fillStyle = white; y.fillRect(0, 0, F.W, F.H); }, 0.5));
      grit(lines, st);
      const ground = sheet(F, (x) => {
        lay(x, tex.earth, F.W, F.H, 1150, "#73301f");
        // stray pinches of colour
        const r = rngFrom(8);
        for (let i = 0; i < 420; i++) { const a = r() * TAU; const d = R * (1 + r() * r() * 0.9); x.fillStyle = [...hue, white][Math.floor(r() * 6)]; x.globalAlpha = 0.3 + r() * 0.5; x.beginPath(); x.arc(ox + Math.cos(a) * d, oy + Math.sin(a) * d, 1.4 + r() * 2.6, 0, TAU); x.fill(); }
      });
      const [floor, colour3, line3, names3] = [ground, colours, lines, names].map(warp);
      const scene = sheet(st, (x) => {
        x.drawImage(floor, 0, 0, W, H);
        glow(x, W * 0.3, edge + (H - edge) * 0.2, Math.max(W, H) * 0.55, "#ffdcae", 0.3);
        x.fillStyle = vgrad(x, edge, H, [[0, "rgba(20,4,2,.42)"], [0.16, "rgba(20,4,2,.04)"], [0.7, "rgba(20,4,2,0)"], [1, "rgba(20,4,2,.5)"]]);
        x.fillRect(0, edge, W, H - edge);
        if (!heroIm) return;
        x.save();
        x.beginPath();
        x.rect(0, 0, W, edge);
        x.clip();
        cover(x, heroIm, hero.shot, 0, 0, W, edge);
        x.fillStyle = vgrad(x, edge * 0.45, edge, [[0, "rgba(20,4,2,0)"], [1, "rgba(20,4,2,.5)"]]);
        x.fillRect(0, 0, W, edge);
        x.restore();
        // the step down into the courtyard
        const lip = 46;
        x.save();
        x.beginPath();
        x.rect(0, edge - lip, W, lip);
        x.clip();
        lay(x, tex.marble ?? tex.earth, W, H, 900, "#cbbba6");
        if (!tex.marble) { x.fillStyle = "rgba(236,214,186,.72)"; x.fillRect(0, 0, W, H); }
        x.fillStyle = vgrad(x, edge - lip, edge, [[0, "rgba(255,250,236,.85)"], [0.3, "rgba(255,244,222,.3)"], [0.42, "rgba(90,56,34,.34)"], [1, "rgba(60,30,16,.72)"]]);
        x.fillRect(0, edge - lip, W, lip);
        x.restore();
      });
      const at3 = (s: Small | null): Small | null => s && { ...s, x: cx + (s.x - fx) * (s0 + grow * (back(s.y) - edge)), y: back(s.y) };
      const [kick, sub] = [at3(c.kick), at3(c.sub)];
      const rows3: Rows = { ...c.rows, rows: c.rows.rows.map((r) => { const y = back(r.y); const s = s0 + grow * (y - edge); return { ...r, y, s: r.s * 0.84 * s, w: r.w * s, x: cx + (r.x - fx) * s }; }) };
      const c3: [number, number] = [cx + (ox - fx) * (s0 + grow * (back(oy) - edge)), back(oy)];
      const sweep = (ctx: Ctx, img: HTMLCanvasElement, k: number) => {
        if (k <= 0) return;
        if (k >= 1) return ctx.drawImage(img, 0, 0, W, H);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(...c3);
        ctx.arc(...c3, W + H, -Math.PI / 2, -Math.PI / 2 + TAU * k);
        ctx.clip();
        ctx.drawImage(img, 0, 0, W, H);
        ctx.restore();
      };
      return {
        draw(ctx, age) {
          appear(ctx, scene, age, 0.7);
          sweep(ctx, line3, ease(span(age, 0.25, 1.9)));
          sweep(ctx, colour3, ease(span(age, 0.7, 2.5)));
          if (age > 0.7) sweep(ctx, line3, ease(span(age, 0.7, 2.5)));
          put(ctx, kick, age);
          shed(ctx, write(ctx, names3, W, H, rows3, span(age, 0.7, 2.9)), age, [white, lively, hue[0]], 26, 120);
          put(ctx, sub, age - 0.3);
        },
      };
    }

    /* ---------- a silk sari and its gold border ---------- */
    case "zari": {
      const cream = keralan(card);
      const body = silkOf(card);
      const gold = cream ? "#b98b2c" : mix(b.brass, "#e0b04a", 0.5);
      const edge = H * (heroIm ? (wide ? 0.3 : 0.42) : 0.02);
      const dip = (x: number) => Math.sin((x / W) * Math.PI * 1.05 + 0.15) * (wide ? 26 : 40) + Math.sin((x / W) * 9) * 5;
      const bw = wide ? 104 : 150;
      const foot = wide ? 104 : 190;
      const inkTone = cream ? readable(mix(p.bloom[0], p.deep, 0.55), body, 5) : gold;
      const c = column({ y: edge + bw + (wide ? 30 : 66), h: H - edge - bw - foot - (wide ? 60 : 130), w: wide ? W * 0.8 : cw * 0.98, face: stout, max: 230, lines: wide ? 1 : 3, share: 0.7, kick: cream ? "#5b4218" : "#f8e7bd", ks: 42, ss: 48, gap: wide ? 26 : 38 });
      /** Metal thread: every row of the weave catches the lamp a little differently. */
      const thread = (x: Ctx, w: number, h: number, col: string) => {
        const r = rngFrom(6);
        x.fillStyle = col;
        x.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 3.4) { x.fillStyle = r() > 0.42 ? `rgba(255,248,214,${0.14 + r() * 0.4})` : `rgba(74,38,2,${0.2 + r() * 0.34})`; x.fillRect(0, y, w, 1.9); }
        const g = x.createLinearGradient(0, 0, w, h * 0.3);
        for (const [o, a] of [[0, 0.1], [0.2, 0.55], [0.34, 0], [0.55, 0.05], [0.7, 0.5], [0.86, 0], [1, 0.2]] as const) g.addColorStop(o, `rgba(255,246,206,${a})`);
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
      };
      const band = (w: number, h: number, flip: boolean) => {
        const S: Stage = { W: w, H: h, scale };
        const shape = sheet(S, (x) => {
          if (flip) { x.translate(0, h); x.scale(1, -1); }
          x.fillRect(0, 0, w, h * 0.045);
          x.fillRect(0, h * 0.075, w, h * 0.55);
          x.fillRect(0, h * 0.665, w, h * 0.025);
          // temple points along the inner edge
          const n = Math.round(w / (h * 0.2));
          for (let i = 0; i < n; i++) { const a = (i / n) * w; const q = w / n; x.beginPath(); for (let k = 0; k < 5; k++) { const d = k / 5; x.rect(a + (q / 2) * d, h * (0.7 + 0.055 * k), q * (1 - d), h * 0.058); } x.fill(); }
          x.globalCompositeOperation = "destination-out";
          const m = Math.round(w / (h * 0.5));
          for (let i = 0; i < m; i++) {
            const q = w / m;
            turned(x, (i + 0.5) * q, h * 0.35, 0, () => {
              if (flip) x.scale(1, -1);
              if (i % 2) { ambi(x, h * 0.42); x.lineWidth = h * 0.034; x.stroke(); ambi(x, h * 0.2); x.fill(); } else for (let k = 0; k < 8; k++) turned(x, 0, 0, (k / 8) * TAU, () => { x.translate(h * 0.045, 0); leafPath(x, h * 0.16, h * 0.05); x.fill(); });
            });
            for (const d of [0.12, 0.58]) { x.beginPath(); x.arc(i * q, h * d, h * 0.018, 0, TAU); x.fill(); }
          }
        }, w, h);
        return sheet(S, (x) => {
          x.globalAlpha = 0.5;
          x.drawImage(dyed(S, shape, cream ? "#7a5412" : "#1c0604", w, h), 1.5, 3, w, h);
          x.globalAlpha = 1;
          x.drawImage(dyed(S, shape, (y) => thread(y, w, h, gold), w, h), 0, 0, w, h);
        }, w, h);
      };
      const cloth = sheet(st, (x) => {
        x.beginPath();
        x.moveTo(-5, H + 5);
        for (let a = -5; a <= W + 5; a += 12) x.lineTo(a, edge + dip(a));
        x.lineTo(W + 5, H + 5);
        x.closePath();
        x.clip();
        x.fillStyle = body;
        x.fillRect(0, 0, W, H);
        x.globalCompositeOperation = "hard-light";
        lay(x, tex.silk, W, H, 820, "#808080");
        x.globalCompositeOperation = "source-over";
        // shot silk: the cross thread shows where the cloth turns to the light
        const shot = cream ? "#ffffff" : mix(p.bloom[0], "#ffd9b0", 0.25);
        const r = rngFrom(15);
        for (let i = 0; i < 9; i++) {
          const a = W * (i / 8) + (r() - 0.5) * 60;
          const w = W * (0.05 + r() * 0.07);
          for (const [o, col, al] of [[-w * 0.6, shot, cream ? 0.4 : 0.15 + r() * 0.08], [w * 0.55, cream ? "#a8792e" : "#000000", cream ? 0.2 : 0.22]] as const) {
            x.save();
            x.translate(a + o, H * 0.7);
            x.rotate(0.05 + (i - 4) * 0.022);
            const g = x.createLinearGradient(-w, 0, w, 0);
            g.addColorStop(0, "rgba(0,0,0,0)");
            g.addColorStop(0.5, rgba(col, al));
            g.addColorStop(1, "rgba(0,0,0,0)");
            x.fillStyle = g;
            x.fillRect(-w, -H, w * 2, H * 2);
            x.restore();
          }
        }
        const top = band(W * 1.02, bw, false);
        for (let a = 0; a < W; a += 6) x.drawImage(top, (a / (W * 1.02)) * top.width, 0, (6 / (W * 1.02)) * top.width + 1, top.height, a, edge + dip(a) + 10, 6.6, bw);
        x.drawImage(band(W * 1.02, foot, true), -W * 0.01, H - foot - 14, W * 1.02, foot);
        // small gold buti across the field
        const buti = sheet({ W: 60, H: 60, scale }, (y) => { for (let k = 0; k < 5; k++) turned(y, 30, 40, -Math.PI / 2 + (k - 2) * 0.55, () => { leafPath(y, 26, 6); y.fill(); }); y.fillRect(28.5, 40, 3, 12); }, 60, 60);
        const spark = dyed({ W: 60, H: 60, scale }, buti, gold, 60, 60);
        x.globalAlpha = cream ? 0.5 : 0.42;
        for (let j = 0, y = edge + bw + 70; y < H - foot - 60; y += 116, j++) for (let a = j % 2 ? 110 : 30; a < W; a += 160) if (!(y > c.rows.top - 90 && y < c.rows.top + c.rows.h + 60 && Math.abs(a - cx) < Math.max(...c.rows.rows.map((l) => l.w)) / 2 + 60) && Math.abs(a - cx) > W * 0.3) x.drawImage(spark, a - 30, y - 30, 60, 60);
        x.globalAlpha = 1;
        x.fillStyle = vgrad(x, edge, H, cream ? [[0, "rgba(255,244,214,.3)"], [0.4, "rgba(255,244,214,.08)"], [1, "rgba(120,78,20,.26)"]] : [[0, "rgba(255,240,210,.14)"], [0.3, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,.34)"]]);
        x.fillRect(0, 0, W, H);
      });
      const scene = sheet(st, (x) => {
        x.fillStyle = mix(p.deep, "#000000", 0.4);
        x.fillRect(0, 0, W, H);
        if (heroIm) cover(x, heroIm, hero.shot, 0, 0, W, edge + 90);
        x.fillStyle = vgrad(x, 0, edge + 60, [[0, "rgba(0,0,0,.16)"], [0.5, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,.42)"]]);
        x.fillRect(0, 0, W, edge + 90);
        drop(x, st, 46, -14, 0.75);
        x.drawImage(cloth, 0, 0, W, H);
        x.shadowColor = "transparent";
      });
      const mask = maskOf(c.rows, 0.012);
      const names = sheet(st, (x) => {
        x.globalAlpha = cream ? 0.22 : 0.5;
        const dark = dyed(st, mask, cream ? "#5a3a10" : "#0c0103");
        for (const d of [2, 4, 6]) x.drawImage(dark, d * 0.6, d, W, H);
        x.globalAlpha = 1;
        if (cream) { x.drawImage(dyed(st, maskOf(c.rows, 0.06), (y) => thread(y, W, H, "#c99a36")), 0, 0, W, H); x.drawImage(dyed(st, mask, (y) => { thread(y, W, H, inkTone); y.globalAlpha = 0.82; y.fillStyle = inkTone; y.fillRect(0, 0, W, H); }), 0, 0, W, H); } else x.drawImage(dyed(st, mask, (y) => thread(y, W, H, mix(gold, "#ffe9a8", 0.3))), 0, 0, W, H);
      });
      const top = c.rows.top - 20;
      const tallness = c.rows.h + 50;
      return {
        draw(ctx, age, idle) {
          appear(ctx, scene, age);
          // the shuttle flies: one thread from the left, the next from the right
          const k = span(age, 0.5, 2.7);
          if (k >= 1) ctx.drawImage(names, 0, 0, W, H);
          else if (k > 0) {
            const n = 54;
            const q = names.width / W;
            for (let i = 0; i < n; i++) {
              const e = easeOut(clamp(k * (n + 7) - i, 0, 7) / 7);
              if (e <= 0) break;
              const y = top + (i / n) * tallness;
              const h = tallness / n + 0.5;
              const w = W * e;
              const a = i % 2 ? W - w : 0;
              ctx.drawImage(names, a * q, y * q, w * q, h * q, a, y, w, h);
              if (e < 1) light(ctx, i % 2 ? a : w, y, 60, "#ffe9b0", 0.7 * (1 - e));
            }
          }
          const sheen = ((idle * 0.13) % 1.6) - 0.3;
          if (!cream && age > 2.6 && sheen < 1.2) light(ctx, W * sheen, c.rows.top + c.rows.h * 0.5, c.rows.h * 0.8, "#ffe7a8", 0.12);
          put(ctx, c.kick, age);
          put(ctx, c.sub, age - 0.3);
        },
      };
    }

    /* ---------- sign-painting, as on the back of a truck ---------- */
    case "truck": {
      const field = enamelOf(card);
      const band = wide ? 74 : 92;
      const inner = band + 40;
      const hot = vivid(mix(p.bloom[0], "#e01f3d", 0.25));
      const sun = vivid(mix(p.foil, "#ffc21a", 0.55));
      const sea = vivid(mix(p.leaf, "#0aa08c", 0.45));
      const face: Face = card.font === "playful" || card.font === "deco" ? stout : b.block;
      const petalRoom = wide ? 0 : H * 0.285;
      const c = column({ w: W - inner * 2 - (wide ? 300 : 70), y: inner + (wide ? 26 : 90), h: H - inner * 2 - petalRoom - (wide ? 60 : 130), face, max: 300, lines: 3, caps: true, lead: 1.14, share: 0.66, fill: false, kick: "#fff6dc", sub: "#fff6dc", ks: 48, ss: 52, gap: wide ? 34 : 60 });
      const mask = maskOf(c.rows);
      const line = maskOf(c.rows, 0.07);
      const ex = clamp(c.rows.s * 0.075, 7, 17);
      const shade = sheet(st, (x) => { const d = dyed(st, line, mix(hot, "#2a0410", 0.12)); for (let k = ex; k > 0; k -= 1.4) x.drawImage(d, k, k, W, H); });
      const letter = sheet(st, (x) => {
        x.drawImage(dyed(st, line, "#1a0a10"), 0, 0, W, H);
        x.drawImage(dyed(st, mask, (y) => { for (const r of c.rows.rows) { y.fillStyle = vgrad(y, r.y - r.s * 0.78, r.y + r.s * 0.04, [[0, "#fff7cf"], [0.42, sun], [0.52, mix(sun, "#ff7a12", 0.5)], [1, mix(sun, "#f0420c", 0.72)]]); y.fillRect(0, r.y - r.s * 0.95, W, r.s * 1.3); } }), 0, 0, W, H);
        // brush drag inside the letters
        x.save();
        x.globalCompositeOperation = "source-atop";
        const r = rngFrom(31);
        for (let i = 0; i < 260; i++) { x.globalAlpha = 0.05 + r() * 0.1; x.fillStyle = r() > 0.5 ? "#ffffff" : "#8a2a00"; x.fillRect(r() * W, c.rows.top + r() * c.rows.h, 60 + r() * 160, 1.4 + r() * 2); }
        x.restore();
      });
      const gleam = sheet(st, (x) => {
        // the white flick every sign-painter finishes with, just inside the upper left
        x.drawImage(dyed(st, mask, "#ffffff"), 0, 0, W, H);
        x.globalCompositeOperation = "destination-out";
        x.drawImage(mask, 3.4, 4.2, W, H);
        x.globalCompositeOperation = "destination-in";
        x.fillStyle = vgrad(x, c.rows.top, c.rows.top + c.rows.h, [[0, "#000"], [1, "rgba(0,0,0,.72)"]]);
        x.fillRect(0, 0, W, H);
      });
      const petalled = (x: Ctx, n: number, from: number, to: number, r0: number, len: number, w: number, a: string, z: string) => { for (let i = 0; i < n; i++) turned(x, 0, 0, lerp(from, to, n > 1 ? i / (n - 1) : 0), () => { x.translate(r0, 0); dab(x, len, w, a, z); }); };
      const lotus = (x: Ctx, s: number) => {
        petalled(x, 9, Math.PI * 1.02, Math.PI * 1.98, s * 0.1, s * 0.98, s * 0.2, mix(hot, "#5a0420", 0.3), mix(hot, "#ffffff", 0.66));
        petalled(x, 7, Math.PI * 1.1, Math.PI * 1.9, s * 0.06, s * 0.78, s * 0.19, hot, "#fff1f4");
        petalled(x, 5, Math.PI * 1.22, Math.PI * 1.78, 0, s * 0.56, s * 0.15, mix(hot, sun, 0.4), "#fffbe6");
        petalled(x, 5, Math.PI * 1.34, Math.PI * 1.66, 0, s * 0.3, s * 0.07, sun, "#fffbd0");
      };
      const rose = (x: Ctx, s: number, col: string) => {
        for (const [n, r, l, w, t, lit] of [[7, 0.28, 0.72, 0.42, 0, 0.1], [6, 0.18, 0.56, 0.38, 0.4, 0.3], [5, 0.06, 0.4, 0.28, 0.1, 0.55]] as const) for (let i = 0; i < n; i++) turned(x, 0, 0, ((i + t) / n) * TAU, () => { x.translate(s * r, 0); x.fillStyle = "rgba(40,0,14,.28)"; x.beginPath(); x.ellipse(s * l * 0.4 + 2, 3, s * l * 0.55, s * w, 0, 0, TAU); x.fill(); const g = x.createLinearGradient(0, 0, s * l, 0); g.addColorStop(0, mix(col, "#3a0014", 0.5)); g.addColorStop(0.6, mix(col, "#ffffff", lit * 0.5)); g.addColorStop(1, mix(col, "#ffffff", lit + 0.25)); x.fillStyle = g; x.beginPath(); x.ellipse(s * l * 0.4, 0, s * l * 0.52, s * w * 0.9, 0, 0, TAU); x.fill(); });
        x.fillStyle = mix(col, "#3a0014", 0.6);
        x.beginPath();
        x.arc(0, 0, s * 0.1, 0, TAU);
        x.fill();
      };
      const peacock = (x: Ctx, s: number) => {
        // the tail first, a fan of single strokes, each with its eye
        for (let i = 0; i < 13; i++) turned(x, -s * 0.1, s * 0.3, Math.PI * (1.02 + i * 0.052), () => { const l = s * (1.02 + 0.2 * Math.sin((i / 12) * Math.PI)); dab(x, l, s * 0.075, mix(sea, "#03302c", 0.5), mix(sea, "#d8ffe0", 0.35)); x.translate(l * 0.86, 0); for (const [c2, r] of [[sun, 0.075], ["#1b5fd0", 0.05], ["#0a1440", 0.026]] as const) { x.fillStyle = c2; x.beginPath(); x.ellipse(0, 0, s * r * 1.2, s * r, 0, 0, TAU); x.fill(); } });
        const blue = vivid("#1766d6");
        x.lineCap = "round";
        for (const [c2, w, o] of [[mix(blue, "#02092c", 0.45), 0.2, 0], [blue, 0.15, -0.012], [mix(blue, "#ffffff", 0.55), 0.035, -0.045]] as const) { x.strokeStyle = c2; x.lineWidth = s * w; x.beginPath(); x.moveTo(s * (0.04 + o), s * 0.42); x.bezierCurveTo(s * (0.34 + o), s * 0.3, s * (0.02 + o), -s * 0.02, s * (0.26 + o), -s * 0.22); x.stroke(); }
        x.fillStyle = blue;
        x.beginPath();
        x.arc(s * 0.27, -s * 0.24, s * 0.095, 0, TAU);
        x.fill();
        x.fillStyle = sun;
        x.beginPath();
        x.moveTo(s * 0.34, -s * 0.28);
        x.lineTo(s * 0.47, -s * 0.22);
        x.lineTo(s * 0.34, -s * 0.19);
        x.fill();
        for (let i = -1; i < 2; i++) turned(x, s * 0.25, -s * 0.32, -Math.PI / 2 + i * 0.35, () => dab(x, s * 0.17, s * 0.022, blue, sun));
        for (const [c2, r] of [["#ffffff", 0.03], ["#06080f", 0.017]] as const) { x.fillStyle = c2; x.beginPath(); x.arc(s * 0.29, -s * 0.255, s * r, 0, TAU); x.fill(); }
      };
      const panel = sheet(st, (x) => {
        x.fillStyle = field;
        x.fillRect(0, 0, W, H);
        glow(x, cx, H * 0.4, Math.max(W, H) * 0.55, mix(field, vivid(mix(p.bloom[0], p.deep, 0.5)), 0.3), 0.6);
        const sy = H * (wide ? 0.5 : 0.36);
        for (let i = 0; i < 36; i += 2) {
          const [a, z] = [i, i + 1].map((k) => (k / 36) * TAU);
          const g = x.createRadialGradient(cx, sy, W * 0.06, cx, sy, Math.max(W, H) * 0.62);
          const ray = mix(field, vivid(mix(p.bloom[0], p.deep, 0.4)), 0.62);
          g.addColorStop(0, rgba(ray, 0.95));
          g.addColorStop(1, rgba(ray, 0.25));
          x.fillStyle = g;
          x.beginPath();
          x.moveTo(cx, sy);
          x.lineTo(cx + Math.cos(a) * 2400, sy + Math.sin(a) * 2400);
          x.lineTo(cx + Math.cos(z) * 2400, sy + Math.sin(z) * 2400);
          x.fill();
        }
        // chevrons round the edge
        const strip = (len: number) => sheet({ W: len, H: band, scale }, (y) => {
          const q = band * 0.62;
          for (let i = -1; i * q < len + band; i++) { y.fillStyle = [hot, "#fff4da", sun][((i % 3) + 3) % 3]; y.beginPath(); const a = i * q; y.moveTo(a, 0); y.lineTo(a + q + 0.6, 0); y.lineTo(a + q + band * 0.5, band / 2); y.lineTo(a + q + 0.6, band); y.lineTo(a, band); y.lineTo(a + band * 0.5, band / 2); y.closePath(); y.fill(); }
          y.strokeStyle = "rgba(20,4,8,.75)";
          y.lineWidth = 5;
          for (const d of [2.5, band - 2.5]) { y.beginPath(); y.moveTo(0, d); y.lineTo(len, d); y.stroke(); }
        }, len, band);
        const [h, v] = [strip(W), strip(H - band * 2)];
        x.drawImage(h, 0, 0, W, band);
        turned(x, cx, H - band / 2, Math.PI, () => x.drawImage(h, -cx, -band / 2, W, band));
        for (const s of [1, -1]) turned(x, s > 0 ? W - band / 2 : band / 2, H / 2, (s * Math.PI) / 2, () => x.drawImage(v, -(H - band * 2) / 2, -band / 2, H - band * 2, band));
        for (const [i, col, w] of [[14, sun, 7], [26, "#fff4da", 2.5]] as const) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.roundRect(band + i, band + i, W - (band + i) * 2, H - (band + i) * 2, 44 - i * 0.5); x.stroke(); }
        // corners, flowers and birds
        for (const [a, d, t] of [[inner + 6, inner + 6, Math.PI / 4], [W - inner - 6, inner + 6, (Math.PI * 3) / 4], ...(wide ? [[inner + 6, H - inner - 6, -Math.PI / 4], [W - inner - 6, H - inner - 6, (-Math.PI * 3) / 4]] : [])] as [number, number, number][]) turned(x, a, d, t, () => { for (let i = -2; i <= 2; i++) turned(x, 0, 0, i * 0.5, () => dab(x, 108 - Math.abs(i) * 22, 15, i % 2 ? sea : hot, i % 2 ? "#eafff0" : sun)); });
        if (wide) {
          for (const s of [-1, 1]) turned(x, cx + s * (W / 2 - inner - 118), H * 0.55, 0, () => { x.scale(-s, 1); peacock(x, 176); });
        } else {
          const y = H - inner - 96;
          for (const s of [-1, 1]) { turned(x, cx + s * 236, y - 168, 0, () => { x.scale(-s, 1); peacock(x, 244); }); for (const [a, l] of [[0.1, 150], [0.34, 190], [0.6, 150]] as const) turned(x, cx + s * 60, y + 24, s > 0 ? -a : Math.PI + a, () => dab(x, l, 24, mix(sea, "#043a22", 0.4), mix(sea, "#f2ffd0", 0.5))); }
          turned(x, cx, y + 26, 0, () => lotus(x, 214));
        }
        if (c.kick) { const w = Math.max(...c.kick.it.lines.map((l) => l.width)) / 2 + 66; for (const s of [-1, 1]) if (cx + s * w > inner + 20 && cx + s * w < W - inner - 20) turned(x, cx + s * w, c.kick.y + c.kick.it.h / 2, 0, () => rose(x, 27, hot)); }
      });
      const wear = (x: Ctx) => {
        x.save();
        x.globalCompositeOperation = "hard-light";
        lay(x, tex.enamel, W, H, 1000, "#808080");
        x.globalCompositeOperation = "source-over";
        // gloss: the sky in old paint
        const g = x.createLinearGradient(0, 0, W * 0.8, H * 0.55);
        for (const [o, a] of [[0, 0.26], [0.3, 0.06], [0.46, 0.15], [0.54, 0.02], [1, 0]] as const) g.addColorStop(o, `rgba(255,255,255,${a})`);
        x.fillStyle = g;
        x.fillRect(0, 0, W, H);
        x.fillStyle = vgrad(x, H * 0.5, H, [[0, "rgba(10,0,8,0)"], [1, "rgba(10,0,8,.36)"]]);
        x.fillRect(0, 0, W, H);
        for (const a of [0.02, 0.5, 0.98]) for (const d of [0.011, 0.34, 0.66, 0.989]) {
          if (a === 0.5 && d > 0.1 && d < 0.9) continue;
          const [rx, ry] = [clamp(a * W, 24, W - 24), clamp(d * H, 24, H - 24)];
          x.drawImage(sprite("#000000"), rx - 20, ry - 14, 46, 46);
          const m = x.createRadialGradient(rx - 5, ry - 6, 1, rx, ry, 15);
          for (const [o, col] of [[0, "#ffffff"], [0.35, "#c9ccd2"], [0.8, "#6a6d76"], [1, "#2f3138"]] as const) m.addColorStop(o, col);
          x.fillStyle = m;
          x.beginPath();
          x.arc(rx, ry, 14, 0, TAU);
          x.fill();
        }
        x.restore();
      };
      const [blank, done] = [sheet(st, (x) => { x.drawImage(panel, 0, 0, W, H); wear(x); }), sheet(st, (x) => { x.drawImage(panel, 0, 0, W, H); for (const l of [shade, letter, gleam]) x.drawImage(l, 0, 0, W, H); wear(x); })];
      return {
        draw(ctx, age) {
          appear(ctx, blank, age, 0.6);
          write(ctx, shade, W, H, c.rows, span(age, 0.4, 1.5));
          write(ctx, letter, W, H, c.rows, span(age, 0.9, 2.2));
          write(ctx, gleam, W, H, c.rows, span(age, 1.8, 2.7));
          const e = ease(span(age, 2.6, 3.1));
          if (e > 0) { ctx.save(); ctx.globalAlpha *= e; ctx.drawImage(done, 0, 0, W, H); ctx.restore(); }
          put(ctx, c.kick, age);
          put(ctx, c.sub, age - 0.3);
        },
      };
    }

    /* ---------- a wall of glazed tiles ---------- */
    case "tiles": {
      const T = W / Math.max(6, Math.round(W / (wide ? 128 : 135)));
      const cols = Math.round(W / T);
      const gap = H / T - Math.floor(H / T);
      const y0 = gap > 0.06 ? -T * (1 - gap) * 0.5 : 0;
      const nr = Math.ceil((H - y0) / T);
      const cobalt = vivid(mix(p.deep, "#123f9c", 0.2));
      const turq = vivid(mix(mix(p.leaf, p.bloom[0], 0.25), "#119aa6", 0.62));
      const warm = vivid(mix(p.bloom[0], "#d6482f", 0.5));
      const glazeWhite = "#eeeee6";
      /** Pigment under a glaze pools darker at its rim. */
      const glazeIn = (x: Ctx, col: string) => { const a = x.globalAlpha; x.fillStyle = mix(col, "#ffffff", 0.16); x.fill(); x.globalAlpha = a * 0.75; x.strokeStyle = mix(col, "#020a2a", 0.3); x.lineWidth = T * 0.022; x.stroke(); x.globalAlpha = a; };
      const S: Stage = { W: T, H: T, scale };
      const motif = (kind: number) => sheet(S, (x) => {
        x.fillStyle = kind === 1 ? mix(cobalt, "#2a5bd0", 0.15) : glazeWhite;
        x.fillRect(0, 0, T, T);
        const [a, z] = kind === 1 ? [glazeWhite, turq] : [cobalt, turq];
        for (const [qx, qy, t] of [[0, 0, 0], [T, 0, 1], [T, T, 2], [0, T, 3]] as const) turned(x, qx, qy, (t * TAU) / 4, () => {
          for (let i = 0; i < 3; i++) turned(x, 0, 0, (i * TAU) / 8, () => { x.translate(T * 0.07, 0); leafPath(x, T * 0.3, T * 0.072); glazeIn(x, i % 2 ? z : a); });
          x.beginPath();
          x.arc(0, 0, T * 0.085, 0, TAU);
          glazeIn(x, kind === 1 ? "#f0c64a" : warm);
        });
        x.translate(T / 2, T / 2);
        for (let i = 0; i < 8; i++) turned(x, 0, 0, (i / 8) * TAU, () => { x.translate(T * 0.09, 0); leafPath(x, i % 2 ? T * 0.2 : T * 0.29, T * 0.066); glazeIn(x, i % 2 ? a : z); });
        x.beginPath();
        x.arc(0, 0, T * 0.095, 0, TAU);
        glazeIn(x, kind === 1 ? warm : a);
        x.beginPath();
        x.arc(0, 0, T * 0.04, 0, TAU);
        x.fillStyle = kind === 1 ? glazeWhite : "#f0c64a";
        x.fill();
        x.setTransform(scale, 0, 0, scale, 0, 0);
        x.strokeStyle = kind === 1 ? glazeWhite : cobalt;
        x.globalAlpha = 0.85;
        x.lineWidth = T * 0.016;
        for (const d of [0.045]) x.strokeRect(T * d, T * d, T * (1 - d * 2), T * (1 - d * 2));
      }, T, T);
      const [plain, dark] = [motif(0), motif(1)];
      const niche = heroIm ? (wide ? { c: 1, r: 1, w: Math.max(4, Math.floor(cols * 0.32)), h: nr - 2 } : { c: 2, r: 1, w: cols - 4, h: Math.max(4, Math.round(nr * 0.38)) }) : null;
      const kindOf = (i: number, j: number): number => {
        if (i === 0 || j === 0 || i === cols - 1 || j === nr - 1) return (i + j) % 2 ? 1 : 2;
        if (niche && (wide ? i <= niche.c + niche.w : j <= niche.r + niche.h)) return wide && i === niche.c + niche.w ? 2 : 1;
        return 0;
      };
      const row0 = niche && !wide ? niche.r + niche.h + 1 : 1;
      const areaY = y0 + row0 * T;
      const areaX = niche && wide ? (niche.c + niche.w + 1) * T : T;
      const areaW = W - T - areaX;
      const c = column({ x: areaX + areaW / 2, w: areaW * 0.95, y: areaY + T * 0.18, h: y0 + (nr - 1) * T - areaY - T * 0.36, face: stout, max: 260, share: 0.68, kick: mix(cobalt, "#050a20", 0.25), sub: mix(cobalt, "#050a20", 0.25), ks: 42, ss: 48, gap: 40 });
      // small words sit between the grout lines, not under them
      for (const [s, way] of [[c.kick, -1], [c.sub, 1]] as const) {
        if (!s) continue;
        const n = s.it.lines.length;
        const each = s.it.h / n;
        const clash = (by: number) => { let a = 0; for (let i = 0; i < n; i++) { const mid = s.y + by + (i + 0.52) * each; const off = Math.abs(((((mid - y0) / T) % 1) + 1) % 1 - 0.5) * T; a += Math.max(0, off - (T / 2 - each * 0.42)); } return a; };
        let best = 0;
        for (let k = -8; k <= 44; k += 2) if (clash(k * way) + Math.abs(k) * 0.05 < clash(best) + Math.abs(best) * 0.05) best = k * way;
        s.y += best;
      }
      const mask = maskOf(c.rows, 0.014);
      const mortar = sheet(st, (x) => { x.fillStyle = "#9b9485"; x.fillRect(0, 0, W, H); tooth(x, 0.9, 520); x.strokeStyle = "rgba(60,52,40,.2)"; x.lineWidth = 3; for (let k = 0; k < H + W; k += 26) { x.beginPath(); x.moveTo(0, k); x.quadraticCurveTo(W / 2, k - W * 0.3, W, k - W * 0.22); x.stroke(); } x.fillStyle = vgrad(x, 0, H, [[0, "rgba(255,246,226,.16)"], [1, "rgba(14,16,40,.3)"]]); x.fillRect(0, 0, W, H); });
      const wall = (lettered: boolean) => sheet(st, (x) => {
        const r = rngFrom(7);
        x.save();
        x.translate(0, y0);
        lay(x, tex.glaze, W, H + T, T * 6, glazeWhite);
        x.restore();
        for (let j = 0; j < nr; j++) for (let i = 0; i < cols; i++) {
          const k = kindOf(i, j);
          if (!k) { r(); continue; }
          x.drawImage(k === 1 ? dark : plain, i * T, y0 + j * T, T, T);
          x.fillStyle = r() > 0.5 ? `rgba(255,255,255,${r() * 0.1})` : `rgba(10,20,40,${r() * 0.12})`;
          x.fillRect(i * T, y0 + j * T, T, T);
        }
        if (lettered) {
          x.globalCompositeOperation = "multiply";
          x.globalAlpha = 0.22;
          x.filter = `blur(${5 * scale}px)`;
          x.drawImage(dyed(st, mask, cobalt), 0, 2, W, H);
          x.filter = "none";
          x.globalCompositeOperation = "source-over";
          x.globalAlpha = 1;
          x.drawImage(dyed(st, maskOf(c.rows, 0.036), mix(cobalt, "#03081f", 0.5)), 0, 0, W, H);
          x.drawImage(dyed(st, mask, (y) => { for (const l of c.rows.rows) { y.fillStyle = vgrad(y, l.y - l.s * 0.8, l.y + l.s * 0.2, [[0, mix(cobalt, "#3f7be8", 0.3)], [0.6, cobalt], [1, mix(cobalt, "#050d3a", 0.45)]]); y.fillRect(0, l.y - l.s, W, l.s * 1.4); } }), 0, 0, W, H);
          still(x, c.kick);
          still(x, c.sub);
        }
        // the grout cuts through everything fired on to the tiles, and each edge catches the light
        for (let j = 0; j < nr; j++) for (let i = 0; i < cols; i++) {
          const [a, d] = [i * T, y0 + j * T];
          const k = kindOf(i, j);
          const tilt = r() - 0.5;
          if (k || lettered) {
            x.strokeStyle = "#8d8779";
            x.lineWidth = 3.4;
            x.strokeRect(a, d, T, T);
            x.strokeStyle = "rgba(255,255,255,.55)";
            x.lineWidth = 2.2;
            x.beginPath(); x.moveTo(a + 4, d + T - 5); x.lineTo(a + 4, d + 4); x.lineTo(a + T - 5, d + 4); x.stroke();
            x.strokeStyle = "rgba(10,14,40,.34)";
            x.beginPath(); x.moveTo(a + T - 4, d + 5); x.lineTo(a + T - 4, d + T - 4); x.lineTo(a + 5, d + T - 4); x.stroke();
          }
          // a window somewhere behind, bent a little differently in every tile
          const g = x.createLinearGradient(a, d, a + T, d + T * (0.7 + tilt));
          const at = clamp(0.28 + tilt * 0.4);
          const s = (k ? 0.34 : 0.3) * clamp(1.1 - Math.hypot(i / cols - 0.3, j / nr - 0.22) * 1.3, 0.12, 1);
          g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(Math.max(0, at - 0.12), "rgba(255,255,255,0)"); g.addColorStop(at, `rgba(255,255,255,${s})`); g.addColorStop(at + 0.06, `rgba(255,255,255,${s * 0.5})`); g.addColorStop(at + 0.15, "rgba(255,255,255,0)");
          x.fillStyle = g;
          x.fillRect(a + 4, d + 4, T - 8, T - 8);
        }
        if (lettered) { x.globalAlpha = 0.5; x.drawImage(dyed(st, mask, cobalt), 0, 0, W, H); x.globalAlpha = 0.92; still(x, c.kick); still(x, c.sub); x.globalAlpha = 1; }
        if (niche && heroIm) {
          const [a, d, w, h] = [niche.c * T, y0 + niche.r * T, niche.w * T, niche.h * T];
          const hole = archPath(card.frame === "gothic" ? "gothic" : "cusp", a + w / 2, d + T * 0.16, w * 0.9, d + h);
          x.save();
          x.beginPath();
          x.rect(a - T, d - T, w + T * 2, h + T);
          x.clip();
          for (const [col, lw] of [["#0b1440", 30], [turq, 24], [mix(turq, "#ffffff", 0.72), 7]] as const) { x.strokeStyle = col; x.lineWidth = lw; x.stroke(hole); }
          x.clip(hole);
          cover(x, heroIm, hero.shot, a, d, w, h);
          x.shadowColor = "rgba(0,0,10,.95)";
          x.shadowBlur = 46 * scale;
          x.shadowOffsetX = 14 * scale;
          x.shadowOffsetY = 20 * scale;
          x.lineWidth = 20;
          x.strokeStyle = "rgba(4,8,30,.9)";
          x.stroke(hole);
          x.restore();
          x.fillStyle = vgrad(x, d + h - 6, d + h + 20, [[0, "#ffffff"], [0.3, turq], [1, mix(turq, "#021020", 0.6)]]);
          x.fillRect(a - 6, d + h - 8, w + 12, 20);
        }
        x.fillStyle = vgrad(x, 0, H, [[0, "rgba(255,246,226,.1)"], [0.5, "rgba(0,0,0,0)"], [1, "rgba(14,16,40,.24)"]]);
        x.fillRect(0, 0, W, H);
      });
      const [bare, full] = [wall(false), wall(true)];
      return {
        draw(ctx, age) {
          if (age > 2.1) {
            ctx.drawImage(bare, 0, 0, W, H);
            const k = span(age, 2.0, 3.1);
            write(ctx, full, W, H, c.rows, k);
            return;
          }
          // tiles go up from the niche outwards, each pressed home
          ctx.save();
          ctx.globalAlpha *= clamp(age * 3);
          ctx.drawImage(mortar, 0, 0, W, H);
          ctx.restore();
          const q = bare.width / W;
          const [oi, oj] = niche ? [niche.c + niche.w / 2, niche.r + niche.h / 2] : [cols / 2, nr / 2];
          const far = Math.hypot(Math.max(oi, cols - oi), Math.max(oj, nr - oj));
          for (let j = 0; j < nr; j++) for (let i = 0; i < cols; i++) {
            const late = (Math.hypot(i + 0.5 - oi, j + 0.5 - oj) / far) * 1.3 + ((i * 7 + j * 13) % 5) * 0.03;
            const e = span(age, 0.1 + late, 0.5 + late);
            if (e <= 0) continue;
            const z = 1 + (1 - easeBack(e)) * 0.34;
            const [a, d] = [i * T, y0 + j * T];
            ctx.save();
            ctx.globalAlpha *= clamp(e * 2.4);
            if (e < 1) drop(ctx, st, 22 * (1 - e) + 3, 16 * (1 - e) + 2, 0.5);
            const top = Math.max(0, d);
            const hh = Math.min(H, d + T) - top;
            ctx.translate(a + T / 2, d + T / 2);
            ctx.scale(z, z);
            ctx.drawImage(bare, a * q, top * q, T * q, hh * q, -T / 2, top - d - T / 2, T, hh);
            ctx.restore();
          }
        },
      };
    }

    /* ---------- a shadow box of cut paper ---------- */
    case "papercut": {
      const n = 5;
      const front = sheetOf(card);
      const [hx, hy, rx, ry] = wide ? [W * 0.745, H * 0.47, W * 0.155, H * 0.33] : [cx, H * 0.345, W * 0.315, H * 0.215];
      const lively = [mix(p.bloom[1], "#fff4d6", 0.62), mix(p.bloom[1], "#ffd9a0", 0.16), mix(p.bloom[0], p.bloom[1], 0.12), mix(p.bloom[0], p.deep, 0.5), front];
      const c = wide
        ? column({ x: W * 0.235, w: W * 0.37, y: H * 0.14, h: H * 0.7, face: stout, max: 240, share: 0.7, kick: mix(p.paper, "#ffffff", 0.4), ks: 42, ss: 50 })
        : column({ w: W * 0.84, y: H * 0.645, h: H * 0.29, face: stout, max: 220, lines: 2, share: 0.68, kick: mix(p.paper, "#ffffff", 0.4), ks: 38, ss: 44, gap: 30 });
      const r = rngFrom(23);
      const sheetOfPaper = (i: number) => {
        const k = i / (n - 1);
        const [a, d] = [rx * (1 + k * (wide ? 0.62 : 0.56)), ry * (1 + k * (wide ? 0.44 : 0.52))];
        const col = lively[i];
        const cut = sheet(st, (x) => {
          x.fillStyle = "#000";
          x.fillRect(-60, -60, W + 120, H + 120);
          x.globalCompositeOperation = "destination-out";
          // a scalloped window, each sheet's a little wider than the one behind
          x.beginPath();
          const lobes = 12 + i * 2;
          for (let s = 0; s <= 240; s++) { const t = (s / 240) * TAU; const w = 1 + 0.05 * Math.abs(Math.sin((t * lobes) / 2)); x.lineTo(hx + Math.cos(t) * a * w, hy + Math.sin(t) * d * w); }
          x.fill();
          x.globalCompositeOperation = "source-over";
          // sprays growing in from its edge
          const sprays = 5 + i * 2;
          for (let s = 0; s < sprays; s++) {
            const t = ((s + (i % 2) * 0.5) / sprays) * TAU + (r() - 0.5) * 0.12;
            const len = (0.36 + r() * 0.2) * Math.min(a, d) * (0.94 - k * 0.12);
            const [ex, ey] = [hx + Math.cos(t) * a * 1.05, hy + Math.sin(t) * d * 1.05];
            const into = Math.atan2(hy - ey, hx - ex) + (r() - 0.5) * 0.8;
            turned(x, ex, ey, into, () => {
              x.lineWidth = 7;
              x.lineCap = "round";
              x.strokeStyle = "#000";
              x.beginPath();
              x.moveTo(-40, 0);
              x.quadraticCurveTo(len * 0.5, len * 0.12, len, 0);
              x.stroke();
              const q = 5;
              for (let m = 1; m <= q; m++) for (const side of [-1, 1]) turned(x, (len * m) / (q + 0.6), len * 0.1 * Math.sin((m / q) * Math.PI), side * (0.75 - m * 0.05), () => {
                const l = len * (0.5 - m * 0.05);
                leafPath(x, l, l * 0.3);
                x.fill();
                x.globalCompositeOperation = "destination-out";
                x.lineWidth = 2.2;
                x.beginPath();
                x.moveTo(l * 0.2, 0);
                x.lineTo(l * 0.82, 0);
                                x.stroke();
                x.globalCompositeOperation = "source-over";
              });
              if ((s + i) % 3 === 0) {
                x.translate(len * 1.02, 0);
                const fs = len * 0.3;
                for (let m = 0; m < 7; m++) turned(x, 0, 0, (m / 7) * TAU, () => { leafPath(x, fs, fs * 0.36); x.fill(); });
                x.globalCompositeOperation = "destination-out";
                x.beginPath();
                x.arc(0, 0, fs * 0.17, 0, TAU);
                x.fill();
                for (let m = 0; m < 7; m++) turned(x, 0, 0, (m / 7) * TAU, () => { x.beginPath(); x.ellipse(fs * 0.55, 0, fs * 0.17, fs * 0.05, 0, 0, TAU); x.fill(); });
                x.globalCompositeOperation = "source-over";
              }
            });
          }
          if (i === n - 1) {
            // pin-pricked edge on the front sheet
            x.globalCompositeOperation = "destination-out";
            const m = 92;
            for (let s = 0; s < m; s++) { const t = (s / m) * TAU; x.beginPath(); x.arc(hx + Math.cos(t) * a * 1.14, hy + Math.sin(t) * d * 1.11, s % 2 ? 4 : 7, 0, TAU); x.fill(); }
          }
        });
        return sheet(st, (x) => {
          x.shadowColor = "rgba(8,0,10,.72)";
          x.shadowBlur = (26 + i * 5) * scale;
          x.shadowOffsetX = (7 + i * 1.5) * scale;
          x.shadowOffsetY = (13 + i * 2.5) * scale;
          const face = dyed(st, cut, (y) => {
            y.fillStyle = col;
            y.fillRect(0, 0, W, H);
            const g = y.createRadialGradient(hx, hy, Math.min(a, d) * 0.6, hx, hy, Math.hypot(W, H) * 0.75);
            g.addColorStop(0, rgba(mix(col, "#ffe9c0", 0.5), 0.62));
            g.addColorStop(0.4, rgba(mix(col, "#ffe9c0", 0.3), 0.12));
            g.addColorStop(1, "rgba(0,0,0,.28)");
            y.fillStyle = g;
            y.fillRect(0, 0, W, H);
            tooth(y, 0.5, 700);
          });
          x.drawImage(face, 0, 0, W, H);
          x.shadowColor = "transparent";
          // the cut edge of the card itself
          x.globalCompositeOperation = "source-atop";
          const rim = sheet(st, (y) => { y.drawImage(dyed(st, cut, mix(col, "#ffffff", 0.55)), 0, 0, W, H); y.globalCompositeOperation = "destination-out"; y.drawImage(cut, 1.6, 2, W, H); });
          x.globalAlpha = 0.5;
          x.drawImage(rim, 0, 0, W, H);
          x.globalCompositeOperation = "source-over";
          x.globalAlpha = 1;
        });
      };
      const sheets = Array.from({ length: n }, (_, i) => sheetOfPaper(i));
      const behind = sheet(st, (x) => {
        x.fillStyle = mix(p.bloom[1], "#fff4d8", 0.6);
        x.fillRect(0, 0, W, H);
        if (heroIm) cover(x, heroIm, hero.shot, hx - rx * 1.25, hy - ry * 1.25, rx * 2.5, ry * 2.5);
        glow(x, hx - rx * 0.3, hy - ry * 0.5, Math.max(rx, ry) * 1.5, "#ffe9b8", 0.34);
      });
      const mask = maskOf(c.rows);
      const plump = maskOf(c.rows, 0.16);
      const cream = mix(p.paper, "#fffdf4", 0.5);
      const piece = (shape: HTMLCanvasElement, col: string, deepness: number) => sheet(st, (x) => {
        x.shadowColor = "rgba(5,0,8,.8)";
        x.shadowBlur = deepness * 1.5 * scale;
        x.shadowOffsetX = deepness * 0.5 * scale;
        x.shadowOffsetY = deepness * scale;
        x.drawImage(dyed(st, shape, (y) => { y.fillStyle = col; y.fillRect(0, 0, W, H); tooth(y, 0.6, 600); }), 0, 0, W, H);
        x.shadowColor = "transparent";
        x.globalCompositeOperation = "source-atop";
        x.globalAlpha = 0.32;
        x.drawImage(sheet(st, (y) => { y.drawImage(dyed(st, shape, "#2a1020"), 0, 0, W, H); y.globalCompositeOperation = "destination-out"; y.drawImage(shape, -1.8, -2.2, W, H); }), 0, 0, W, H);
      });
      const [backing, face] = [piece(plump, lively[2], 9), piece(mask, cream, 7)];
      return {
        draw(ctx, age, idle) {
          appear(ctx, behind, age, 0.5);
          light(ctx, hx, hy, Math.max(rx, ry) * 1.1, "#ffe6ac", 0.16 + 0.07 * Math.sin(idle * 1.3) + 0.04 * Math.sin(idle * 3.1));
          sheets.forEach((s, i) => {
            const e = easeOut(span(age, 0.12 + i * 0.2, 1.3 + i * 0.2));
            if (e <= 0) return;
            const k = i / (n - 1);
            // nearer sheets shift more as you move your head
            const [sx, sy] = [Math.sin(idle * 0.42) * 9 * k, Math.cos(idle * 0.33) * 6 * k];
            const way = [[0, -1], [1, 0], [-1, 0], [0, 1], [0, 1]][i];
            const z = 1.03;
            ctx.save();
            ctx.globalAlpha *= clamp(e * 3);
            ctx.translate(cx + sx + way[0] * W * 0.9 * (1 - e), H / 2 + sy + way[1] * H * 0.9 * (1 - e));
            ctx.scale(z, z);
            ctx.drawImage(s, -cx, -H / 2, W, H);
            ctx.restore();
          });
          const [sx, sy] = [Math.sin(idle * 0.42) * 12, Math.cos(idle * 0.33) * 8];
          for (const [img, a0, lift] of [[backing, 1.2, 1], [face, 1.5, 1.35]] as const) {
            const e = span(age, a0, a0 + 0.8);
            if (e <= 0) continue;
            ctx.save();
            ctx.globalAlpha *= clamp(e * 2.4);
            ctx.translate(sx * lift, sy * lift - (1 - easeOut(e)) * 90);
            ctx.drawImage(img, 0, 0, W, H);
            ctx.restore();
          }
          put(ctx, c.kick, age - 0.3);
          put(ctx, c.sub, age - 0.3);
        },
      };
    }

    /* ---------- a palm-leaf book, untied ---------- */
    case "leaf": {
      const ink = "#2b160b";
      const pic = heroIm;
      const lw = W * (wide ? 0.86 : 1.06);
      const rowsOnly = pack(b.m, stout, text.title, { cx, top: 0, w: W * (wide ? 0.66 : 0.78), h: H * (wide ? 0.34 : 0.3), max: wide ? 170 : 210, lines: 3, lead: 1.42 });
      const k = b.small(text.kicker, { size: wide ? 40 : 42, color: ink, max: W * 0.74, lines: 2, caps: card.font !== "playful", delay: 0 });
      const s = b.small(text.subtitle, { size: wide ? 44 : 48, color: ink, max: W * 0.76, lines: 3, delay: 0 });
      type Strip = { h: number; kind: "blank" | "kick" | "name" | "sub" | "pic"; row?: number };
      const picH = pic ? (wide ? H * 0.3 : H * 0.2) : 0;
      const strips: Strip[] = [
        ...(wide ? [] : [{ h: 104, kind: "blank" as const }]),
        ...(pic ? [{ h: picH, kind: "pic" as const }] : []),
        ...(k ? [{ h: k.h + 56, kind: "kick" as const }] : []),
        ...rowsOnly.rows.map((l, row) => ({ h: Math.max(110, l.s * 1.36), kind: "name" as const, row })),
        ...(s ? [{ h: s.h + 62, kind: "sub" as const }] : []),
      ];
      const room = H * 0.985;
      const sum = () => strips.reduce((a, l) => a + l.h + 12, 0);
      if (sum() > room) { const q = (room - strips.length * 12) / (sum() - strips.length * 12); for (const l of strips) l.h *= q; }
      for (let i = 0; sum() < room - 100 && i < 6; i++) strips.push({ h: Math.min(112, room - sum() - 12), kind: "blank" });
      let y = (H - sum()) / 2;
      const r = rngFrom(17);
      const set = strips.map((l) => { const at = { ...l, y, dx: (r() - 0.5) * 46, tilt: (r() - 0.5) * 0.009 }; y += l.h + 12; return at; });
      const placed = set.filter((l) => l.kind === "name").map((l) => { const o = rowsOnly.rows[l.row!]; const q = Math.min(1, l.h / (o.s * 1.26)); return { ...o, s: o.s * q, w: o.w * q, x: cx, y: l.y + l.h * 0.5 + o.s * q * 0.29 }; });
      const rows: Rows = { ...rowsOnly, rows: placed, top: placed[0].y - placed[0].s, h: placed.at(-1)!.y - placed[0].y + placed[0].s };
      const mask = maskOf(rows, 0.012);
      const old = (x: Ctx, w: number, h: number, seed: number) => {
        // one leaf: fibres along it, browned at the edge where hands have been
        const v = rngFrom(seed);
        x.save();
        x.beginPath();
        x.moveTo(8, 4 + v() * 4);
        for (let a = 0; a <= 1.001; a += 0.05) x.lineTo(8 + (w - 16) * a, 3 + v() * 3.4);
        x.lineTo(w - 2, h * 0.3);
        x.lineTo(w - 4 - v() * 6, h * 0.72);
        for (let a = 1; a >= -0.001; a -= 0.05) x.lineTo(8 + (w - 16) * a, h - 3 - v() * 3.4);
        x.lineTo(3 + v() * 5, h * 0.6);
        x.closePath();
        x.clip();
        x.fillStyle = "#cfa96c";
        x.fillRect(0, 0, w, h);
        if (tex.palm) { const row = tex.palm.naturalHeight / 5; const pick = Math.floor(v() * 5); for (let a = -v() * 500; a < w; a += 1180) x.drawImage(tex.palm, 0, row * pick + row * 0.07, tex.palm.naturalWidth, row * 0.86, a, 0, 1182, h); }
        x.fillStyle = vgrad(x, 0, h, [[0, "rgba(74,36,10,.55)"], [0.07, "rgba(255,232,180,.3)"], [0.24, "rgba(255,240,205,.16)"], [0.86, "rgba(90,48,16,.06)"], [1, "rgba(58,26,6,.6)"]]);
        x.fillRect(0, 0, w, h);
        for (const [a, d] of [[0, 1], [w, -1]] as const) { const g = x.createLinearGradient(a, 0, a + d * 130, 0); g.addColorStop(0, "rgba(66,30,8,.6)"); g.addColorStop(1, "rgba(66,30,8,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); }
        x.restore();
      };
      const holes = [cx - lw * 0.27, cx + lw * 0.27].map((a) => (wide ? a : clamp(a, W * 0.24, W * 0.76)));
      const [lo, hi] = [Math.max(W * 0.05, cx - lw / 2 + 40), Math.min(W * 0.95, cx + lw / 2 - 40)];
      const script = (x: Ctx, a: number, d: number, w: number, h: number, seed: number) => {
        // lines of old writing, too small and worn to read
        const v = rngFrom(seed);
        x.strokeStyle = ink;
        x.lineCap = "round";
        const n = Math.max(2, Math.floor(h / 26));
        for (let i = 0; i < n; i++) {
          const ly = d + ((i + 0.5) / n) * h;
          x.globalAlpha = 0.5;
          x.lineWidth = 1.5;
          for (let u = a; u < a + w; ) {
            const word = Math.min(30 + v() * 64, a + w - u);
            if (word < 18) break;
            if (holes.some((q) => Math.abs(u + word / 2 - q) < 70)) { u += 26; continue; }
            x.beginPath();
            x.moveTo(u, ly - 6);
            x.lineTo(u + word, ly - 6);
            for (let q = u + 4; q < u + word - 4; q += 9) { x.moveTo(q, ly - 6); x.quadraticCurveTo(q + (v() - 0.3) * 13, ly + v() * 6, q + (v() - 0.5) * 6, ly + 6 + v() * 3); if (v() > 0.6) { x.moveTo(q + 5, ly); x.arc(q + 3, ly, 3, 0, 4 + v() * 2); } }
            x.stroke();
            u += word + 12;
          }
        }
        x.globalAlpha = 1;
      };
      const red = sunk2(mix(p.bloom[0], "#7a0f1c", 0.5), 0.07);
      const book = sheet(st, (x) => {
        // the red cloth such books are kept in
        x.fillStyle = red;
        x.fillRect(0, 0, W, H);
        x.globalCompositeOperation = "hard-light";
        lay(x, tex.silk, W, H, 700, "#808080");
        x.globalCompositeOperation = "source-over";
        glow(x, W * 0.3, H * 0.2, Math.max(W, H) * 0.7, "#ffcf9a", 0.3);
        set.forEach((l, i) => {
          turned(x, cx + l.dx * 0.4, l.y + l.h / 2, l.tilt, () => {
            const one = sheet({ W: lw, H: l.h, scale }, (q) => old(q, lw, l.h, i + 3), lw, l.h);
            drop(x, st, 20, 11, 0.72);
            x.drawImage(one, -lw / 2, -l.h / 2, lw, l.h);
            x.shadowColor = "transparent";
          });
          if (l.kind === "blank") script(x, lo, l.y + 14, hi - lo, l.h - 28, i + 40);
          if (l.kind === "pic" && pic) {
            // a painted panel in the middle of its leaf, writing on either side
            const w = Math.min(W * (wide ? 0.44 : 0.6), (l.h - 30) * 1.9);
            x.save();
            x.beginPath();
            x.rect(cx - w / 2, l.y + 17, w, l.h - 34);
            x.clip();
            cover(x, pic, hero.shot, cx - w / 2, l.y + 17, w, l.h - 34);
            x.globalCompositeOperation = "multiply";
            x.fillStyle = "#f0d6a4";
            x.fillRect(0, 0, W, H);
            x.globalCompositeOperation = "soft-light";
            x.globalAlpha = 0.5;
            lay(x, tex.palm, W, H, 1180, "#808080");
            x.restore();
            for (const [o, lwid, col] of [[0, 7, mix(red, "#b3261e", 0.4)], [8, 2, ink]] as const) { x.strokeStyle = col; x.lineWidth = lwid; x.strokeRect(cx - w / 2 - o, l.y + 17 - o * 0.6, w + o * 2, l.h - 34 + o * 1.2); }
            for (const side of [-1, 1]) { const a = side < 0 ? lo : cx + w / 2 + 24; const len = side < 0 ? cx - w / 2 - 24 - a : hi - a; if (len > 80) script(x, a, l.y + 24, len, l.h - 48, i + 60 + side); }
          }
        });
      });
      const quiet = (t2: TextItem | null, kind: "kick" | "sub"): Small | null => { const l = set.find((q) => q.kind === kind); return t2 && l ? { it: t2, x: cx, y: l.y + (l.h - t2.h) / 2 } : null; };
      const cut = sunk(st, mask, { depth: 2.2, dark: "#3b1d08", lite: "#fff0c8", darkA: 0.5, liteA: 0.95, fill: (q) => { q.fillStyle = "rgba(150,104,56,.75)"; q.fillRect(0, 0, W, H); } });
      const inked = sunk(st, mask, { depth: 2, dark: "#000000", lite: "#fff0c8", darkA: 0.55, liteA: 0.8, fill: ink });
      const cord = sheet(st, (x) => {
        const live = set.filter((l) => l.kind === "blank" || l.kind === "pic");
        for (const a of holes) {
          for (const l of live.filter((q) => q.kind === "blank")) {
            const hy = l.y + l.h / 2;
            x.fillStyle = "#160a04";
            x.beginPath();
            x.arc(a, hy, 10, 0, TAU);
            x.fill();
            x.strokeStyle = "rgba(255,236,190,.6)";
            x.lineWidth = 2;
            x.beginPath();
            x.arc(a, hy, 11, 0.2, 1.8);
            x.stroke();
          }
        }
        // a twisted cord lies loose across the last leaves
        const pts: [number, number][] = Array.from({ length: 90 }, (_, i) => { const u = i / 89; return wide ? [W * (0.02 + u * 0.075) + Math.sin(u * 7) * 16, H * (-0.05 + u * 1.1)] : [W * (-0.05 + u * 1.1), H * 0.958 + Math.sin(u * 7.2) * 22 - u * 24]; });
        for (const [col, w, dx, dy] of [["rgba(0,0,0,.5)", 20, 6, 10], [mix(b.brass, "#5a2a08", 0.45), 17, 0, 0], [mix(b.brass, "#ffe2a0", 0.25), 10, -1.5, -2.5]] as const) { x.strokeStyle = col; x.lineWidth = w; x.lineJoin = "round"; x.beginPath(); pts.forEach(([a, d], i) => (i ? x.lineTo(a + dx, d + dy) : x.moveTo(a + dx, d + dy))); x.stroke(); }
        x.lineWidth = 3;
        for (let i = 1; i < pts.length; i++) { const [a, d] = pts[i]; const t = Math.atan2(d - pts[i - 1][1], a - pts[i - 1][0]); turned(x, a, d, t + 0.9, () => { x.strokeStyle = "rgba(60,24,2,.7)"; x.beginPath(); x.moveTo(-8, 0); x.lineTo(8, 0); x.stroke(); }); }
      });
      return {
        draw(ctx, age) {
          appear(ctx, book, age);
          ctx.save();
          ctx.globalAlpha *= ease(age / 0.8);
          ctx.drawImage(cord, 0, 0, W, H);
          ctx.restore();
          const rub = span(age, 1.9, 3);
          const at = rub < 1 ? write(ctx, cut, W, H, rows, span(age, 0.4, 1.9)) : null;
          shed(ctx, at, age, ["#e9cf9a", "#b98a4e"], 10, 70);
          const hand = write(ctx, inked, W, H, rows, rub);
          if (hand) { ctx.save(); ctx.globalAlpha *= 0.5; ctx.drawImage(sprite("#160a04"), hand.x - 90, hand.y - hand.s * 0.55, 150, hand.s * 1.1); ctx.restore(); }
          put(ctx, quiet(k, "kick"), age);
          put(ctx, quiet(s, "sub"), age - 0.9);
        },
      };
    }

    /* ---------- hand-stamped cotton ---------- */
    case "blockprint": {
      const cloth = "#f1eadb";
      // the card's own two dyes, on cloth steeped in the palest of its sky
      const steep = mix("#ffffff", p.sky[2], 0.55);
      const indigo = readable(vivid(mix(p.deep, "#1b2f78", 0.12)), mix(cloth, steep, 0.5), 8);
      const madder = readable(vivid(mix(p.bloom[0], "#b02a1c", 0.3)), mix(cloth, steep, 0.5), 4.2);
      const bh = wide ? 150 : 200;
      const c = column({ w: wide ? W * 0.72 : W * 0.78, y: bh + (wide ? 44 : 130), h: H - bh * 2 - (wide ? 90 : 290), face: stout, max: wide ? 210 : 250, lead: 1.16, share: 0.66, kick: indigo, sub: indigo, ks: 44, ss: 50, gap: wide ? 30 : 64 });
      const r = rngFrom(6);
      /** Ink off a wooden block: thin where the wood was dry, heavy round the rim, never quite even. */
      const stamped = (S: Stage, shape: HTMLCanvasElement, col: string, w: number, h: number, seed: number) => {
        const out = dyed(S, shape, (x) => {
          const v = rngFrom(seed);
          x.fillStyle = col;
          x.fillRect(0, 0, w, h);
          for (let i = 0; i < (w * h) / 5200 + 3; i++) { const q = 20 + v() * 50; x.globalAlpha = 0.1 + v() * 0.14; x.drawImage(sprite(v() > 0.55 ? "#ffffff" : mix(col, "#000000", 0.6)), v() * w - q, v() * h - q, q * 2, q * 2); }
          x.globalAlpha = 1;
        }, w, h);
        thin(out.getContext("2d")!, S, specks(0.9, 130, 11), 1.5);
        return out;
      };
      const booti = (s: number, kind: number) => {
        const S: Stage = { W: s, H: s, scale };
        const two = [0, 1].map((ink) => sheet(S, (x) => {
          x.translate(s / 2, s / 2);
          x.fillStyle = x.strokeStyle = "#000";
          x.lineWidth = s * 0.028;
          x.lineCap = "round";
          if (kind === 0) {
            if (!ink) { ambi(x, s * 0.86); x.stroke(); for (let i = 0; i < 9; i++) turned(x, 0, s * 0.1, (i / 9) * TAU, () => { x.beginPath(); x.arc(s * 0.27, 0, s * 0.018, 0, TAU); x.fill(); }); } else { for (let i = 0; i < 7; i++) turned(x, 0, s * 0.12, (i / 7) * TAU, () => { x.translate(s * 0.05, 0); leafPath(x, s * 0.15, s * 0.045); x.fill(); }); x.beginPath(); x.arc(0, s * 0.12, s * 0.032, 0, TAU); x.fill(); }
          } else if (!ink) { x.beginPath(); x.moveTo(0, s * 0.44); x.quadraticCurveTo(s * 0.03, s * 0.2, 0, -s * 0.02); x.stroke(); for (const [d, side] of [[0.34, 1], [0.24, -1], [0.14, 1]] as const) turned(x, 0, s * d, side > 0 ? -0.6 : Math.PI + 0.6, () => { leafPath(x, s * 0.24, s * 0.065); x.fill(); }); } else { for (let i = 0; i < 9; i++) turned(x, 0, -s * 0.2, (i / 9) * TAU, () => { x.translate(s * 0.05, 0); leafPath(x, s * 0.17, s * 0.05); x.fill(); }); }
        }, s, s));
        return sheet(S, (x) => { x.globalCompositeOperation = "multiply"; x.drawImage(stamped(S, two[0], indigo, s, s, kind + 2), 0, 0, s, s); x.drawImage(stamped(S, two[1], madder, s, s, kind + 7), s * 0.014, -s * 0.01, s, s); }, s, s);
      };
      const [mango, flower] = [booti(bh * 0.66, 0), booti(bh * 0.56, 1)];
      /** The border block: ground printed, flowers left bare, with a second block of red dropped into them. */
      const border = (S: Stage, w: number) => {
        const n = Math.round(w / (bh * 0.8));
        const q = w / n;
        const [top, low] = [bh * 0.17, bh * 0.8];
        const mid = (top + low) / 2;
        const each = (x: Ctx, f: (i: number) => void) => { for (let i = -1; i <= n; i++) { x.save(); x.translate((i + 0.5) * q, mid); f(i); x.restore(); } };
        const ground = sheet(S, (x) => {
          x.fillRect(0, 0, w, 9);
          x.fillRect(0, top, w, low - top);
          x.fillRect(0, low + 9, w, 4);
          for (let a = 0; a < w; a += 22) { x.beginPath(); x.arc(a + 6, top / 2 + 5, 5.5, 0, TAU); x.fill(); }
          // little arches along the inner side
          const m = Math.round(w / 46);
          for (let i = 0; i < m; i++) { const u = (i + 0.5) * (w / m); x.beginPath(); x.moveTo(u - 15, low + 17); x.quadraticCurveTo(u - 13, bh - 13, u, bh - 3); x.quadraticCurveTo(u + 13, bh - 13, u + 15, low + 17); x.fill(); }
          x.globalCompositeOperation = "destination-out";
          each(x, (i) => {
            if (i % 2) { ambi(x, bh * 0.54); x.fill(); } else for (let k2 = 0; k2 < 10; k2++) turned(x, 0, 0, (k2 / 10) * TAU, () => { x.translate(bh * 0.05, 0); leafPath(x, bh * 0.19, bh * 0.052); x.fill(); });
            turned(x, q / 2, 0, -Math.PI / 2, () => { x.lineWidth = 4; x.beginPath(); x.moveTo(-bh * 0.26, 0); x.lineTo(bh * 0.24, 0); x.stroke(); for (const d of [-0.18, -0.06, 0.06]) for (const z of [-1, 1]) turned(x, bh * d, 0, z * 0.8, () => { leafPath(x, bh * 0.13, bh * 0.032); x.fill(); }); });
          });
          x.globalCompositeOperation = "source-over";
          each(x, (i) => { if (i % 2) { ambi(x, bh * 0.41); x.lineWidth = 4.5; x.stroke(); } });
        }, w, bh);
        const drops = sheet(S, (x) => each(x, (i) => {
          if (i % 2) { turned(x, 0, bh * 0.05, 0, () => { for (let k2 = 0; k2 < 7; k2++) turned(x, 0, 0, (k2 / 7) * TAU, () => { x.translate(bh * 0.02, 0); leafPath(x, bh * 0.085, bh * 0.03); x.fill(); }); }); } else { x.beginPath(); x.arc(0, 0, bh * 0.05, 0, TAU); x.fill(); for (let k2 = 0; k2 < 10; k2++) turned(x, 0, 0, (k2 / 10) * TAU, () => { x.translate(bh * 0.08, 0); leafPath(x, bh * 0.11, bh * 0.022); x.fill(); }); }
        }), w, bh);
        return sheet(S, (x) => { x.globalCompositeOperation = "multiply"; x.globalAlpha = 0.4; x.drawImage(dyed(S, ground, indigo, w, bh), 0, 0, w, bh); x.globalAlpha = 1; x.drawImage(stamped(S, ground, indigo, w, bh, 19), 0, 0, w, bh); x.drawImage(stamped(S, drops, madder, w, bh, 23), 2.5, -2, w, bh); }, w, bh);
      };
      const fabric = sheet(st, (x) => {
        x.fillStyle = cloth;
        x.fillRect(0, 0, W, H);
        lay(x, tex.calico, W, H, 720, cloth);
        x.globalCompositeOperation = "multiply";
        x.fillStyle = steep;
        x.fillRect(0, 0, W, H);
        const S: Stage = { W, H: bh, scale };
        const edge = border(S, W);
        for (const end of [0, 1]) turned(x, cx, end ? H - bh / 2 - 20 : bh / 2 + 20, end ? Math.PI : 0, () => {
          x.drawImage(edge, -cx, -bh / 2, W, bh);
        });
        // a light scatter of flowers down the sides, clear of the words
        const step = wide ? 150 : 180;
        const widest = Math.max(...c.rows.rows.map((l) => l.w), 300) / 2 + 76;
        for (let j = 0, y = bh + 120; y < H - bh - 90; y += step * 0.66, j++) for (let i = 0; i < Math.ceil(W / step) + 1; i++) { const a = i * step + (j % 2 ? step / 2 : 0); const near = Math.abs(a - cx) < widest && y > (c.kick?.y ?? c.rows.top) - 80 && y < c.bottom + 70; if (near) continue; x.globalAlpha = 0.78 + r() * 0.22; const [im, q] = j % 2 ? [mango, 84] : [flower, 104]; turned(x, a + (r() - 0.5) * 7, y + (r() - 0.5) * 7, (r() - 0.5) * 0.09, () => x.drawImage(im, -q / 2, -q / 2, q, q)); }
        x.globalAlpha = 1;
        // soft creases where it was folded
        x.globalCompositeOperation = "source-over";
        for (const [a, d, l, t] of [[W * 0.5, H * 0.5, H, Math.PI / 2], [W * 0.5, H * 0.345, W, 0.006], [W * 0.5, H * 0.69, W, -0.004]] as const) turned(x, a, d, t, () => { x.fillStyle = vgrad(x, -42, 42, [[0, "rgba(70,50,30,0)"], [0.42, "rgba(70,50,30,.13)"], [0.5, "rgba(255,255,255,.6)"], [0.58, "rgba(255,255,255,.16)"], [1, "rgba(255,255,255,0)"]]); x.fillRect(-l / 2, -42, l, 84); });
        x.fillStyle = vgrad(x, 0, H, [[0, "rgba(255,252,240,.3)"], [0.4, "rgba(255,255,255,0)"], [1, "rgba(80,55,30,.26)"]]);
        x.fillRect(0, 0, W, H);
      });
      const printed = c.rows.rows.map((l, i) => {
        const [w, h] = [l.w + 90, l.s * 1.42];
        const S: Stage = { W: w, H: h, scale };
        const one: Rows = { ...c.rows, rows: [{ ...l, x: w / 2, y: l.s * 0.98 }] };
        const shape = (k2: number) => sheet(S, (x) => { x.fillStyle = x.strokeStyle = "#000"; letters(x, one, k2); }, w, h);
        return { l, w, h, pic: sheet(S, (x) => { x.globalCompositeOperation = "multiply"; x.globalAlpha = 0.85; x.drawImage(stamped(S, shape(0.05), madder, w, h, i + 31), 5, 6, w, h); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.drawImage(stamped(S, shape(0.012), indigo, w, h, i + 41), 0, 0, w, h); }, w, h), a: (r() - 0.5) * 0.012, x: l.x - w / 2, y: l.y - l.s * 0.98 };
      });
      const block = (w: number, h: number) => sheet({ W: w, H: h, scale }, (x) => {
        // the back of the carved block, with its turned handle
        x.beginPath();
        x.roundRect(0, 0, w, h, 14);
        x.clip();
        lay(x, tex.wood, w, h, 620, "#7a4b28");
        x.fillStyle = "rgba(206,146,86,.45)";
        x.fillRect(0, 0, w, h);
        x.lineWidth = 9;
        x.strokeStyle = vgrad(x, 0, h, [[0, "rgba(255,230,190,.7)"], [0.5, "rgba(90,45,15,.1)"], [1, "rgba(40,16,4,.8)"]]);
        x.strokeRect(3, 3, w - 6, h - 6);
        const hr = h * 0.27;
        const g = Math.min(w * 0.3, h * 0.9);
        for (const [o, al] of [[18, 0.25], [10, 0.35]] as const) { x.fillStyle = `rgba(20,6,0,${al})`; x.beginPath(); x.roundRect(w / 2 - g + o * 0.7, h / 2 - hr + o, g * 2, hr * 2, hr); x.fill(); }
        x.save();
        x.beginPath();
        x.roundRect(w / 2 - g, h / 2 - hr, g * 2, hr * 2, hr);
        x.clip();
        lay(x, tex.wood, w, h, 480, "#8a5a32");
        x.fillStyle = vgrad(x, h / 2 - hr, h / 2 + hr, [[0, "rgba(255,226,178,.75)"], [0.25, "rgba(255,216,160,.35)"], [0.6, "rgba(80,38,10,.1)"], [1, "rgba(30,10,0,.78)"]]);
        x.fillRect(0, 0, w, h);
        x.restore();
      }, w, h);
      const tools = printed.map((q) => block(q.w, q.h));
      return {
        draw(ctx, age) {
          appear(ctx, fabric, age);
          put(ctx, c.kick, age);
          const beat = Math.min(0.85, 2.2 / printed.length);
          printed.forEach((q, i) => {
            const t0 = 0.45 + i * beat;
            const hit = t0 + beat * 0.42;
            ctx.save();
            ctx.translate(q.x + q.w / 2, q.y + q.h / 2);
            ctx.rotate(q.a);
            if (age >= hit) { ctx.globalCompositeOperation = "multiply"; ctx.drawImage(q.pic, -q.w / 2, -q.h / 2, q.w, q.h); ctx.globalCompositeOperation = "source-over"; }
            const k = span(age, t0, t0 + beat * 1.15);
            if (k > 0 && k < 1) {
              // down hard, a beat under the heel of the hand, then up and away
              const up = k < 0.36 ? 1 - ease(k / 0.36) : ease(span(k, 0.5, 1));
              ctx.translate(up * (k < 0.36 ? -60 : 130), -up * (k < 0.36 ? 220 : 330));
              ctx.rotate(up * 0.08);
              ctx.scale(1 + up * 0.28, 1 + up * 0.28);
              ctx.globalAlpha *= 1 - span(k, 0.78, 1);
              if (k < 0.36) ctx.globalAlpha *= clamp(k * 9);
              drop(ctx, st, 10 + up * 60, 6 + up * 110, 0.5 - up * 0.2);
              ctx.drawImage(tools[i], -q.w / 2, -q.h / 2, q.w, q.h);
            }
            ctx.restore();
          });
          put(ctx, c.sub, age - 0.3);
        },
      };
    }
  }
  return null;
}

/* ---------- small helpers ---------- */
const rgba = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
/** Sign-painters do not mix grey into anything. */
function vivid(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255];
  const mid = (Math.max(...c) + Math.min(...c)) / 2;
  return "#" + c.map((v) => Math.round(clamp(mid + (v - mid) * 1.35, 0, 255)).toString(16).padStart(2, "0")).join("");
}
/** Letter shapes on a surface of any size. */
function maskOf2(S: Stage, r: Rows, stroke: number): HTMLCanvasElement {
  return sheet(S, (x) => { x.fillStyle = x.strokeStyle = "#000"; letters(x, r, stroke); });
}
/** A heap rather than a cut: bright along the upper left edge, shaded along the lower right. */
function sunkUp(S: Stage, mask: HTMLCanvasElement, fill: string | ((x: Ctx) => void)): HTMLCanvasElement {
  const rim = (col: string, d: number) => sheet(S, (x) => { x.drawImage(dyed(S, mask, col, S.W, S.H), 0, 0, S.W, S.H); x.globalCompositeOperation = "destination-out"; x.globalAlpha = 0.5; for (const k of [0.6, 1.2]) x.drawImage(mask, d * k, d * 1.2 * k, S.W, S.H); });
  return sheet(S, (x) => {
    x.drawImage(dyed(S, mask, fill, S.W, S.H), 0, 0, S.W, S.H);
    x.globalAlpha = 0.34;
    x.drawImage(rim("#ffffff", 2.2), 0, 0, S.W, S.H);
    x.globalAlpha = 0.24;
    x.drawImage(rim("#2a0a04", -3), 0, 0, S.W, S.H);
  });
}
/** Loose grains: tiny lights and darks over everything poured. */
function grit(img: HTMLCanvasElement, st: Stage) {
  const x = img.getContext("2d")!;
  const k = Math.max(1, st.scale * 1.1);
  for (const [tile, mode, a] of [[specks(0.34, 0, 21), "source-atop", 0.13], [specks(0.1, 0, 22), "destination-out", 0.34]] as const) {
    x.save();
    x.setTransform(k, 0, 0, k, 0, 0);
    x.globalCompositeOperation = mode;
    x.globalAlpha = a;
    x.fillStyle = x.createPattern(tile, "repeat")!;
    x.fillRect(0, 0, img.width / k, img.height / k);
    x.restore();
  }
}
/** Loose grains never keep a clean edge: the outline is eaten into and spills a little. */
function frayed(S: Stage, mask: HTMLCanvasElement): HTMLCanvasElement {
  const spill = sheet(S, (x) => { const d = 2; for (let i = 0; i < 8; i++) x.drawImage(mask, Math.cos((i / 8) * TAU) * d, Math.sin((i / 8) * TAU) * d, S.W, S.H); }, S.W, S.H);
  thin(spill.getContext("2d")!, S, specks(0.34, 0, 27), 1);
  return sheet(S, (x) => { x.drawImage(spill, 0, 0, S.W, S.H); x.drawImage(mask, 0, 0, S.W, S.H); }, S.W, S.H);
}
