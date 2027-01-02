/**
 * Where the names are written. Each design puts them on or in a real thing from the
 * day itself (sand, a marquee, a front door) and says what the later scenes are set on.
 */
import { alpha, luminance, mix, readable, type Card, type Design } from "../card";
import type { Shot } from "../photos";
import { petal } from "./air";
import { tinted } from "./openers";
import { archPath, canvas, clamp, ease, easeBack, easeOut, foil, gilt, glow, light, rngFrom, span, sprite, TAU, vgrad, type Ctx } from "./paint";
import { enamelOf, festTitle, sheetOf, silkOf } from "./designs-fest";
import { loadImage, soften, type Picture, type Plate, type Stage } from "./photo";
import { balloonLetter, BLOCK, dyed, graphemes, HAND, letters, pack, PRESS, scatter, sheet, shift, sunk, THIN, type Rows } from "./lettering";
import { drawText, FACES, layout, setFont, type Face, type Fill, type TextItem } from "./type";

type Tex = "paper" | "jaal" | "velvet" | "powder1" | "powder2" | "drops" | "brooch" | "marble" | "stone" | "sand" | "linen" | "wood" | "brick" | "slate" | "earth" | "silk" | "enamel" | "glaze" | "palm" | "calico" | "glaze-page" | "palm-page";
/** What a scene after the names stands on, and how a function's photograph is set into it. */
export type Ground = "photo" | "marble" | "stone" | "linen" | "wood" | "sand" | "brick" | "cotton" | "news" | "night" | "white" | "baize" | "wash" | "slate" | "earth" | "silk" | "enamel" | "glaze" | "sheet" | "palm" | "calico";
export type Inset = "low" | "band" | "window" | "print";
type Look = {
  tex: Tex[]; ground: Ground; inset: Inset; date: "ring" | "big" | "left";
  /** Lettering for the later scenes, where the card's own faces would break the spell. */
  display?: Face; body?: Face;
};

export const LOOKS: Record<Design, Look> = {
  gilt: { tex: [], ground: "photo", inset: "low", date: "ring" },
  marble: { tex: ["marble"], ground: "marble", inset: "band", date: "ring" },
  window: { tex: ["jaal"], ground: "night", inset: "window", date: "ring" },
  petals: { tex: ["stone"], ground: "stone", inset: "low", date: "big" },
  press: { tex: ["linen", "paper"], ground: "cotton", inset: "band", date: "ring" },
  print: { tex: ["wood", "paper"], ground: "wood", inset: "print", date: "left", display: HAND, body: HAND },
  sand: { tex: ["sand"], ground: "sand", inset: "print", date: "big", display: HAND, body: HAND },
  flames: { tex: [], ground: "photo", inset: "low", date: "big" },
  court: { tex: ["linen", "jaal"], ground: "baize", inset: "print", date: "big" },
  powder: { tex: ["powder1", "powder2"], ground: "white", inset: "band", date: "left" },
  still: { tex: [], ground: "photo", inset: "low", date: "left" },
  frost: { tex: ["drops"], ground: "photo", inset: "low", date: "left", display: HAND, body: HAND },
  marquee: { tex: [], ground: "photo", inset: "low", date: "big" },
  brass: { tex: ["wood", "brooch"], ground: "wood", inset: "window", date: "ring" },
  blocks: { tex: ["wood"], ground: "wash", inset: "print", date: "big" },
  stitch: { tex: ["linen", "wood"], ground: "linen", inset: "window", date: "ring" },
  magazine: { tex: [], ground: "white", inset: "band", date: "left", display: PRESS },
  balloons: { tex: [], ground: "wash", inset: "print", date: "big" },
  neon: { tex: ["brick"], ground: "brick", inset: "band", date: "big" },
  letter: { tex: ["wood", "paper"], ground: "cotton", inset: "print", date: "left", body: HAND },
  mask: { tex: [], ground: "night", inset: "band", date: "left" },
  chalk: { tex: ["slate", "wood"], ground: "slate", inset: "print", date: "left", display: HAND, body: HAND },
  rangoli: { tex: ["earth"], ground: "earth", inset: "band", date: "ring" },
  zari: { tex: ["silk"], ground: "silk", inset: "band", date: "ring" },
  truck: { tex: ["enamel"], ground: "enamel", inset: "print", date: "big" },
  tiles: { tex: ["glaze"], ground: "glaze", inset: "window", date: "ring" },
  papercut: { tex: ["paper"], ground: "sheet", inset: "window", date: "big" },
  leaf: { tex: ["palm", "silk"], ground: "palm", inset: "band", date: "ring" },
  blockprint: { tex: ["calico", "wood"], ground: "calico", inset: "print", date: "big" },
  news: { tex: ["wood", "paper"], ground: "news", inset: "band", date: "left", display: PRESS, body: { ...PRESS, weight: 800, size: 0.86 } },
};
const GROUND_TEX: Partial<Record<Ground, Tex>> = { marble: "marble", stone: "stone", linen: "linen", wood: "wood", sand: "sand", brick: "brick", cotton: "paper", news: "paper", baize: "linen", slate: "slate", earth: "earth", silk: "silk", enamel: "enamel", glaze: "glaze-page", sheet: "paper", palm: "palm-page", calico: "calico" };

/** Faces outside the card's own set that its design letters with. */
const EXTRA: Partial<Record<Design, Face[]>> = {
  petals: [FACES.heritage.display], flames: [THIN], court: [PRESS, FACES.heritage.display], print: [HAND], letter: [HAND, FACES.romance.display], sand: [HAND], frost: [HAND],
  chalk: [HAND, FACES.heritage.display], truck: [BLOCK, FACES.heritage.display], rangoli: [FACES.heritage.display], zari: [FACES.heritage.display], tiles: [FACES.heritage.display], papercut: [FACES.heritage.display], leaf: [FACES.heritage.display], blockprint: [FACES.heritage.display],
  powder: [BLOCK], mask: [BLOCK], marquee: [BLOCK], blocks: [FACES.playful.display, HAND], balloons: [FACES.playful.display], stitch: [FACES.romance.display], magazine: [PRESS, BLOCK, THIN], neon: [FACES.modern.script, BLOCK], news: [PRESS, BLOCK],
};
export const facesFor = (card: Card): Face[] => EXTRA[card.design] ?? [];

export type Textures = Partial<Record<Tex, Picture>>;
export async function loadDesign(card: Card): Promise<Textures> {
  const look = LOOKS[card.design];
  const names = new Set<Tex>(look.tex);
  const own = GROUND_TEX[look.ground];
  if (own) names.add(own);
  const got: Textures = {};
  await Promise.all([...names].map(async (n) => {
    const im = await loadImage(`/textures/${n}.webp`);
    if (im) got[n] = im;
  }));
  return got;
}
/** Designs that show a person or a moment as well as the cover, so need that picture loaded. */
export const wantsPortrait = (c: Card) => ["print", "magazine", "news", "letter", "press", "court"].includes(c.design);

/** Lay a material across an area at its natural size. */
function lay(x: Ctx, im: Picture | undefined, w: number, h: number, size = 1200, or = "#777777") {
  if (!im) {
    x.fillStyle = or;
    x.fillRect(0, 0, w, h);
    return;
  }
  for (let j = 0; j * size < h; j++) for (let i = 0; i * size < w; i++) x.drawImage(im, i * size, j * size, size + 1, size + 1);
}
/** Press the tooth of paper into whatever is already painted. */
function tooth(x: Ctx, im: Picture | undefined, w: number, h: number) {
  if (!im) return;
  x.save();
  x.globalCompositeOperation = "multiply";
  x.globalAlpha = 0.24;
  lay(x, im, w, h, 900);
  x.globalCompositeOperation = "soft-light";
  x.globalAlpha = 0.8;
  lay(x, im, w, h, 900);
  x.restore();
}
/** Fill a box with a photograph, keeping its subject in view. */
export function cover(x: Ctx, im: Picture, shot: Shot, bx: number, by: number, bw: number, bh: number, zoom = 1) {
  const s = Math.max(bw / im.naturalWidth, bh / im.naturalHeight) * zoom;
  const w = im.naturalWidth * s;
  const h = im.naturalHeight * s;
  const small = !shot.own && im.src.includes("/s/");
  x.drawImage(im, clamp(bx + bw / 2 - (small ? shot.sx : shot.fx) * w, bx + bw - w, bx), clamp(by + bh / 2 - shot.fy * h, by + bh - h, by), w, h);
}
const box = (x: Ctx, cx: number, cy: number, w: number, h: number, r = 0) => {
  x.beginPath();
  x.roundRect(cx - w / 2, cy - h / 2, w, h, r);
};
const drop = (x: Ctx, st: Stage, blur: number, dy: number, a = 0.5) => {
  x.shadowColor = `rgba(0,0,0,${a})`;
  x.shadowBlur = blur * st.scale;
  x.shadowOffsetY = dy * st.scale;
};
const calm = (x: Ctx) => (x.shadowColor = "transparent");

/** What a design sets later scenes on, and the colours that read there. Null when that is the photograph itself. */
export function groundOf(card: Card): { kind: Exclude<Ground, "photo">; base: string; ink: string; accent: string; dark: boolean; image?: string } | null {
  const kind = LOOKS[card.design].ground;
  if (kind === "photo") return null;
  const p = card.palette;
  const night = mix(mix(p.sky[0], p.deep, 0.5), "#05030a", luminance(p.deep) > 0.05 ? 0.72 : 0.5);
  const tone: Record<Exclude<Ground, "photo">, string> = {
    marble: "#f2efe9", stone: "#38322f", linen: "#ddd3c2", wood: "#4a2c19", sand: "#d8b98f", brick: "#2a1714", cotton: mix(p.paper, "#fbf7ef", 0.4), news: "#e6e0d3", night, white: "#ffffff", slate: "#27332f", earth: "#6a2c1d", silk: silkOf(card), enamel: enamelOf(card), glaze: "#e9e8e0", sheet: sheetOf(card), palm: "#cda66c", calico: "#f1eadb", baize: mix(p.deep, "#0f5a3c", 0.7), wash: mix(mix(p.sky[0], p.sky[1], 0.5), "#ffffff", 0.78),
  };
  const base = tone[kind];
  const dark = luminance(base) < 0.3;
  const ink = dark ? mix(p.paper, "#ffffff", 0.45) : readable(kind === "white" || kind === "news" ? "#17131a" : p.paperInk, base, 7);
  const accent = dark ? readable(p.foil, base, 6) : readable(kind === "white" ? mix(p.deep, p.bloom[0], 0.55) : mix(p.deep, p.bloom[0], 0.3), base, 5);
  const tex = GROUND_TEX[kind];
  return { kind, base, ink, accent, dark, image: tex && `/textures/${tex}.webp` };
}
/** The same surface, painted for the film. */
export function buildGround(card: Card, st: Stage, tex: Textures): (NonNullable<ReturnType<typeof groundOf>> & { img: HTMLCanvasElement }) | null {
  const tone = groundOf(card);
  if (!tone) return null;
  const { kind, base } = tone;
  const p = card.palette;
  const { W, H } = st;
  const img = sheet(st, (x) => {
    x.fillStyle = base;
    x.fillRect(0, 0, W, H);
    if (kind === "baize") {
      x.globalCompositeOperation = "multiply";
      lay(x, tex.linen, W, H, 700, base);
      x.globalCompositeOperation = "source-over";
      glow(x, W / 2, H * 0.4, Math.max(W, H) * 0.6, mix(base, "#d9f2c8", 0.4), 0.55);
    } else if (kind === "cotton" || kind === "news") {
      tooth(x, tex.paper, W, H);
    } else if (kind === "silk" || kind === "enamel" || kind === "sheet") {
      // grey materials take their colour from the card
      x.globalCompositeOperation = kind === "sheet" ? "soft-light" : "hard-light";
      lay(x, tex[GROUND_TEX[kind]!], W, H, 820, "#808080");
      x.globalCompositeOperation = "source-over";
      if (luminance(base) < 0.3) glow(x, W * 0.3, H * 0.24, Math.max(W, H) * 0.7, mix(base, p.bloom[0], 0.45), 0.5);
    } else if (GROUND_TEX[kind]) {
      lay(x, tex[GROUND_TEX[kind]!], W, H, kind === "brick" ? 900 : 1200, base);
      if (kind === "wood" || kind === "brick") {
        x.fillStyle = kind === "brick" ? "rgba(8,3,10,.66)" : "rgba(20,8,2,.42)";
        x.fillRect(0, 0, W, H);
      }
      if (kind === "sand") {
        x.fillStyle = "rgba(255,236,205,.3)";
        x.fillRect(0, 0, W, H);
      }
    } else if (kind === "night") {
      glow(x, W / 2, H * 0.32, Math.max(W, H) * 0.7, mix(base, p.sky[1], 0.5), 0.8);
    } else if (kind === "wash") {
      glow(x, W * 0.2, H * 0.12, W, mix(p.bloom[0], "#ffffff", 0.7), 0.5);
      glow(x, W * 0.9, H * 0.85, W, mix(p.bloom[1], "#ffffff", 0.7), 0.5);
    }
    if (luminance(base) < 0.3) {
      const g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.55);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(0,0,0,.55)");
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
    }
  });
  return { ...tone, img };
}

/** Uncovers a drawing from left to right, a soft edge leading. */
function wipe(ctx: Ctx, img: HTMLCanvasElement, W: number, H: number, p: number, y0 = 0, y1 = H, lift = 0) {
  if (p <= 0) return;
  if (p >= 1) return ctx.drawImage(img, 0, 0, W, H);
  const n = 48;
  const q = img.width / W;
  const base = ctx.globalAlpha;
  for (let i = 0; i < n; i++) {
    const a = Math.round((i / n) * img.width);
    const b = Math.round(((i + 1) / n) * img.width);
    const k = clamp(p * 1.35 * n - i, 0, 0.35 * n) / (0.35 * n);
    if (k <= 0) break;
    ctx.globalAlpha = base * k;
    ctx.drawImage(img, a, y0 * q, b - a, (y1 - y0) * q, a / q, y0 + (1 - easeOut(k)) * lift, (b - a) / q, y1 - y0);
  }
  ctx.globalAlpha = base;
}

/** A full marigold head, seen from above. */
function marigold(color: string, seed: number): HTMLCanvasElement {
  const [c, x] = canvas(150, 150);
  const leaf = [petal(mix(color, "#8a1c00", 0.22), seed, true), petal(color, seed + 1, true), petal(mix(color, "#fff0a0", 0.3), seed + 2, true)];
  const r = rngFrom(seed);
  x.translate(75, 75);
  for (let ring = 0; ring < 5; ring++) {
    const n = 17 - ring * 2;
    const d = 46 - ring * 10.5;
    for (let i = 0; i < n; i++) {
      x.save();
      x.rotate((i / n) * TAU + ring * 0.4 + r() * 0.24);
      x.translate(0, -d);
      const s = 0.27 - ring * 0.022 + r() * 0.03;
      x.scale(s, s);
      x.shadowColor = "rgba(70,20,0,.55)";
      x.shadowBlur = 5;
      x.drawImage(leaf[Math.min(2, ring >> 1)], -80, -80);
      x.restore();
    }
  }
  return c;
}
/** Marigolds strung between two nails, with tails hanging at the ends. */
function toran(x: Ctx, st: Stage, colors: [string, string], y: number, swags: number, tail: number) {
  const heads = [marigold(colors[0], 3), marigold(colors[1], 11)];
  const { W } = st;
  const S = 62;
  const at = (px: number, py: number, i: number) => {
    x.save();
    x.translate(px, py);
    x.rotate(i * 1.7);
    drop(x, st, 12, 8, 0.5);
    x.drawImage(heads[Math.floor(i / 3) % 2], -S / 2, -S / 2, S, S);
    x.restore();
  };
  for (let s = 0; s < swags; s++) {
    const n = Math.round(W / swags / 27);
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      at(((s + u) / swags) * W, y + Math.sin(u * Math.PI) * 74, i + s * n);
    }
  }
  for (let s = 0; s <= swags; s++) for (let i = 1; i < tail; i++) at((s / swags) * W, y + i * 36, i + s);
}

type Small = { it: TextItem; x: number; y: number };
export type TitleScene = { draw: (ctx: Ctx, age: number, idle: number) => void };
type Tools = { card: Card; st: Stage; tex: Textures; hero: Plate; heroIm: Picture | null; portrait: { im: Picture; shot: Shot } | null; m: Ctx; metal: string; ink: string; veil: string };

/** The names, on the thing this design writes them on. Null keeps the gold lettering over the photograph. */
export function buildTitle(t: Tools): TitleScene | null {
  const { card, st, tex, hero, heroIm, m } = t;
  const { W, H, scale } = st;
  const p = card.palette;
  const text = card.text;
  const set = card.font;
  const wide = W > H * 1.2;
  const cx = W / 2;
  const cw = wide ? Math.min(W * 0.6, 1150) : W * 0.87;
  const own: Face = FACES[set].display;
  // hairline and script letters disappear once they are built out of something
  const stout: Face = set === "romance" || set === "modern" ? FACES.heritage.display : own;
  const small = (s: string, o: { size: number; color: string; max?: number; lines?: number; caps?: boolean; face?: Face; delay?: number; track?: number; foil?: boolean }): TextItem | null =>
    s ? layout(m, set, { text: s, role: "body", face: o.face, size: o.size, fill: { color: o.color, ...(o.foil && { foil: o.color }) } as Fill, max: o.max ?? cw, maxLines: o.lines ?? 2, caps: o.caps, track: o.track ?? (o.caps ? 0.13 : undefined), effect: "words", delay: o.delay ?? 1, lead: 1.32 }) : null;
  const put = (ctx: Ctx, s: Small | null, age: number) => {
    if (!s) return;
    ctx.save();
    ctx.translate(s.x, s.y);
    drawText(ctx, s.it, age);
    ctx.restore();
  };
  const still = (ctx: Ctx, s: Small | null) => put(ctx, s, 60);

  /** A column of small line, names, small line, centred in a space. */
  const column = (o: { x?: number; y: number; h: number; w?: number; face?: Face; max?: number; lines?: number; lead?: number; caps?: boolean; fill?: boolean; share?: number; kick?: string; sub?: string; ks?: number; ss?: number; gap?: number; smallFace?: Face; kickCaps?: boolean; v?: number; foilKick?: boolean }) => {
    const x = o.x ?? cx;
    const w = o.w ?? cw;
    const gap = o.gap ?? 38;
    // the names always keep at least half the space
    let k: TextItem | null = null;
    let s: TextItem | null = null;
    for (const q of [1, 0.9, 0.8, 0.7, 0.6]) {
      k = small(text.kicker, { size: (o.ks ?? 40) * q, color: o.kick ?? t.ink, max: w, caps: o.kickCaps ?? set !== "playful", face: o.smallFace, delay: 0.5 });
      s = small(text.subtitle, { size: (o.ss ?? 46) * q, color: o.sub ?? o.kick ?? t.ink, max: w, lines: 3, face: o.smallFace, delay: 1.5 });
      if ((k?.h ?? 0) + (s?.h ?? 0) + gap * 2 < o.h * 0.5) break;
    }
    const room = o.h - (k ? k.h + gap : 0) - (s ? s.h + gap : 0);
    let rows = pack(m, o.face ?? own, text.title, { cx: x, top: 0, w, h: Math.min(room, o.h * (o.share ?? 1)), max: o.max ?? 230, lines: o.lines ?? 3, lead: o.lead, caps: o.caps, fill: o.fill });
    const total = rows.h + (k ? k.h + gap : 0) + (s ? s.h + gap : 0);
    let y = o.y + (o.h - total) * (o.v ?? 0.5);
    const kick: Small | null = k && { it: k, x, y };
    if (k) y += k.h + gap;
    rows = shift(rows, y);
    y += rows.h + gap;
    return { rows, kick, sub: s && ({ it: s, x, y } as Small), bottom: y + (s?.h ?? 0) };
  };
  const maskOf = (r: Rows, stroke = 0) => sheet(st, (x) => letters(x, r, stroke));
  const bed = () => soften(hero.img, (W * scale) / 2, (H * scale) / 2, 16);
  const brass = mix(p.foil, "#c8962e", 0.35);

  switch (card.design) {
    case "gilt":
      return null;

    case "chalk": case "rangoli": case "zari": case "truck": case "tiles": case "papercut": case "leaf": case "blockprint":
      return festTitle({ card, st, tex, hero, heroIm, m, wide, cw, own, stout, brass, small, put, column, maskOf, lay, cover, drop, hand: HAND, block: BLOCK });

    case "marble": {
      const y0 = H * (wide ? 0.4 : 0.5);
      const c = column({ y: y0 + 96, h: H * 0.93 - y0 - 96, share: 0.62, max: 210, kick: "#5b5047", sub: "#3f362f", w: cw * 0.92 });
      const mask = maskOf(c.rows);
      const gold = mix(brass, "#8a5a14", 0.34);
      const cut = sunk(st, mask, { depth: 3.6, dark: "#3d2205", liteA: 0.95, darkA: 0.75, fill: (x) => { x.fillStyle = foil(x, gold, 0, c.rows.top, W, c.rows.top + c.rows.h); x.fillRect(0, 0, W, H); } });
      const slab = sheet(st, (x) => {
        x.save();
        x.translate(0, y0);
        x.beginPath();
        x.rect(0, 0, W, H);
        x.clip();
        lay(x, tex.marble, W, H - y0 + 2, 1200, "#f0ede6");
        x.fillStyle = vgrad(x, 0, H - y0, [[0, "rgba(255,250,240,.25)"], [0.4, "rgba(255,255,255,0)"], [1, "rgba(70,55,50,.34)"]]);
        x.fillRect(0, 0, W, H);
        // a moulded lip, then the shade it throws on the face below
        x.fillStyle = vgrad(x, 0, 62, [[0, "#ffffff"], [0.2, "#e9e4da"], [0.45, "#b7afa3"], [0.58, "#f8f5ee"], [0.86, "#d5cec2"], [1, "#8f867b"]]);
        x.fillRect(0, 0, W, 54);
        x.fillStyle = vgrad(x, 54, 116, [[0, "rgba(50,38,30,.46)"], [1, "rgba(50,38,30,0)"]]);
        x.fillRect(0, 54, W, 62);
        x.strokeStyle = foil(x, gold, 0, 0, W, 500);
        x.lineWidth = 5;
        x.strokeRect(44, 96, W - 88, H - y0 - 140);
        x.strokeStyle = "rgba(60,40,20,.3)";
        x.lineWidth = 1.4;
        x.strokeRect(41, 93, W - 82, H - y0 - 134);
        x.restore();
        x.drawImage(cut, 0, 0, W, H);
        still(x, c.kick);
        still(x, c.sub);
      });
      return {
        draw(ctx, age, idle) {
          // on a wide screen only the top strip shows, so frame the view for that strip
          if (wide && heroIm) {
            const a = clamp(age / 1.2);
            if (a < 1) hero.draw(ctx, 0.5 - 0.5 * Math.cos(idle * 0.16), idle);
            ctx.save();
            ctx.globalAlpha *= a;
            ctx.beginPath();
            ctx.rect(0, 0, W, y0 + 20);
            ctx.clip();
            cover(ctx, heroIm, { ...hero.shot, fy: hero.shot.fy - 0.07 }, 0, 0, W, y0 + 20, 1.04 + 0.03 * Math.sin(idle * 0.1));
            ctx.restore();
          } else hero.draw(ctx, 0.5 - 0.5 * Math.cos(idle * 0.16), idle);
          const e = easeOut(age / 1.5);
          const dy = (1 - e) * (H - y0 + 60);
          ctx.fillStyle = vgrad(ctx, y0 + dy - 90, y0 + dy, [[0, "rgba(20,8,20,0)"], [1, "rgba(20,8,20,.42)"]]);
          ctx.fillRect(0, y0 + dy - 90, W, 90);
          ctx.drawImage(slab, 0, dy, W, H);
          const s = span(age, 1.4, 3.2);
          if (s > 0 && s < 1) light(ctx, W * (s * 1.3 - 0.15), c.rows.top + c.rows.h / 2, 260, "#fff0cc", 0.55 * Math.sin(s * Math.PI));
        },
      };
    }

    case "window": {
      const wide = W > H * 0.95;
      const kind = card.frame === "cusp" ? "cusp" : card.frame === "arch" ? "round" : "gothic";
      const ax = wide ? W * 0.28 : cx;
      const top = H * 0.06;
      const foot = H * (wide ? 0.9 : 0.585);
      const aw = Math.min(W * (wide ? 0.4 : 0.8), (foot - top) * 0.82);
      const dark = mix(mix(p.deep, p.sky[0], 0.4), "#04060c", 0.42);
      const stone = mix(p.deep, p.foil, 0.16);
      const hole = archPath(kind, ax, top, aw, foot);
      const tile = tinted(tex.jaal, stone, 460, 460, true);
      const c = wide ? column({ x: W * 0.72, y: H * 0.12, h: H * 0.68, w: W * 0.42 }) : column({ y: foot + 40, h: H * 0.9 - foot - 40, max: 190 });
      const mask = maskOf(c.rows);
      const screen = sheet(st, (x) => {
        x.fillStyle = vgrad(x, 0, H, [[0, dark], [0.6, mix(dark, p.deep, 0.35)], [1, mix(dark, "#000000", 0.35)]]);
        x.fillRect(0, 0, W, H);
        x.save();
        const lace = new Path2D();
        lace.rect(0, 0, W, wide ? H : foot + 10);
        x.clip(lace);
        const q = 150;
        for (let j = 0; j * q < H; j++) for (let i = -1; i * q < W; i++) {
          x.globalAlpha = 0.85;
          x.drawImage(tile, cx + (i - Math.round(W / q / 2)) * q, j * q, q, q);
        }
        x.restore();
        if (wide) {
          x.fillStyle = alpha(dark, 0.86);
          x.fillRect(W * 0.49, 0, W * 0.51, H);
        } else {
          x.fillStyle = foil(x, p.foil, 0, foot, W, foot + 20);
          x.fillRect(0, foot + 10, W, 5);
        }
        x.lineJoin = "round";
        for (const [w, col] of [[58, mix(dark, "#000000", 0.4)], [46, stone], [30, mix(stone, "#000000", 0.4)]] as const) {
          x.lineWidth = w;
          x.strokeStyle = col;
          x.stroke(hole);
        }
        x.lineWidth = 13;
        x.strokeStyle = foil(x, p.foil, ax - aw / 2, top, ax + aw / 2, foot);
        x.stroke(hole);
        x.globalCompositeOperation = "destination-out";
        x.fill(hole);
        // the wall is thick: its inside edge keeps the light off the view
        x.globalCompositeOperation = "source-over";
        x.save();
        x.clip(hole);
        drop(x, st, 60, 22, 0.95);
        x.lineWidth = 22;
        x.strokeStyle = mix(dark, "#000000", 0.3);
        x.stroke(hole);
        x.restore();
      });
      const names = dyed(st, mask, (x) => { x.fillStyle = gilt(x, t.metal, 0, c.rows.top, W, c.rows.top + c.rows.h); x.fillRect(0, 0, W, H); });
      return {
        draw(ctx, age, idle) {
          hero.draw(ctx, 0.5 - 0.5 * Math.cos(idle * 0.16), idle);
          const e = easeOut(age / 1.7);
          const z = 1 + (1 - e) * 1.5;
          ctx.save();
          ctx.translate(ax, (top + foot) / 2);
          ctx.scale(z, z);
          ctx.translate(-ax, -(top + foot) / 2);
          ctx.drawImage(screen, 0, 0, W, H);
          ctx.restore();
          wipe(ctx, names, W, H, span(age, 0.8, 2.3), c.rows.top - 60, Math.min(H, c.rows.top + c.rows.h + 60));
          put(ctx, c.kick, age);
          put(ctx, c.sub, age);
        },
      };
    }

    case "petals": {
      // a wedding gets a flower carpet below the names; a puja keeps the deity above them
      const altar = !/wedding|kalyanam|engage|reception|anniversary/i.test(card.occasion) && !!heroIm;
      const view = altar ? H * (H > W * 1.2 ? 0.47 : 0.4) : 0;
      const c = altar && wide
        ? column({ x: W * 0.7, w: W * 0.52, y: H * 0.16, h: H * 0.66, face: stout, max: 260, share: 0.66, kick: "#fff3da", gap: 44 })
        : altar ? column({ y: view, h: H * 0.42, face: stout, max: 250, lines: 2, share: 0.66, kick: "#fff3da", gap: 40 })
        : column({ y: H * (wide ? 0.16 : 0.13), h: H * (wide ? 0.62 : 0.56), face: { ...stout, track: 0.03 }, max: 290, share: 0.7, kick: "#fff3da", gap: 52 });
      const mask = maskOf(c.rows, 0.035);
      const pts = scatter(st, mask, clamp(c.rows.s * 0.047, 5, 12), 5, 3200);
      const S = clamp(c.rows.s * 0.17, 19, 46);
      const kinds = [p.bloom[0], p.bloom[0], p.bloom[1], mix(p.bloom[0], p.bloom[1], 0.5)].map((col, i) => petal(col, i + 21, true));
      const r = rngFrom(9);
      const names = sheet(st, (x) => {
        x.globalAlpha = 0.3;
        const under = dyed(st, mask, "#000000");
        for (const k of [5, 10, 15]) x.drawImage(under, k * 0.6, k, W, H);
        x.globalAlpha = 1;
        for (const [px, py] of pts) {
          x.save();
          x.translate(px, py);
          x.rotate(r() * TAU);
          x.scale(1, 0.62 + r() * 0.38);
          const s = S * (0.8 + r() * 0.4);
          x.drawImage(kinds[Math.floor(r() * 4)], -s / 2, -s / 2, s, s);
          x.restore();
        }
      });
      const floor = sheet(st, (x) => {
        lay(x, tex.stone, W, H, 1200, "#38322f");
        glow(x, cx, c.rows.top + c.rows.h / 2, Math.max(W, H) * 0.6, mix(p.foil, "#ffd9a0", 0.6), 0.3);
        if (altar) {
          const above = sheet(st, (y) => {
            cover(y, heroIm!, hero.shot, 0, 0, wide ? W * 0.48 : W, wide ? H : view + 120);
            y.globalCompositeOperation = "destination-in";
            const g = wide ? y.createLinearGradient(0, 0, W * 0.48, 0) : y.createLinearGradient(0, 0, 0, view + 120);
            g.addColorStop(0.7, "#000");
            g.addColorStop(1, "rgba(0,0,0,0)");
            y.fillStyle = g;
            y.fillRect(0, 0, W, H);
          });
          x.drawImage(above, 0, 0, W, H);
        } else {
          // rings of flower heads, as laid at a doorway
          const heads = [marigold(p.bloom[0], 5), marigold(p.bloom[1], 6), marigold("#fffaf0", 7), marigold(p.bloom[0], 8), marigold(mix(p.bloom[0], "#a3122a", 0.6), 9)];
          const oy = H * 1.04;
          const R = Math.min(W * 0.56, H * 0.34, oy - c.bottom - 50);
          for (let k = 0; k < 7 && R > 120; k++) {
            const d = R * (1 - k * 0.125);
            const q = R * 0.158;
            const n = Math.round((Math.PI * d) / (q * 0.8));
            for (let i = 0; i <= n; i++) {
              const a = Math.PI + (i / n) * Math.PI;
              const wave = k ? 1 : 1 + 0.05 * Math.abs(Math.sin(a * 9));
              x.save();
              x.translate(cx + Math.cos(a) * d * wave, oy + Math.sin(a) * d * wave);
              x.rotate(i * 1.3 + k);
              drop(x, st, 9, 5, 0.5);
              x.drawImage(heads[k % 5], -q / 2, -q / 2, q, q);
              x.restore();
            }
          }
        }
        toran(x, st, [p.bloom[0], p.bloom[1]], -6, wide ? 5 : 3, 4);
        // a few that missed
        for (let i = 0; i < 46; i++) {
          const s = 20 + r() * 26;
          x.save();
          x.translate((altar && wide ? 0.45 + r() * 0.55 : r()) * W, c.rows.top + (r() - 0.2) * (c.rows.h * 1.4));
          x.rotate(r() * TAU);
          x.globalAlpha = 0.9;
          drop(x, st, 8, 5, 0.6);
          x.drawImage(kinds[Math.floor(r() * 4)], -s / 2, -s / 2, s, s);
          x.restore();
        }
      });
      return {
        draw(ctx, age) {
          ctx.save();
          ctx.globalAlpha *= ease(age / 0.9);
          ctx.drawImage(floor, 0, 0, W, H);
          ctx.restore();
          wipe(ctx, names, W, H, span(age, 0.5, 2.6), 0, H, -60);
          put(ctx, c.kick, age);
          put(ctx, c.sub, age - 0.5);
        },
      };
    }

    case "press": {
      const wide = W > H * 0.95;
      const ch = H * (W > H * 1.2 ? 0.84 : wide ? 0.66 : 0.79);
      const w = wide ? Math.min(W > H * 1.2 ? W * 0.72 : W * 0.9, ch * 1.45) : Math.min(W * 0.84, ch * 0.62);
      const pad = 44;
      const pic = t.portrait?.shot.own ? t.portrait : heroIm && { im: heroIm, shot: hero.shot };
      const stock = mix(p.paper, "#fffdf6", 0.5);
      const S: Stage = { W: w, H: ch, scale };
      const pw = wide ? w * 0.44 : w - pad * 2;
      const ph = wide ? ch - pad * 2 : ch * 0.43;
      const inkc = readable(p.paperInk, stock, 8);
      const tx = wide ? pad + pw + (w - pad - pw) / 2 : w / 2;
      const c = column({ x: tx, y: wide ? pad * 1.6 : pad + ph + 34, h: wide ? ch - pad * 3.2 : ch - ph - pad * 2 - 54, w: wide ? w - pw - pad * 3.4 : w - pad * 3, max: 180, kick: inkc, ks: 32, ss: 38, gap: 26 });
      const mask = sheet(S, (x) => letters(x, c.rows));
      const face = sheet(S, (x) => {
        x.fillStyle = stock;
        x.fillRect(0, 0, w, ch);
        tooth(x, tex.paper, w, ch);
        if (pic) {
          x.save();
          box(x, pad + pw / 2, pad + ph / 2, pw, ph);
          x.clip();
          cover(x, pic.im, pic.shot, pad, pad, pw, ph);
          x.restore();
          x.strokeStyle = "rgba(0,0,0,.22)";
          x.lineWidth = 2;
          x.strokeRect(pad, pad, pw, ph);
          x.strokeStyle = "rgba(255,255,255,.8)";
          x.strokeRect(pad - 2, pad - 1, pw + 4, ph + 4);
        }
        x.strokeStyle = foil(x, mix(p.foil, "#8a5a17", 0.25), 0, 0, w, ch);
        x.lineWidth = 3;
        x.strokeRect(20, 20, w - 40, ch - 40);
        x.drawImage(sunk(S, mask, { fill: readable(mix(p.deep, p.bloom[0], 0.12), stock, 7), depth: 2.4, darkA: 0.45, liteA: 1 }, w, ch), 0, 0, w, ch);
        still(x, c.kick);
        still(x, c.sub);
      }, w, ch);
      const cloth = sheet(st, (x) => {
        lay(x, tex.linen, W, H, 1200, "#ddd3c2");
        x.fillStyle = vgrad(x, 0, H, [[0, "rgba(255,250,240,.2)"], [1, "rgba(60,40,30,.36)"]]);
        x.fillRect(0, 0, W, H);
      });
      return {
        draw(ctx, age) {
          ctx.save();
          ctx.globalAlpha *= ease(age / 0.8);
          ctx.drawImage(cloth, 0, 0, W, H);
          ctx.restore();
          const e = easeOut((age - 0.15) / 1.2);
          if (e <= 0) return;
          const env = readable(mix(p.deep, p.bloom[1], 0.25), "#ddd3c2", 3);
          for (const [k, rot, dx, dy] of [[0, 0.075, 30, 26], [1, -0.02, 0, 0]] as const) {
            ctx.save();
            ctx.globalAlpha *= clamp(age * 3);
            ctx.translate(cx + dx, H * 0.475 + dy + (1 - e) * H * (k ? -0.5 : 0.8));
            ctx.rotate(rot + (1 - e) * (k ? -0.25 : 0.3));
            const z = 1 + (1 - e) * 0.25;
            ctx.scale(z, z);
            drop(ctx, st, 46 + (1 - e) * 60, 20 + (1 - e) * 60, 0.48);
            if (k) ctx.drawImage(face, -w / 2, -ch / 2, w, ch);
            else {
              ctx.fillStyle = env;
              ctx.fillRect(-w / 2, -ch / 2 + 20, w, ch - 20);
            }
            ctx.restore();
          }
        },
      };
    }

    case "print":
    case "letter": {
      const isPrint = card.design === "print";
      const pic = t.portrait ?? (heroIm && { im: heroIm, shot: hero.shot });
      const inkc = isPrint ? "#29232f" : readable(mix(p.deep, "#1b1f52", 0.4), "#f6efe0", 7);
      const w = isPrint ? Math.min(W * 0.8, H * 0.5) : Math.min(W * 0.86, H * (wide ? 0.95 : 0.56));
      const h = isPrint ? w * 1.27 : wide ? H * 0.84 : Math.min(H * 0.76, w * 1.5);
      const S: Stage = { W: w, H: h, scale };
      const script: Face = isPrint || !/^[\u0000-\u024f\s\u2010-\u2044]*$/.test(text.title) ? HAND : FACES.romance.display;
      const table = sheet(st, (x) => {
        lay(x, tex.wood, W, H, 1200, "#5a3822");
        glow(x, W * 0.22, H * 0.1, Math.max(W, H) * 0.75, "#ffe2b8", 0.42);
        x.fillStyle = vgrad(x, 0, H, [[0, "rgba(20,8,2,0)"], [1, "rgba(20,8,2,.5)"]]);
        x.fillRect(0, 0, W, H);
      });
      let sub: Small | null = null;
      let kick: Small | null = null;
      let ink: HTMLCanvasElement;
      const face = sheet(S, (x) => {
        x.fillStyle = isPrint ? "#f7f4ed" : mix(p.paper, "#f5ecd8", 0.6);
        x.fillRect(0, 0, w, h);
        tooth(x, tex.paper, w, h);
        if (isPrint && pic) {
          const b = w * 0.055;
          x.save();
          box(x, w / 2, b + (w - b * 2) * 0.5, w - b * 2, w - b * 2, 4);
          x.clip();
          cover(x, pic.im, pic.shot, b, b, w - b * 2, w - b * 2);
          x.fillStyle = x.createLinearGradient(0, 0, w, h);
          (x.fillStyle as CanvasGradient).addColorStop(0, "rgba(255,240,210,.22)");
          (x.fillStyle as CanvasGradient).addColorStop(0.5, "rgba(255,240,210,0)");
          x.fillRect(0, 0, w, h);
          x.restore();
        }
        if (!isPrint) {
          // it has been folded in three and carried about
          for (const k of [1, 2]) {
            const y = (h * k) / 3;
            x.fillStyle = vgrad(x, y - 34, y + 34, [[0, "rgba(90,60,30,0)"], [0.48, "rgba(90,60,30,.2)"], [0.52, "rgba(255,255,255,.65)"], [1, "rgba(255,255,255,0)"]]);
            x.fillRect(0, y - 34, w, 68);
          }
        }
      }, w, h);
      if (isPrint) {
        const b = w * 0.055;
        const y = w - b * 0.4;
        ink = sheet(S, (x) => { x.fillStyle = inkc; letters(x, shift(pack(m, HAND, text.title, { cx: w / 2, top: 0, w: w * 0.86, h: h - y - 26, max: 170, lines: 2, lead: 0.82 }), y + 8)); }, w, h);
        const s = small(text.subtitle, { size: 60, color: "#fff4e2", face: HAND, max: cw * 0.94, lines: 2, delay: 1.5 });
        const k = small(text.kicker, { size: 46, color: "#3a2b1d", face: HAND, max: 420, lines: 1, delay: 0.4 });
        sub = s && { it: s, x: cx, y: H * 0.455 + h / 2 + 46 };
        kick = k && { it: k, x: 0, y: -h / 2 - 34 };
      } else {
        const c = column({ x: w / 2, y: h * 0.1 + (pic ? h * 0.2 : 0), h: h * 0.62, w: w * 0.8, face: script, max: 230, lead: 0.92, kick: inkc, smallFace: HAND, kickCaps: false, ks: 62, ss: 62, gap: 30 });
        ink = sheet(S, (x) => { x.fillStyle = inkc; letters(x, c.rows); still(x, c.kick); still(x, c.sub); }, w, h);
      }
      const snap = pic && !isPrint ? sheet({ W: 300, H: 330, scale }, (x) => {
        x.fillStyle = "#fbf8f1";
        x.fillRect(0, 0, 300, 330);
        x.beginPath();
        x.rect(16, 16, 268, 268);
        x.clip();
        cover(x, pic.im, pic.shot, 16, 16, 268, 268);
      }, 300, 330) : null;
      const behind = isPrint && heroIm ? sheet(S, (x) => { x.drawImage(face, 0, 0, w, h); cover(x, heroIm, hero.shot, w * 0.055, w * 0.055, w * 0.89, w * 0.89); x.fillStyle = "#f3efe6"; x.fillRect(0, w * 0.945, w, h); }, w, h) : null;
      const tape = (ctx: Ctx, x: number, y: number, tw: number, rot: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        drop(ctx, st, 6, 3, 0.25);
        ctx.fillStyle = alpha(mix(p.bloom[1], "#fff4dc", 0.55), 0.86);
        ctx.fillRect(-tw / 2, -36, tw, 72);
        calm(ctx);
        ctx.fillStyle = "rgba(255,255,255,.18)";
        for (let i = 0; i < tw; i += 16) ctx.fillRect(-tw / 2 + i, -36, 7, 72);
        ctx.restore();
      };
      return {
        draw(ctx, age) {
          ctx.save();
          ctx.globalAlpha *= ease(age / 0.7);
          ctx.drawImage(table, 0, 0, W, H);
          ctx.restore();
          const y = H * 0.455;
          if (behind) {
            const e = easeOut((age - 0.05) / 1);
            ctx.save();
            ctx.globalAlpha *= clamp(age * 4);
            ctx.translate(cx + w * 0.07 + (1 - e) * W, y - h * 0.045);
            ctx.rotate(0.11 + (1 - e) * 0.6);
            drop(ctx, st, 34, 16, 0.55);
            ctx.drawImage(behind, -w / 2, -h / 2, w, h);
            ctx.restore();
          }
          const e = easeOut((age - 0.3) / 1);
          if (e <= 0) return;
          ctx.save();
          ctx.globalAlpha *= clamp((age - 0.3) * 5);
          ctx.translate(cx - (1 - e) * W * 0.8, y + (1 - e) * H * 0.2);
          ctx.rotate((isPrint ? -0.045 : 0.018) - (1 - e) * 0.7);
          ctx.save();
          drop(ctx, st, 44, 20, 0.6);
          ctx.drawImage(face, -w / 2, -h / 2, w, h);
          ctx.restore();
          ctx.save();
          ctx.translate(-w / 2, -h / 2);
          wipe(ctx, ink, w, h, span(age, 1.1, isPrint ? 2.3 : 3.2));
          ctx.restore();
          if (snap) {
            ctx.save();
            ctx.translate(w / 2 - 130, -h / 2 + 130);
            ctx.rotate(0.12);
            ctx.save();
            drop(ctx, st, 22, 10, 0.5);
            ctx.drawImage(snap, -150, -165, 300, 330);
            ctx.restore();
            tape(ctx, 0, -164, 130, -0.06);
            ctx.restore();
          }
          if (kick) {
            tape(ctx, 0, -h / 2 + 2, Math.max(190, (kick.it.lines[0]?.width ?? 0) + 70), -0.02);
            put(ctx, kick, age);
          }
          ctx.restore();
          put(ctx, sub, age);
        },
      };
    }

    case "sand": {
      const c = column({ y: H * (wide ? 0.34 : 0.33), h: H * (wide ? 0.54 : 0.54), face: HAND, max: 400, lead: 0.72, share: 0.8, kick: "#4a2f18", smallFace: HAND, kickCaps: false, ks: 66, ss: 66, gap: 26, w: cw * 0.95 });
      const mask = maskOf(c.rows, 0.045);
      const small2 = sheet(st, (x) => { still(x, c.kick); still(x, c.sub); });
      const beach = sheet(st, (x) => {
        lay(x, tex.sand, W, H, 1200, "#d0ad80");
        x.fillStyle = vgrad(x, 0, H, [[0, "rgba(90,58,34,.55)"], [0.42, "rgba(120,80,50,.1)"], [1, "rgba(255,225,180,.1)"]]);
        x.fillRect(0, 0, W, H);
        light(x, W * 0.8, H * 0.95, W * 0.9, p.sky[1], 0.28);
      });
      const names = sheet(st, (x) => {
        const ridge = dyed(st, mask, "#fff0cf");
        x.globalAlpha = 0.16;
        for (const [a, b] of [[7, 9], [10, 12], [-6, -5], [4, 13]]) x.drawImage(ridge, a, b, W, H);
        x.globalAlpha = 1;
        x.drawImage(sunk(st, mask, { fill: "rgba(120,78,42,.5)", depth: 6, dark: "#3a1f0a", lite: "#fff1d2", liteA: 0.85, darkA: 0.8 }), 0, 0, W, H);
        x.drawImage(small2, 0, 0, W, H);
      });
      // the picture of the sea is the sea: it slides up the beach and back
      const sea = sheet(st, (x) => {
        if (heroIm) cover(x, heroIm, hero.shot, 0, 0, W, H * 0.34);
        x.globalCompositeOperation = "destination-in";
        x.fillStyle = vgrad(x, 0, H * 0.34, [[0, "#000"], [0.72, "#000"], [1, "rgba(0,0,0,0)"]]);
        x.fillRect(0, 0, W, H);
      });
      return {
        draw(ctx, age, idle) {
          ctx.save();
          ctx.globalAlpha *= ease(age / 1);
          ctx.drawImage(beach, 0, 0, W, H);
          ctx.drawImage(sea, 0, 0, W, H);
          // three thin sheets of water, each with a bright lip
          for (let k = 0; k < 3; k++) {
            const y = H * (0.255 + k * 0.012) + Math.sin(idle * 0.55 + k * 1.3) * H * 0.013;
            const edge = new Path2D();
            edge.moveTo(-10, H * 0.19);
            for (let i = 0; i <= 40; i++) {
              const u = i / 40;
              edge.lineTo(u * W, y + Math.sin(u * 7 + k * 2 + idle * 0.2) * 13 + Math.sin(u * 17 + k) * 6 + Math.sin(u * 41 + k * 5) * 2.4);
            }
            edge.lineTo(W + 10, H * 0.19);
            ctx.save();
            ctx.clip(edge);
            ctx.fillStyle = vgrad(ctx, H * 0.19, y + 20, [[0, "rgba(255,255,255,0)"], [0.6, alpha(mix(p.sky[1], "#ffffff", 0.3), 0.2)], [1, "rgba(255,255,255,.3)"]]);
            ctx.fillRect(0, H * 0.19, W, H * 0.12);
            ctx.restore();
            ctx.strokeStyle = `rgba(255,255,255,${0.75 - k * 0.2})`;
            ctx.lineWidth = 5 - k;
            ctx.stroke(edge);
          }
          ctx.restore();
          wipe(ctx, names, W, H, span(age, 0.7, 3), H * 0.3, H);
        },
      };
    }

    case "flames": {
      const c = column({ y: H * 0.2, h: H * 0.6, face: { ...THIN, track: 0.03 }, max: 300, share: 0.74, lead: 1.02, kick: "#ffe9c4", gap: 60 });
      const pts = scatter(st, maskOf(c.rows, 0.012), clamp(c.rows.s * 0.082, 11, 24), 8, 520).sort((a, b) => a[0] - b[0]);
      const S = clamp(c.rows.s * 0.115, 15, 34);
      const [fl, fx] = canvas(40, 80);
      {
        fx.translate(20, 76);
        const body2 = new Path2D("M0 0C-15 0-19-18-12-34C-7-46-1-54 1-74C6-54 15-42 16-26C17-8 11 0 0 0Z");
        const g = fx.createLinearGradient(0, 0, 0, -74);
        g.addColorStop(0, "rgba(255,120,20,.65)");
        g.addColorStop(0.16, "#ffb327");
        g.addColorStop(0.42, "#fff3c4");
        g.addColorStop(0.75, "#ffc44d");
        g.addColorStop(1, "rgba(255,120,10,0)");
        fx.fillStyle = g;
        fx.fill(body2);
      }
      return {
        draw(ctx, age, idle) {
          hero.draw(ctx, 0.5 - 0.5 * Math.cos(idle * 0.16), idle);
          ctx.fillStyle = `rgba(8,3,10,${0.78 * ease(age / 1)})`;
          ctx.fillRect(0, 0, W, H);
          const lit = clamp((age - 0.3) / 2);
          light(ctx, cx, c.rows.top + c.rows.h / 2, Math.max(cw, c.rows.h) * 0.85, "#ff8a2a", 0.4 * lit * (0.92 + 0.08 * Math.sin(idle * 7)));
          const halo = sprite("#ff9a33");
          pts.forEach(([x, y], i) => {
            const on = clamp((lit * 1.15 - (x - cx + cw / 2) / cw) * 9);
            if (on <= 0) return;
            const f = 0.86 + 0.14 * Math.sin(idle * (6 + (i % 5)) + i * 2.4);
            ctx.globalCompositeOperation = "lighter";
            ctx.globalAlpha = 0.34 * on * f;
            ctx.drawImage(halo, x - S * 1.2, y - S * 1.3, S * 2.4, S * 2.4);
            ctx.globalCompositeOperation = "source-over";
            ctx.globalAlpha = on;
            const h = S * 1.25 * f * (1 + (1 - on) * 0.6);
            ctx.drawImage(fl, x - S * 0.3 + Math.sin(idle * 3 + i) * S * 0.05, y - h * 0.72, S * 0.6, h);
          });
          ctx.globalAlpha = 1;
          put(ctx, c.kick, age);
          put(ctx, c.sub, age - 0.6);
        },
      };
    }

    case "court": {
      const w = Math.min(W * 0.8, H * 0.47);
      const h = w * 1.42;
      const S: Stage = { W: w, H: h, scale };
      const red = "#b3141f";
      const mono = text.monogram || "A";
      const pip = /[♠♣♥♦]/.test(mono) ? mono : "♥";
      const colr = /[♠♣]/.test(pip) ? "#17131a" : red;
      const pic = t.portrait?.shot.own ? t.portrait : heroIm && { im: heroIm, shot: hero.shot };
      const band = h * 0.27;
      const rows = pack(m, stout, text.title, { cx: w / 2, top: 0, w: w * 0.72, h: band * 0.76, max: 150, lines: 2 });
      const set1 = shift(rows, h / 2 - rows.h / 2);
      const card1 = sheet(S, (x) => {
        x.fillStyle = "#fdfbf5";
        box(x, w / 2, h / 2, w, h, w * 0.055);
        x.fill();
        x.clip();
        x.fillStyle = vgrad(x, 0, h, [[0, "rgba(255,255,255,.5)"], [1, "rgba(120,90,60,.12)"]]);
        x.fillRect(0, 0, w, h);
        const [ix, iy, iw, ih] = [w * 0.125, h * 0.075, w * 0.75, h * 0.85];
        for (const turn of [0, 1]) {
          x.save();
          x.translate(w / 2, h / 2);
          x.rotate(turn * Math.PI);
          x.translate(-w / 2, -h / 2);
          x.fillStyle = colr;
          x.textAlign = "center";
          setFont(x, PRESS, w * 0.1);
          x.fillText(/[♠♣♥♦]/.test(mono) ? "K" : Array.from(mono)[0], w * 0.064, h * 0.085);
          x.font = `${w * 0.095}px "Segoe UI Symbol","Noto Sans Symbols 2",serif`;
          x.fillText(pip, w * 0.064, h * 0.142);
          x.beginPath();
          x.rect(ix, iy, iw, ih / 2);
          x.clip();
          if (pic) cover(x, pic.im, pic.shot, ix, iy, iw, ih / 2);
          x.restore();
        }
        x.strokeStyle = colr;
        x.lineWidth = 3;
        x.strokeRect(ix, iy, iw, ih);
        x.fillStyle = "#fdfbf5";
        x.fillRect(ix, h / 2 - band / 2, iw, band);
        x.fillStyle = foil(x, mix(p.foil, "#a86f12", 0.3), ix, 0, ix + iw, h);
        x.fillRect(ix, h / 2 - band / 2, iw, 6);
        x.fillRect(ix, h / 2 + band / 2 - 6, iw, 6);
        x.fillStyle = readable(mix(p.deep, "#1a0a12", 0.3), "#fdfbf5", 8);
        letters(x, set1);
      }, w, h);
      const back = sheet(S, (x) => {
        x.fillStyle = "#fdfbf5";
        box(x, w / 2, h / 2, w, h, w * 0.055);
        x.fill();
        x.save();
        box(x, w / 2, h / 2, w - 44, h - 44, w * 0.03);
        x.clip();
        x.fillStyle = mix(red, p.deep, 0.2);
        x.fillRect(0, 0, w, h);
        const tile = tinted(tex.jaal, mix(p.foil, "#fff2cf", 0.3), 300, 300, true);
        x.globalAlpha = 0.7;
        for (let j = 0; j * 110 < h; j++) for (let i = 0; i * 110 < w; i++) x.drawImage(tile, i * 110, j * 110, 110, 110);
        x.restore();
      }, w, h);
      const ground = buildGround(card, st, tex)!.img;
      const k = small(text.kicker, { size: 42, color: t.metal, caps: true, delay: 0.7 });
      const s = small(text.subtitle, { size: 50, color: "#fff6e2", delay: 1.5 });
      const y = H * 0.485;
      return {
        draw(ctx, age) {
          ctx.save();
          ctx.globalAlpha *= ease(age / 0.7);
          ctx.drawImage(ground, 0, 0, W, H);
          ctx.restore();
          [-0.2, 0.17, 0.085].forEach((rot, i) => {
            const e = easeOut((age - 0.1 - i * 0.16) / 0.8);
            if (e <= 0) return;
            ctx.save();
            ctx.translate(cx + rot * w * 0.75 * e, y + (1 - e) * H * 0.9);
            ctx.rotate(rot * e + (1 - e) * 3);
            drop(ctx, st, 26, 12, 0.5);
            ctx.drawImage(back, -w / 2, -h / 2, w, h);
            ctx.restore();
          });
          const e = clamp((age - 0.7) / 0.9);
          if (e > 0) {
            // dealt face down, then turned
            const a = ease(e) * Math.PI;
            const q = Math.abs(Math.cos(a));
            ctx.save();
            ctx.translate(cx, y);
            ctx.rotate(-0.03);
            ctx.scale(Math.max(0.01, q) * (1 + 0.1 * Math.sin(a)), 1 + 0.1 * Math.sin(a));
            drop(ctx, st, 40, 18, 0.55);
            ctx.drawImage(a > Math.PI / 2 ? card1 : back, -w / 2, -h / 2, w, h);
            ctx.restore();
          }
          if (k) put(ctx, { it: k, x: cx, y: y - h / 2 - 60 - k.h }, age);
          if (s) put(ctx, { it: s, x: cx, y: y + h / 2 + 52 }, age);
        },
      };
    }

    case "powder":
    case "mask": {
      const isMask = card.design === "mask";
      const ground = isMask ? mix(p.sky[0], "#04050c", 0.55) : "#ffffff";
      const inkc = isMask ? "#ffffff" : readable(p.paperInk, "#ffffff", 8);
      const w = wide ? W * 0.72 : W * 0.89;
      const k = small(text.kicker, { size: 46, color: isMask ? readable(p.foil, ground, 7) : readable(mix(p.bloom[0], p.deep, 0.35), "#ffffff", 5), max: w, caps: true, face: { ...BLOCK, weight: 700 }, track: 0.04, delay: 0.7 });
      const s = small(text.subtitle, { size: 54, color: inkc, max: w, lines: 3, face: { ...BLOCK, weight: 500, track: 0 }, delay: 1.2 });
      let rows = pack(m, BLOCK, text.title, { cx, top: 0, w, h: H * (wide ? 0.6 : 0.56), max: 620, lines: 4, lead: isMask ? 0.86 : 0.88, fill: true });
      rows = shift(rows, H * 0.475 - rows.h / 2);
      const mask = maskOf(rows, 0.012);
      const left = cx - Math.max(...rows.rows.map((q) => q.w)) / 2;
      const kick = k && { it: { ...k, left: true }, x: left, y: rows.top - k.h - 40 };
      const sub = s && { it: { ...s, left: true }, x: left, y: rows.top + rows.h + 48 };
      const plain = sheet(st, (x) => {
        x.fillStyle = ground;
        x.fillRect(0, 0, W, H);
        if (isMask) return;
        const puff = (im: Picture | undefined, col: string, px: number, py: number, size: number, rot: number) => {
          if (!im) return;
          const c = canvas(500, 500);
          c[1].fillStyle = col;
          c[1].fillRect(0, 0, 500, 500);
          c[1].globalCompositeOperation = "hard-light";
          c[1].drawImage(im, 0, 0, 500, 500);
          c[1].globalCompositeOperation = "destination-in";
          c[1].drawImage(im, 0, 0, 500, 500);
          x.save();
          x.translate(px, py);
          x.rotate(rot);
          x.globalAlpha = 0.9;
          x.drawImage(c[0], -size / 2, -size / 2, size, size);
          x.restore();
        };
        const M = Math.max(W, H);
        puff(tex.powder1, p.bloom[0], W * 0.02, H * 0.05, M * 0.36, 0.4);
        puff(tex.powder2, p.bloom[1], W * 0.98, H * 0.1, M * 0.4, 2);
        puff(tex.powder2, p.bloom[2], W * 0.04, H * 0.95, M * 0.42, 1);
        puff(tex.powder1, p.bloom[0], W * 0.98, H * 0.94, M * 0.38, 3.4);
      });
      if (isMask) {
        const over = sheet(st, (x) => {
          x.drawImage(plain, 0, 0, W, H);
          x.globalCompositeOperation = "destination-out";
          x.drawImage(mask, 0, 0, W, H);
        });
        return {
          draw(ctx, age, idle) {
            hero.draw(ctx, 0.5 - 0.5 * Math.cos(idle * 0.16), idle);
            ctx.fillStyle = "rgba(255,255,255,.12)";
            ctx.fillRect(0, 0, W, H);
            // the camera backs out through the letters
            const e = easeOut(age / 1.8);
            const z = 1 + (1 - e) ** 1.4 * 13;
            const r = rows.rows[0];
            ctx.save();
            ctx.translate(cx, r.y - r.s * 0.36);
            ctx.scale(z, z);
            ctx.translate(-cx, -(r.y - r.s * 0.36));
            ctx.globalAlpha *= clamp(age * 3);
            ctx.drawImage(over, 0, 0, W, H);
            ctx.restore();
            put(ctx, kick, age - 0.4);
            put(ctx, sub, age - 0.4);
          },
        };
      }
      const paint = dyed(st, mask, (x) => {
        const g = x.createLinearGradient(left, rows.top, cx * 2 - left, rows.top + rows.h);
        [p.bloom[0], p.bloom[2], p.bloom[1]].forEach((b, i) => g.addColorStop(i / 2, mix(b, "#000000", luminance(b) > 0.55 ? 0.14 : 0)));
        x.fillStyle = g;
        x.fillRect(0, 0, W, H);
        // packed powder: grains and drifts of the next colour along
        const M = Math.max(W, rows.h);
        [tex.powder1, tex.powder2, tex.powder1, tex.powder2].forEach((im, i) => {
          if (!im) return;
          x.globalCompositeOperation = i % 2 ? "soft-light" : "overlay";
          x.drawImage(im, left + (i % 2) * w * 0.4 - M * 0.2, rows.top + (i >> 1) * rows.h * 0.4 - M * 0.2, M * 0.9, M * 0.9);
        });
        x.globalCompositeOperation = "source-over";
      });
      return {
        draw(ctx, age) {
          ctx.save();
          ctx.globalAlpha *= ease(age / 0.6);
          ctx.drawImage(plain, 0, 0, W, H);
          ctx.restore();
          const q = paint.width / W;
          rows.rows.forEach((r, i) => {
            const e = clamp((age - 0.25 - i * 0.22) / 0.65);
            if (e <= 0) return;
            const y0 = Math.max(0, r.y - r.s * 0.84);
            const y1 = Math.min(H, r.y + r.s * 0.2);
            const z = 0.4 + 0.6 * easeBack(e);
            ctx.save();
            ctx.globalAlpha *= clamp(e * 4);
            ctx.translate(cx, r.y - r.s * 0.35);
            ctx.scale(z, z);
            ctx.translate(-cx, -(r.y - r.s * 0.35));
            ctx.drawImage(paint, 0, y0 * q, paint.width, (y1 - y0) * q, 0, y0, W, y1 - y0);
            ctx.restore();
          });
          put(ctx, kick, age);
          put(ctx, sub, age);
        },
      };
    }

    case "still": {
      const mx = wide ? W * 0.07 : 78;
      const rows0 = pack(m, own, text.title, { cx: mx, top: 0, w: Math.min(W - mx * 2, 900), h: H * 0.2, max: 118, lines: 2, left: true });
      const s = small(text.subtitle, { size: 46, color: t.ink, max: Math.min(W - mx * 2, 900), delay: 1.7 });
      const k = small(text.kicker, { size: 38, color: t.ink, max: Math.min(W - mx * 2, 900), caps: true, delay: 0.6 });
      const foot = H * 0.885;
      const sub = s && { it: { ...s, left: true }, x: mx, y: foot - s.h };
      const rows = shift(rows0, foot - (s ? s.h + 26 : 0) - rows0.h);
      const kick = k && { it: { ...k, left: true }, x: mx, y: rows.top - k.h - 26 };
      const names = dyed(st, maskOf(rows), t.ink);
      const top = (kick?.y ?? rows.top) - 190;
      return {
        draw(ctx, age, idle) {
          hero.draw(ctx, 0.5 - 0.5 * Math.cos(idle * 0.16), idle);
          const a = ease(age / 1.4);
          ctx.fillStyle = vgrad(ctx, top, H, [[0, alpha(t.veil, 0)], [0.45, alpha(t.veil, 0.62 * a)], [1, alpha(t.veil, 0.92 * a)]]);
          ctx.fillRect(0, top, W, H - top);
          ctx.save();
          ctx.globalAlpha *= ease((age - 0.8) / 1.6);
          ctx.drawImage(names, 0, 0, W, H);
          ctx.restore();
          put(ctx, kick, age);
          put(ctx, sub, age);
        },
      };
    }

    case "frost": {
      const c = column({ y: H * 0.2, h: H * 0.58, face: HAND, max: 370, lead: 0.74, share: 0.8, kick: "#ffffff", smallFace: HAND, kickCaps: false, ks: 62, ss: 64, gap: 34 });
      const mask = maskOf(c.rows, 0.05);
      const fog = sheet(st, (x) => {
        x.drawImage(bed(), 0, 0, W, H);
        x.fillStyle = "rgba(214,226,238,.42)";
        x.fillRect(0, 0, W, H);
        // the lit tree on the other side of the glass
        const q = rngFrom(12);
        for (let i = 0; i < 34; i++) glow(x, q() * W, q() * H, 60 + q() * 170, [p.foil, "#ffcf7d", p.bloom[0], p.bloom[1]][i % 4], 0.5 + q() * 0.4);
        x.fillStyle = "rgba(226,234,242,.2)";
        x.fillRect(0, 0, W, H);
        if (tex.drops) {
          x.globalAlpha = 0.5;
          lay(x, tex.drops, W, H, 1000);
          x.globalAlpha = 1;
        }
        x.fillStyle = "rgba(14,24,40,.26)";
        x.fillRect(0, 0, W, H);
      });
      const r = rngFrom(4);
      const wet = sheet(st, (x) => {
        x.drawImage(mask, 0, 0, W, H);
        // water gathers at the bottom of a stroke and runs
        for (const l of c.rows.rows) for (let i = 0; i < 4; i++) {
          const dx = l.x + (r() - 0.5) * l.w * 0.85;
          const len = 40 + r() * 130;
          x.fillStyle = x.createLinearGradient(0, l.y - 10, 0, l.y + len);
          (x.fillStyle as CanvasGradient).addColorStop(0, "rgba(0,0,0,.9)");
          (x.fillStyle as CanvasGradient).addColorStop(1, "rgba(0,0,0,.5)");
          x.beginPath();
          x.roundRect(dx - 4, l.y - 14, 8, len, 4);
          x.arc(dx, l.y - 14 + len, 7, 0, TAU);
          x.fill();
        }
      });
      const clear = sheet(st, (x) => {
        x.drawImage(dyed(st, wet, (y) => { y.drawImage(hero.img, 0, 0, W, H); y.fillStyle = "rgba(6,14,28,.52)"; y.fillRect(0, 0, W, H); }), 0, 0, W, H);
        x.globalCompositeOperation = "source-atop";
        x.drawImage(sunk(st, wet, { depth: 2.6, darkA: 0.5, liteA: 0 }), 0, 0, W, H);
        x.globalCompositeOperation = "destination-over";
        x.globalAlpha = 0.6;
        x.drawImage(dyed(st, wet, "#ffffff"), 2.4, 3, W, H);
      });
      return {
        draw(ctx, age) {
          ctx.save();
          ctx.globalAlpha *= ease(age / 1.1);
          ctx.drawImage(fog, 0, 0, W, H);
          ctx.restore();
          wipe(ctx, clear, W, H, span(age, 0.9, 3));
          put(ctx, c.kick, age);
          put(ctx, c.sub, age - 0.8);
        },
      };
    }

    case "marquee": {
      const w = Math.min(cw, 960) - 70;
      const k = small(text.kicker, { size: 44, color: "#b0121c", max: w - 90, lines: 1, caps: true, face: { ...BLOCK, weight: 800 }, track: 0.04 });
      const s = small(text.subtitle, { size: 44, color: "#1b1512", max: w - 90, lines: 2, caps: true, face: { ...BLOCK, weight: 700 }, track: 0.03 });
      let rows = pack(m, set === "deco" ? own : BLOCK, text.title, { cx, top: 0, w: w - 110, h: H * (wide ? 0.42 : 0.34), max: 230, lines: 3, caps: true, lead: 1.12 });
      const h = rows.h + (k ? k.h + 46 : 0) + (s ? s.h + 46 : 0) + 130;
      const y0 = H * 0.47 - h / 2;
      let y = y0 + 65;
      const ky = y;
      if (k) y += k.h + 46;
      rows = shift(rows, y);
      const sy = y + rows.h + 46;
      const frame = 46;
      const bulbs: [number, number][] = [];
      const [fw, fh] = [w + frame, h + frame];
      const nx = Math.round(fw / 58);
      const ny = Math.round(fh / 58);
      for (let i = 0; i <= nx; i++) bulbs.push([cx - fw / 2 + (i / nx) * fw, y0 - frame / 2]);
      for (let i = 1; i < ny; i++) bulbs.push([cx + fw / 2, y0 - frame / 2 + (i / ny) * fh]);
      for (let i = nx; i >= 0; i--) bulbs.push([cx - fw / 2 + (i / nx) * fw, y0 - frame / 2 + fh]);
      for (let i = ny - 1; i > 0; i--) bulbs.push([cx - fw / 2, y0 - frame / 2 + (i / ny) * fh]);
      const board = (lit: boolean) => sheet(st, (x) => {
        const g = mix(p.bloom[0], "#5a0b16", 0.45);
        drop(x, st, 60, 24, 0.7);
        x.fillStyle = vgrad(x, y0 - frame, y0 + h + frame, [[0, mix(g, "#ffffff", 0.2)], [0.5, g], [1, mix(g, "#000000", 0.45)]]);
        x.fillRect(cx - w / 2 - frame, y0 - frame, w + frame * 2, h + frame * 2);
        calm(x);
        x.strokeStyle = foil(x, brass, cx - w / 2, y0, cx + w / 2, y0 + h);
        x.lineWidth = 7;
        x.strokeRect(cx - w / 2 - frame + 3, y0 - frame + 3, w + frame * 2 - 6, h + frame * 2 - 6);
        x.strokeRect(cx - w / 2 - 2, y0 - 2, w + 4, h + 4);
        x.fillStyle = lit ? "#fff3d2" : "#6b6152";
        x.fillRect(cx - w / 2, y0, w, h);
        if (lit) {
          glow(x, cx, y0 + h / 2, w * 0.62, "#ffffff", 0.9);
          x.fillStyle = vgrad(x, y0, y0 + h, [[0, "rgba(180,110,30,.34)"], [0.2, "rgba(180,110,30,0)"], [0.8, "rgba(180,110,30,0)"], [1, "rgba(180,110,30,.34)"]]);
          x.fillRect(cx - w / 2, y0, w, h);
        }
        // the rails the letters hang on
        for (const r of rows.rows) for (const yy of [r.y + r.s * 0.13, r.y - r.s * 0.86]) {
          x.fillStyle = "rgba(70,45,20,.4)";
          x.fillRect(cx - w / 2, yy, w, 3);
          x.fillStyle = "rgba(255,255,255,.7)";
          x.fillRect(cx - w / 2, yy + 3, w, 2);
        }
        x.save();
        drop(x, st, 7, 5, 0.45);
        x.fillStyle = "#1b1512";
        letters(x, rows);
        x.restore();
        if (k) still(x, { it: k, x: cx, y: ky });
        if (s) still(x, { it: s, x: cx, y: sy });
      });
      const on = board(true);
      const off = board(false);
      return {
        draw(ctx, age, idle) {
          hero.draw(ctx, 0.5 - 0.5 * Math.cos(idle * 0.16), idle);
          ctx.fillStyle = `rgba(5,3,12,${0.42 * ease(age / 0.8)})`;
          ctx.fillRect(0, 0, W, H);
          const e = easeOut(age / 0.9);
          ctx.save();
          ctx.translate(0, (1 - e) * -(y0 + h + 120));
          ctx.strokeStyle = "#15100f";
          ctx.lineWidth = 8;
          for (const d of [-0.32, 0.32]) {
            ctx.beginPath();
            ctx.moveTo(cx + d * w, y0 - frame);
            ctx.lineTo(cx + d * w, -H);
            ctx.stroke();
          }
          const lit = age > 1.5 || (age > 0.95 && Math.sin(age * 61) > 0.1);
          if (lit) light(ctx, cx, y0 + h / 2, w * 0.95, "#ffd48a", 0.42);
          ctx.drawImage(lit ? on : off, 0, 0, W, H);
          const flare = sprite("#ffc761");
          bulbs.forEach(([bx, by], i) => {
            const b = lit ? ((i + Math.floor(idle * 5)) % 3 ? 1 : 0.42) : 0.1;
            ctx.globalCompositeOperation = "lighter";
            ctx.globalAlpha = b * 0.75;
            ctx.drawImage(flare, bx - 40, by - 40, 80, 80);
            ctx.globalCompositeOperation = "source-over";
            ctx.globalAlpha = 1;
            ctx.fillStyle = mix("#7a5a35", "#fffbe8", b);
            ctx.beginPath();
            ctx.arc(bx, by, 11, 0, TAU);
            ctx.fill();
          });
          ctx.restore();
        },
      };
    }

    case "brass": {
      const w = Math.min(cw, 940);
      const c = column({ y: H * 0.29, h: H * (wide ? 0.44 : 0.33), w: w * 0.84, max: 190, kick: "#3a2406", sub: "#3a2406", ks: 36, ss: 42, gap: 28 });
      const y0 = (c.kick?.y ?? c.rows.top) - 66;
      const h = c.bottom - y0 + 62;
      const mask = maskOf(c.rows);
      const metal = "#c99a3f";
      const plate = sheet(st, (x) => {
        x.save();
        drop(x, st, 26, 16, 0.7);
        x.fillStyle = "#8a6420";
        box(x, cx, y0 + h / 2, w, h, 26);
        x.fill();
        x.restore();
        x.save();
        box(x, cx, y0 + h / 2, w, h, 26);
        x.clip();
        const g = x.createLinearGradient(cx - w / 2, y0, cx + w / 2, y0 + h);
        for (const [o, col] of [[0, "#8d6722"], [0.16, "#f3d58a"], [0.34, "#b98b35"], [0.52, "#ecc873"], [0.7, "#a87a2a"], [0.88, "#f6dc98"], [1, "#94701f"]] as const) g.addColorStop(o, col);
        x.fillStyle = g;
        x.fillRect(0, y0, W, h);
        // brushed by hand, side to side
        const r = rngFrom(2);
        for (let i = 0; i < h * 1.2; i++) {
          x.fillStyle = r() > 0.5 ? `rgba(255,245,210,${r() * 0.13})` : `rgba(70,40,0,${r() * 0.12})`;
          x.fillRect(cx - w / 2 + (r() - 0.3) * w * 0.5, y0 + r() * h, w * (0.3 + r() * 0.8), 1.2);
        }
        x.restore();
        x.lineWidth = 4;
        x.strokeStyle = "rgba(255,240,195,.85)";
        box(x, cx, y0 + h / 2, w - 5, h - 5, 24);
        x.stroke();
        x.lineWidth = 3;
        x.strokeStyle = "rgba(70,40,4,.55)";
        box(x, cx, y0 + h / 2, w - 62, h - 62, 10);
        x.stroke();
        x.strokeStyle = "rgba(255,240,195,.6)";
        box(x, cx + 1.5, y0 + h / 2 + 2.5, w - 62, h - 62, 10);
        x.stroke();
        for (const a of [-1, 1]) for (const b of [-1, 1]) {
          const [sx, sy] = [cx + a * (w / 2 - 33), y0 + h / 2 + b * (h / 2 - 33)];
          x.save();
          drop(x, st, 5, 3, 0.6);
          const q = x.createRadialGradient(sx - 4, sy - 5, 1, sx, sy, 15);
          q.addColorStop(0, "#fff0c0");
          q.addColorStop(1, "#7d5a1c");
          x.fillStyle = q;
          x.beginPath();
          x.arc(sx, sy, 14, 0, TAU);
          x.fill();
          calm(x);
          x.translate(sx, sy);
          x.rotate(a * b * 0.7 + a);
          x.fillStyle = "rgba(40,22,0,.75)";
          x.fillRect(-11, -1.8, 22, 3.6);
          x.restore();
        }
        x.drawImage(sunk(st, mask, { fill: "#3b2305", depth: 2.8, dark: "#120800", lite: "#fff2c4", liteA: 0.9, darkA: 0.8 }), 0, 0, W, H);
        still(x, c.kick);
        still(x, c.sub);
      });
      const door = sheet(st, (x) => {
        lay(x, tex.wood, W, H, wide ? 1500 : 1200, "#5a3822");
        const panel = (px: number, py: number, pw: number, ph: number) => {
          for (const [i, a, b] of [[0, "rgba(0,0,0,.62)", "rgba(255,210,150,.34)"], [18, "rgba(255,210,150,.28)", "rgba(0,0,0,.5)"]] as const) {
            x.lineWidth = 9;
            x.strokeStyle = a;
            x.beginPath();
            x.moveTo(px + i, py + ph - i);
            x.lineTo(px + i, py + i);
            x.lineTo(px + pw - i, py + i);
            x.stroke();
            x.strokeStyle = b;
            x.beginPath();
            x.moveTo(px + pw - i, py + i);
            x.lineTo(px + pw - i, py + ph - i);
            x.lineTo(px + i, py + ph - i);
            x.stroke();
          }
        };
        const gap = 60;
        const n = wide ? 4 : 2;
        const pw = (W - gap * (n + 1)) / n;
        for (let i = 0; i < n; i++) {
          panel(gap + i * (pw + gap), -40, pw, y0 - 40);
          panel(gap + i * (pw + gap), y0 + h + 70, pw, H - y0 - h - 130);
        }
        x.fillStyle = vgrad(x, 0, H, [[0, "rgba(0,0,0,.3)"], [0.4, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,.5)"]]);
        x.fillRect(0, 0, W, H);
        glow(x, W * 0.3, H * 0.3, W * 0.8, "#ffd9a0", 0.24);
        if (tex.brooch) {
          const k = tinted(tex.brooch, metal, 420, 420, true);
          const s = wide ? 170 : 250;
          drop(x, st, 26, 16, 0.75);
          x.drawImage(k, cx - s / 2, y0 + h + (H * 0.93 - y0 - h) / 2 - s / 2, s, s);
          calm(x);
        }
        toran(x, st, [p.bloom[0], p.bloom[1]], 8, wide ? 5 : 3, 5);
      });
      return {
        draw(ctx, age) {
          ctx.save();
          ctx.globalAlpha *= ease(age / 0.8);
          ctx.drawImage(door, 0, 0, W, H);
          ctx.restore();
          const e = clamp((age - 0.6) / 0.6);
          if (e <= 0) return;
          const z = 1 + (1 - easeOut(e)) * 0.6;
          ctx.save();
          ctx.globalAlpha *= clamp(e * 3);
          ctx.translate(cx, y0 + h / 2);
          ctx.scale(z, z);
          ctx.translate(-cx, -y0 - h / 2);
          ctx.drawImage(plate, 0, 0, W, H);
          ctx.restore();
          const s = span(age, 1.6, 3.4);
          if (s > 0 && s < 1) light(ctx, cx + (s * 1.5 - 0.75) * w, y0 + h * 0.4, 300, "#fff2cc", 0.6 * Math.sin(s * Math.PI));
        },
      };
    }

    case "blocks":
    case "balloons": {
      const isBlock = card.design === "blocks";
      const cols = p.bloom.map((b) => readable(b, "#f0d9b5", isBlock ? 3.2 : 1));
      const words = text.title.trim().split(/\s+/);
      // lines of whole words, as few letters across as will fit
      const count = (s: string) => graphemes(s).length;
      const most = Math.max(...words.map(count));
      const per = Math.max(most, Math.min(wide ? 14 : 9, Math.ceil(Math.sqrt(count(text.title) * (wide ? 3 : 1.3)))));
      const lines: string[] = [];
      for (const w of words) {
        const last = lines[lines.length - 1];
        if (last && count(`${last} ${w}`) <= per) lines[lines.length - 1] = `${last} ${w}`;
        else lines.push(w);
      }
      const area = H * (wide ? 0.6 : 0.56);
      const long = Math.max(...lines.map(count));
      const back = sheet(st, (x) => {
        x.drawImage(bed(), 0, 0, W, H);
        x.fillStyle = alpha(isBlock ? "#fff8ee" : mix(p.sky[1], "#ffffff", 0.4), isBlock ? 0.62 : 0.4);
        x.fillRect(0, 0, W, H);
      });
      const inkc = readable(p.paperInk, "#f4ede2", 9);
      const k = small(text.kicker, { size: 50, color: inkc, max: cw, delay: 0.4 });
      const s = small(text.subtitle, { size: 52, color: inkc, max: cw, delay: 1.6 });
      type Piece = { img: HTMLCanvasElement; x: number; y: number; w: number; h: number; rot: number };
      const pieces: Piece[] = [];
      const r = rngFrom(text.title);
      let top = 0;
      let foot = 0;
      if (isBlock) {
        const size = Math.min(cw / long, area / lines.length, 236);
        const total = size * lines.length;
        top = H * 0.5 - total / 2;
        foot = top + total;
        let n = 0;
        lines.forEach((l, row) => {
          const cells = graphemes(l);
          cells.forEach((ch, i) => {
            if (!ch.trim()) return;
            const col = cols[n++ % 3];
            const pad = 24;
            const img = sheet({ W: size + pad * 2, H: size + pad * 2, scale }, (x) => {
              const o = pad + size / 2;
              const e = size - 7;
              drop(x, st, 14, 9, 0.42);
              x.fillStyle = "#e6c391";
              box(x, o, o, e, e, size * 0.1);
              x.fill();
              calm(x);
              x.save();
              box(x, o, o, e, e, size * 0.1);
              x.clip();
              const u = r() * 700;
              if (tex.wood) x.drawImage(tex.wood, 20 + (n % 4) * 240, u, 190, 190, 0, 0, size + pad * 2, size + pad * 2);
              x.fillStyle = "rgba(247,216,166,.76)";
              x.fillRect(0, 0, 999, 999);
              x.fillStyle = vgrad(x, pad, pad + size, [[0, "rgba(255,250,235,.6)"], [0.16, "rgba(255,250,235,0)"], [0.85, "rgba(110,60,20,0)"], [1, "rgba(110,60,20,.5)"]]);
              x.fillRect(0, 0, 999, 999);
              x.restore();
              x.lineWidth = size * 0.045;
              x.strokeStyle = col;
              box(x, o, o, e * 0.8, e * 0.8, size * 0.06);
              x.stroke();
              const face = /^[\u0000-\u024f]*$/.test(ch) ? FACES.playful.display : HAND;
              setFont(x, face, size * 0.66);
              x.textAlign = "center";
              for (const [d, c2] of [[2.4, "rgba(255,248,225,.9)"], [-1.4, "rgba(60,25,5,.55)"], [0, col]] as const) {
                x.fillStyle = c2;
                x.fillText(ch, o + d * 0.6, o + size * 0.22 + d);
              }
            }, size + pad * 2, size + pad * 2);
            pieces.push({ img, x: cx + (i - (cells.length - 1) / 2) * size, y: top + (row + 0.5) * size, w: size + pad * 2, h: size + pad * 2, rot: (r() - 0.5) * 0.07 });
          });
        });
      } else {
        const face = /^[\u0000-\u024f\s]*$/.test(text.title) ? FACES.playful.display : own;
        setFont(m, face, 100);
        const wOf = (l: string) => graphemes(l).reduce((a, ch) => a + (ch.trim() ? m.measureText(ch).width / 100 + 0.1 : 0.26), 0);
        const px = Math.min(cw / Math.max(...lines.map(wOf)), area / (lines.length * 0.98), 380);
        const total = px * 0.98 * lines.length;
        top = H * 0.47 - total / 2;
        foot = top + total;
        let n = 0;
        lines.forEach((l, row) => {
          let at = cx - (wOf(l) * px) / 2;
          for (const ch of graphemes(l)) {
            setFont(m, face, 100);
            const adv = ch.trim() ? (m.measureText(ch).width / 100 + 0.1) * px : 0.26 * px;
            if (ch.trim()) {
              const img = balloonLetter(ch, face, Math.max(24, px * scale), [p.bloom[0], p.foil, p.bloom[1], p.bloom[2]][n++ % 4]);
              const [iw, ih] = [img.width, img.height];
              const lit = canvas(iw + 60 * scale, ih + 60 * scale);
              drop(lit[1], st, 22, 14, 0.36);
              lit[1].drawImage(img, 30 * scale, 24 * scale);
              pieces.push({ img: lit[0], x: at + adv / 2, y: top + (row + 0.5) * px * 0.98, w: iw / scale + 60, h: ih / scale + 60, rot: (r() - 0.5) * 0.16 });
            }
            at += adv;
          }
        });
      }
      const kick = k && { it: k, x: cx, y: top - k.h - (isBlock ? 60 : 40) };
      const shelf = isBlock ? 46 : 0;
      const sub = s && { it: s, x: cx, y: foot + shelf + (isBlock ? 44 : 70) };
      const plank = isBlock ? sheet(st, (x) => {
        x.save();
        drop(x, st, 30, 22, 0.4);
        x.fillStyle = "#a9713d";
        x.fillRect(-20, foot - 4, W + 40, shelf);
        x.restore();
        x.save();
        x.beginPath();
        x.rect(0, foot - 4, W, shelf);
        x.clip();
        x.translate(0, foot + 300);
        x.rotate(-Math.PI / 2);
        lay(x, tex.wood, 1200, W, 1200);
        x.restore();
        x.fillStyle = vgrad(x, foot - 4, foot + shelf - 4, [[0, "rgba(255,232,190,.7)"], [0.2, "rgba(255,225,180,.28)"], [1, "rgba(50,22,4,.45)"]]);
        x.fillRect(0, foot - 4, W, shelf);
      }) : null;
      return {
        draw(ctx, age, idle) {
          ctx.save();
          ctx.globalAlpha *= ease(age / 0.8);
          ctx.drawImage(back, 0, 0, W, H);
          if (plank) ctx.drawImage(plank, 0, 0, W, H);
          ctx.restore();
          pieces.forEach((q, i) => {
            const e = clamp((age - 0.25 - i * 0.055) / 0.75);
            if (e <= 0) return;
            ctx.save();
            if (isBlock) {
              // falls, knocks, settles
              const f = e < 0.55 ? (e / 0.55) ** 2 : 1 - Math.sin(((e - 0.55) / 0.45) * Math.PI) * 0.05 * (1 - e) * 4;
              ctx.translate(q.x, q.y - (1 - f) * (q.y + q.h));
              ctx.rotate(q.rot + (1 - e) * (i % 2 ? 0.5 : -0.5));
            } else {
              const u = easeOut(e);
              ctx.translate(q.x + Math.sin(idle * 0.9 + i) * 5, q.y + (1 - u) * H * 0.8 + Math.sin(idle * 1.3 + i * 0.8) * 8);
              ctx.rotate(q.rot + Math.sin(idle * 1.1 + i * 1.4) * 0.035);
              ctx.strokeStyle = "rgba(255,255,255,.75)";
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.moveTo(0, q.h * 0.24);
              ctx.quadraticCurveTo(Math.sin(idle + i) * 22, q.h * 0.75, -q.rot * 200, q.h * 1.25);
              ctx.stroke();
            }
            ctx.drawImage(q.img, -q.w / 2, -q.h / 2, q.w, q.h);
            ctx.restore();
          });
          if (!isBlock && sub) {
            ctx.save();
            ctx.globalAlpha *= 0.85 * ease((age - 1.2) / 0.6);
            const pw = Math.max(...sub.it.lines.map((l) => l.width)) + 80;
            ctx.fillStyle = "#fffaf2";
            box(ctx, cx, sub.y + sub.it.h / 2 + 2, pw, sub.it.h + 40, 40);
            ctx.fill();
            ctx.restore();
          }
          put(ctx, kick, age);
          put(ctx, sub, age);
        },
      };
    }

    case "stitch": {
      const R = Math.min(W * 0.455, H * 0.32, (H - 400) / 2);
      const y = H * (wide ? 0.47 : 0.45);
      const thread = readable(mix(p.bloom[0], p.deep, 0.25), "#f7f1e6", 4.5);
      const rows = pack(m, FACES.romance.display, text.title, { cx, top: 0, w: R * 1.62, h: R * 1.02, max: 270, lines: 3, lead: 0.98 });
      const dark = readable(p.deep, "#c9bda9", 6);
      const k = small(text.kicker, { size: 42, color: dark, caps: true, delay: 0 });
      const s = small(text.subtitle, { size: 52, color: dark, delay: 0 });
      const c = { rows: shift(rows, y - rows.h / 2), kick: k && { it: k, x: cx, y: y - R - 92 - k.h }, sub: s && { it: s, x: cx, y: y + R + 74 } };
      const mask = maskOf(c.rows, 0.02);
      const [lines, lx] = canvas(12, 12);
      lx.strokeStyle = "rgba(255,255,255,.5)";
      lx.lineWidth = 2.6;
      lx.beginPath();
      lx.moveTo(-2, 9);
      lx.lineTo(14, 3);
      lx.moveTo(-2, 15);
      lx.lineTo(14, 9);
      lx.moveTo(-2, 3);
      lx.lineTo(14, -3);
      lx.stroke();
      const satin = (col: string) => (x: Ctx) => {
        x.fillStyle = col;
        x.fillRect(0, 0, W, H);
        x.save();
        x.setTransform(1, 0, 0, 1, 0, 0);
        const f = Math.max(0.5, scale * 0.95);
        x.scale(f, f);
        x.fillStyle = x.createPattern(lines, "repeat")!;
        x.fillRect(0, 0, (W * scale) / f, (H * scale) / f);
        x.restore();
      };
      const raised = (x: Ctx, shape: HTMLCanvasElement, col: string) => {
        const dark = dyed(st, shape, "#3a2614");
        x.globalAlpha = 0.24;
        for (const d of [2, 4, 6]) x.drawImage(dark, d * 0.7, d, W, H);
        x.globalAlpha = 1;
        x.drawImage(dyed(st, shape, satin(col)), 0, 0, W, H);
      };
      const flower = (x: Ctx, fx: number, fy: number, s: number, n: number) => {
        for (let i = 0; i < n; i++) {
          x.save();
          x.translate(fx, fy);
          x.rotate((i / n) * TAU);
          x.beginPath();
          x.ellipse(0, -s * 0.62, s * 0.27, s * 0.46, 0, 0, TAU);
          x.fill();
          x.restore();
        }
      };
      const spray = [[-0.62, 0.52, 58], [0.62, 0.52, 58], [-0.32, 0.72, 46], [0.32, 0.72, 46], [0, 0.8, 62], [-0.56, -0.62, 48], [0.56, -0.62, 48], [0, -0.8, 56]] as const;
      const leaves = sheet(st, (x) => {
        x.lineWidth = 7;
        x.lineCap = "round";
        for (const [a, b] of [[0.18, 0.82], [1.18, 1.82]] as const) {
          x.beginPath();
          x.arc(cx, y, R * 0.79, Math.PI * a, Math.PI * b);
          x.stroke();
          for (let i = 0; i < 17; i++) {
            const an = Math.PI * (a + ((b - a) * i) / 16);
            x.save();
            x.translate(cx + Math.cos(an) * R * 0.79, y + Math.sin(an) * R * 0.79);
            x.rotate(an + (i % 2 ? 0.7 : 2.4));
            x.beginPath();
            x.ellipse(22, 0, 23, 9, 0, 0, TAU);
            x.fill();
            x.restore();
          }
        }
      });
      const petals3 = p.bloom.map((_, k) => sheet(st, (x) => spray.forEach(([a, b, s], i) => i % 3 === k && flower(x, cx + a * R, y + b * R, s, 6))));
      const hearts = sheet(st, (x) => spray.forEach(([a, b, s]) => { x.beginPath(); x.arc(cx + a * R, y + b * R, s * 0.22, 0, TAU); x.fill(); }));
      const work = sheet(st, (x) => {
        lay(x, tex.linen, W, H, 1200, "#ddd3c2");
        x.fillStyle = vgrad(x, 0, H, [[0, "rgba(255,248,235,.3)"], [1, "rgba(70,45,30,.3)"]]);
        x.fillRect(0, 0, W, H);
        x.save();
        drop(x, st, 34, 22, 0.5);
        x.beginPath();
        x.arc(cx, y, R + 26, 0, TAU);
        x.fillStyle = "#8d5c33";
        x.fill();
        x.restore();
        x.save();
        x.beginPath();
        x.arc(cx, y, R + 26, 0, TAU);
        x.arc(cx, y, R, 0, TAU, true);
        x.clip();
        lay(x, tex.wood, W, H, 1200);
        x.fillStyle = "rgba(226,178,118,.55)";
        x.fillRect(0, 0, W, H);
        const g = x.createRadialGradient(cx, y, R, cx, y, R + 26);
        g.addColorStop(0, "rgba(50,25,5,.6)");
        g.addColorStop(0.45, "rgba(255,240,210,.55)");
        g.addColorStop(1, "rgba(50,25,5,.6)");
        x.fillStyle = g;
        x.fillRect(0, 0, W, H);
        x.restore();
        x.save();
        x.beginPath();
        x.arc(cx, y, R, 0, TAU);
        x.clip();
        lay(x, tex.linen, W, H, 700, "#f3ecdf");
        x.fillStyle = "rgba(255,251,243,.66)";
        x.fillRect(0, 0, W, H);
        const e = x.createRadialGradient(cx - 10, y - 14, R * 0.86, cx, y, R);
        e.addColorStop(0, "rgba(60,35,15,0)");
        e.addColorStop(1, "rgba(60,35,15,.42)");
        x.fillStyle = e;
        x.fillRect(0, 0, W, H);
        x.restore();
        x.fillStyle = foil(x, "#c9a050", cx - 30, 0, cx + 30, 0);
        x.fillRect(cx - 25, y - R - 62, 50, 40);
        raised(x, leaves, mix(p.leaf, "#5b8f5e", 0.3));
        petals3.forEach((q, i) => raised(x, q, p.bloom[i]));
        raised(x, hearts, mix(p.foil, "#ffcf4a", 0.3));
        still(x, c.kick);
        still(x, c.sub);
      });
      const names = sheet(st, (x) => raised(x, mask, thread));
      return {
        draw(ctx, age) {
          const z = 1 + (1 - easeOut(age / 1.6)) * 0.35;
          ctx.save();
          ctx.globalAlpha *= ease(age / 0.9);
          ctx.translate(cx, y);
          ctx.scale(z, z);
          ctx.translate(-cx, -y);
          ctx.drawImage(work, 0, 0, W, H);
          wipe(ctx, names, W, H, span(age, 0.9, 3));
          ctx.restore();
        },
      };
    }

    case "magazine": {
      const pic = t.portrait?.shot.own ? t.portrait : null;
      const mx = wide ? W * 0.06 : 62;
      const face = set === "poster" ? BLOCK : set === "modern" ? THIN : PRESS;
      const rows = pack(m, face, text.title, { cx, top: Math.max(H * 0.075, H * 0.034 + 62), w: W - mx * 2, h: H * (wide ? 0.34 : 0.25), max: 420, lines: 2, caps: true, lead: 0.9, fill: !wide });
      const issue = small([text.date, text.venue].filter(Boolean).join("   "), { size: 34, color: "#ffffff", max: W - mx * 2, lines: 1, caps: true, face: { ...BLOCK, weight: 600 }, track: 0.05, delay: 0.5 });
      const k = small(text.kicker, { size: 94, color: "#ffffff", max: Math.min(W * 0.74, 800), lines: 2, face: PRESS, delay: 1 });
      const s = small(text.subtitle, { size: 50, color: "#ffffff", max: Math.min(W * 0.66, 760), lines: 3, delay: 1.4 });
      const foot = H * 0.885;
      const sub = s && { it: { ...s, left: true }, x: mx, y: foot - s.h };
      const kick = k && { it: { ...k, left: true }, x: mx, y: foot - (s ? s.h + 18 : 0) - k.h };
      const names = dyed(st, maskOf(rows), "#ffffff");
      const own2 = pic && sheet(st, (x) => cover(x, pic.im, pic.shot, 0, 0, W, H));
      const [bw, bh] = [190, 120];
      const code = sheet({ W: bw, H: bh, scale }, (x) => {
        x.fillStyle = "#fff";
        x.fillRect(0, 0, bw, bh);
        x.fillStyle = "#111";
        const r = rngFrom(text.title);
        for (let i = 14; i < bw - 16;) {
          const b = 2 + Math.floor(r() * 3) * 1.6;
          x.fillRect(i, 12, b, bh - 24);
          i += b + 2 + r() * 5;
        }
      }, bw, bh);
      return {
        draw(ctx, age, idle) {
          const e = easeOut(age / 2.2);
          ctx.save();
          if (own2) {
            const z = 1.02 + (1 - e) * 0.16;
            ctx.translate(cx, H * 0.45);
            ctx.scale(z, z);
            ctx.translate(-cx, -H * 0.45);
            ctx.drawImage(own2, 0, 0, W, H);
          } else hero.draw(ctx, 0.5 - 0.5 * Math.cos(idle * 0.16), idle);
          ctx.restore();
          const a = ease(age / 0.9);
          ctx.fillStyle = vgrad(ctx, 0, H, [[0, alpha(t.veil, 0.72 * a)], [0.34, alpha(t.veil, 0.1 * a)], [0.56, alpha(t.veil, 0.05 * a)], [0.8, alpha(t.veil, 0.62 * a)], [1, alpha(t.veil, 0.85 * a)]]);
          ctx.fillRect(0, 0, W, H);
          ctx.save();
          ctx.globalAlpha *= clamp((age - 0.2) * 2);
          ctx.translate(0, -(1 - easeOut((age - 0.2) / 0.9)) * H * 0.2);
          ctx.drawImage(names, 0, 0, W, H);
          ctx.restore();
          if (issue) put(ctx, { it: issue, x: cx, y: H * 0.034 }, age);
          put(ctx, kick, age);
          put(ctx, sub, age);
          ctx.save();
          ctx.globalAlpha *= ease((age - 1.6) / 0.5);
          ctx.drawImage(code, W - mx - bw, foot - bh, bw, bh);
          ctx.restore();
        },
      };
    }

    case "neon": {
      const latin = /^[\u0000-\u024f\s\u2010-\u2044]*$/.test(text.title);
      const c = column({ y: H * 0.17, h: H * 0.64, face: latin ? { ...FACES.modern.script, size: 1 } : own, max: 330, lead: 0.98, share: 0.74, kick: mix(p.bloom[1], "#ffffff", 0.45), smallFace: { ...BLOCK, weight: 600 }, ks: 48, ss: 50, gap: 62 });
      const mask = maskOf(c.rows, 0.012);
      const tube = p.bloom[0];
      const lit = sheet(st, (x) => {
        x.fillStyle = mix(tube, "#ffffff", 0.2);
        for (const [b, a] of [[90, 0.9], [44, 0.9], [16, 1]] as const) {
          x.shadowColor = alpha(tube, a);
          x.shadowBlur = b * scale;
          letters(x, c.rows, 0.012);
        }
        calm(x);
        x.drawImage(dyed(st, mask, mix(tube, "#ffffff", 0.35)), 0, 0, W, H);
        x.fillStyle = "#fffafc";
        x.globalAlpha = 0.92;
        letters(x, c.rows);
      });
      const dead = sheet(st, (x) => {
        x.globalAlpha = 0.6;
        x.drawImage(dyed(st, mask, "#000000"), 9, 14, W, H);
        x.globalAlpha = 1;
        x.drawImage(dyed(st, mask, "#8d8488"), 0, 0, W, H);
      });
      const [y0, y1] = [(c.kick?.y ?? c.rows.top) - 70, c.bottom + 60];
      const loop = sheet(st, (x) => {
        x.lineCap = "round";
        for (const [b, w, col] of [[70, 12, p.bloom[1]], [24, 12, p.bloom[1]], [0, 6, "#ffffff"]] as const) {
          x.strokeStyle = b ? mix(col, "#ffffff", 0.2) : alpha(col, 0.9);
          x.shadowColor = b ? col : "transparent";
          x.shadowBlur = b * scale;
          x.lineWidth = w;
          box(x, cx, (y0 + y1) / 2, cw + 40, y1 - y0, 70);
          x.stroke();
        }
      });
      const wall = sheet(st, (x) => {
        lay(x, tex.brick, W, H, 900, "#5a2a20");
        x.fillStyle = "rgba(8,3,12,.74)";
        x.fillRect(0, 0, W, H);
      });
      return {
        draw(ctx, age, idle) {
          ctx.save();
          ctx.globalAlpha *= ease(age / 0.7);
          ctx.drawImage(wall, 0, 0, W, H);
          ctx.restore();
          const on = age > 1.9 ? 0.95 + 0.05 * Math.sin(idle * 23) : age > 0.8 && Math.sin(age * 47) + Math.sin(age * 19) > 0.35 ? 0.8 : 0;
          const on2 = age > 1.4 ? 1 : 0;
          ctx.save();
          ctx.globalAlpha *= clamp(age * 2);
          ctx.drawImage(dead, 0, 0, W, H);
          ctx.restore();
          if (on) {
            light(ctx, cx, c.rows.top + c.rows.h / 2, cw * 0.95, tube, 0.5 * on);
            ctx.save();
            ctx.globalAlpha *= on;
            ctx.drawImage(lit, 0, 0, W, H);
            ctx.restore();
          }
          if (on2) {
            for (const yy of [y0, y1]) light(ctx, cx, yy, cw * 0.7, p.bloom[1], 0.26);
            ctx.drawImage(loop, 0, 0, W, H);
          }
          put(ctx, c.kick, age - 1);
          put(ctx, c.sub, age - 0.7);
        },
      };
    }

    case "news": {
      const pic = t.portrait ?? (heroIm && { im: heroIm, shot: hero.shot });
      const w = wide ? Math.min(W * 0.7, H * 1.2) : W * 0.9;
      const h = wide ? H * 0.88 : Math.min(H * 0.8, w * 1.56);
      const S: Stage = { W: w, H: h, scale };
      const stock = "#ebe4d4";
      const press = "#1c1917";
      const pad = 40;
      const iw = w - pad * 2;
      const page = sheet(S, (x) => {
        x.fillStyle = stock;
        x.fillRect(0, 0, w, h);
        tooth(x, tex.paper, w, h);
        const rule = (y: number, l = 2) => { x.fillStyle = press; x.fillRect(pad, y, iw, l); };
        let y = pad;
        const mast = pack(m, PRESS, text.kicker || card.occasion, { cx: w / 2, top: y, w: iw, h: h * 0.075, max: 92, lines: 1 });
        x.fillStyle = press;
        letters(x, mast);
        y += mast.h + 18;
        rule(y, 5);
        const line = small([text.date, text.time, text.venue].filter(Boolean).join("  ·  "), { size: 25, color: press, max: iw, lines: 1, face: { ...BLOCK, weight: 600 }, caps: true, track: 0.03 });
        if (line) {
          still(x, { it: line, x: w / 2, y: y + 13 });
          y += line.h + 20;
        } else y += 10;
        rule(y);
        y += 24;
        const head = pack(m, PRESS, text.title, { cx: w / 2, top: y, w: iw, h: h * (wide ? 0.24 : 0.25), max: 330, lines: 3, caps: true, lead: 0.92 });
        letters(x, head);
        y += head.h + 22;
        const deck = small(text.subtitle, { size: 42, color: press, max: iw, lines: 2, face: { ...PRESS, weight: 600 } });
        if (deck) {
          still(x, { it: deck, x: w / 2, y });
          y += deck.h + 16;
        }
        rule(y);
        y += 22;
        const story = text.message;
        const rest = h - pad - y;
        const pw = wide && story ? iw * 0.6 : iw;
        const colW = wide ? iw - pw - 30 : (iw - 30) / 2;
        const it = story ? layout(m, set, { text: story, role: "body", face: { family: "Playfair Display", weight: 800, size: 0.9 }, size: 38, fill: { color: press }, max: colW, maxLines: 20, lead: 1.32 }) : null;
        const half = it ? (wide ? it.lines.length : Math.ceil(it.lines.length / 2)) : 0;
        // the picture takes what the story leaves
        const ph = story && !wide ? Math.max(rest * 0.5, rest - half * it!.lead - 40) : rest;
        if (pic) {
          const [im, ix] = canvas(pw * scale, ph * scale);
          ix.scale(scale, scale);
          cover(ix, pic.im, pic.shot, 0, 0, pw, ph);
          // printed: greys, then a fine screen of dots
          ix.globalCompositeOperation = "saturation";
          ix.fillStyle = "#777";
          ix.fillRect(0, 0, pw, ph);
          ix.globalCompositeOperation = "overlay";
          ix.fillStyle = "rgba(255,255,255,.22)";
          ix.fillRect(0, 0, pw, ph);
          ix.globalCompositeOperation = "source-over";
          ix.fillStyle = "rgba(20,16,12,.2)";
          for (let j = 0, q = 0; j < ph; j += 4, q++) for (let i = q % 2 ? 2.5 : 0; i < pw; i += 5) ix.fillRect(i, j, 1.7, 1.7);
          x.globalCompositeOperation = "multiply";
          x.drawImage(im, pad, y, pw, ph);
          x.globalCompositeOperation = "source-over";
        }
        if (it) {
          const ll = it.lines;
          setFont(x, it.face, it.size);
          x.textAlign = "left";
          x.fillStyle = press;
          const ty = wide ? y : y + ph + 20;
          const fit = Math.min(1, (h - pad - ty) / (half * it.lead));
          ll.forEach((l, i) => {
            const col = i >= half ? 1 : 0;
            setFont(x, it.face, it.size * fit);
            x.fillText(l.text, wide ? pad + pw + 30 : pad + col * (colW + 30), ty + ((i - col * half) * it.lead + it.size) * fit);
          });
          if (!wide) x.fillRect(w / 2 - 1, ty, 1.5, h - pad - ty);
        }
        // the fold
        x.fillStyle = vgrad(x, h / 2 - 40, h / 2 + 40, [[0, "rgba(60,45,25,0)"], [0.48, "rgba(60,45,25,.2)"], [0.52, "rgba(255,255,255,.5)"], [1, "rgba(255,255,255,0)"]]);
        x.fillRect(0, h / 2 - 40, w, 80);
      }, w, h);
      const desk = sheet(st, (x) => {
        lay(x, tex.wood, W, H, 1200, "#5a3822");
        x.fillStyle = "rgba(15,6,2,.5)";
        x.fillRect(0, 0, W, H);
        glow(x, W * 0.7, H * 0.1, Math.max(W, H) * 0.6, "#ffe0b0", 0.3);
      });
      return {
        draw(ctx, age) {
          ctx.save();
          ctx.globalAlpha *= ease(age / 0.6);
          ctx.drawImage(desk, 0, 0, W, H);
          ctx.restore();
          // spins in, as the papers always did
          const e = easeOut((age - 0.1) / 1.5);
          if (e <= 0) return;
          ctx.save();
          ctx.translate(cx, H * 0.475);
          ctx.rotate(0.022 + (1 - e) * TAU * 2);
          const z = 0.04 + 0.96 * e;
          ctx.scale(z, z);
          drop(ctx, st, 44, 22, 0.65);
          ctx.drawImage(page, -w / 2, -h / 2, w, h);
          ctx.restore();
        },
      };
    }
  }
  return null;
}
