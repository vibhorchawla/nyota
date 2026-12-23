import type { FontSet } from "../card";
import { clamp, easeOut, gilt, span, type Ctx } from "./paint";

/** Scripts the Latin faces lack fall through to these, then to the system. */
const FALLBACK = `"Tiro Devanagari Hindi","Amiri","Noto Serif Telugu","Noto Serif Tamil","Noto Serif Bengali","Noto Serif Gurmukhi","Nirmala UI",serif`;

export type Face = { family: string; weight: number; size: number; caps?: boolean; track?: number; wide?: boolean };
type Role = "display" | "script" | "body";

export const FACES: Record<FontSet, Record<Role, Face>> = {
  regal: {
    display: { family: "Cinzel", weight: 500, size: 0.8, track: 0.02 },
    script: { family: "Great Vibes", weight: 400, size: 1.25 },
    body: { family: "Cormorant Garamond", weight: 600, size: 1.12 },
  },
  romance: {
    display: { family: "Great Vibes", weight: 400, size: 1.22 },
    script: { family: "Great Vibes", weight: 400, size: 1.2 },
    body: { family: "Cormorant Garamond", weight: 600, size: 1.12 },
  },
  heritage: {
    display: { family: "Yeseva One", weight: 400, size: 0.9 },
    script: { family: "Parisienne", weight: 400, size: 1.15 },
    body: { family: "Marcellus", weight: 400, size: 1 },
  },
  modern: {
    display: { family: "Italiana", weight: 400, size: 1.05 },
    script: { family: "Parisienne", weight: 400, size: 1.1 },
    body: { family: "Marcellus", weight: 400, size: 0.98 },
  },
  deco: {
    display: { family: "Limelight", weight: 400, size: 0.86 },
    script: { family: "Parisienne", weight: 400, size: 1.1 },
    body: { family: "Marcellus", weight: 400, size: 1 },
  },
  playful: {
    display: { family: "Fredoka", weight: 600, size: 0.98 },
    script: { family: "Fredoka", weight: 500, size: 0.9 },
    body: { family: "Fredoka", weight: 400, size: 0.96 },
  },
  poster: {
    display: { family: "Anek Latin Variable", weight: 800, size: 0.98, wide: true, track: -0.02 },
    script: { family: "Anek Latin Variable", weight: 300, size: 0.9 },
    body: { family: "Anek Latin Variable", weight: 500, size: 0.98 },
  },
};

export const cssFont = (f: Face, px: number | string) => `${f.weight} ${typeof px === "number" ? Math.round(px * 10) / 10 : px}px "${f.family}",${FALLBACK}`;

/** Canvas does not wait for web fonts, so load every face with the glyphs it will need. */
export async function loadFaces(set: FontSet, text: string, more: Face[] = []) {
  if (typeof document === "undefined" || !document.fonts) return;
  const faces = [...Object.values(FACES[set]), ...more];
  const jobs = [
    ...faces.map((f) => document.fonts.load(`${f.weight} 40px "${f.family}"`, text + "&0123456789")),
    document.fonts.load(`400 40px "Tiro Devanagari Hindi"`, text),
    document.fonts.load(`400 40px "Amiri"`, text),
  ];
  await Promise.race([Promise.allSettled(jobs), new Promise((r) => setTimeout(r, 6000))]);
}

const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;
const PLAIN = /^[\u0000-\u024f\u1e00-\u1eff\u2010-\u2044\u20a0-\u20bf\s]*$/;

export type Effect = "letters" | "words" | "wipe" | "fade";
export type Fill = { color: string; foil?: string };

type Line = { text: string; width: number; y: number; bits: { s: string; x: number }[]; at: number };
export type TextItem = {
  kind: "text";
  lines: Line[];
  face: Face;
  size: number;
  lead: number;
  fill: Fill;
  effect: Effect;
  rtl: boolean;
  delay: number;
  h: number;
  gap: number;
  alpha: number;
  /** Set against x=0 instead of centred on it. */
  left?: boolean;
};
export type DrawItem = { kind: "draw"; h: number; gap: number; delay: number; draw: (ctx: Ctx, age: number) => void };
export type Item = TextItem | DrawItem;

type Spec = {
  text: string;
  role: Role;
  /** A face from outside the card's own set. */
  face?: Face;
  left?: boolean;
  size: number;
  fill: Fill;
  effect?: Effect;
  max: number;
  maxLines?: number;
  gap?: number;
  delay?: number;
  lead?: number;
  track?: number;
  caps?: boolean;
  alpha?: number;
};

export function setFont(ctx: Ctx, face: Face, px: number) {
  ctx.font = cssFont(face, px);
  const c = ctx as Ctx & { letterSpacing?: string; fontStretch?: string };
  if ("letterSpacing" in c) c.letterSpacing = `${(face.track ?? 0) * px}px`;
  if ("fontStretch" in c) c.fontStretch = face.wide ? "expanded" : "normal";
}

function wrap(ctx: Ctx, text: string, max: number): string[] {
  const out: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? line + " " + word : word;
      if (line && ctx.measureText(next).width > max) {
        out.push(line);
        line = word;
      } else line = next;
    }
    if (line) out.push(line);
  }
  return out;
}

/** Fit, wrap and balance a run of text once; drawing it per frame is then cheap. */
export function layout(ctx: Ctx, set: FontSet, s: Spec): TextItem {
  const base = s.face ?? FACES[set][s.role];
  const plain = PLAIN.test(s.text);
  const face: Face = { ...base, track: plain ? (s.track ?? base.track) : 0 };
  const text = s.caps && plain ? s.text.toUpperCase() : s.text;
  let size = s.size * (plain ? base.size : 0.92);
  let lines: string[] = [];
  const cap = s.maxLines ?? 3;
  for (let i = 0; i < 24; i++) {
    setFont(ctx, face, size);
    lines = wrap(ctx, text, s.max);
    const widest = Math.max(0, ...lines.map((l) => ctx.measureText(l).width));
    if (lines.length <= cap && widest <= s.max) break;
    size *= 0.93;
  }
  if (lines.length > 1 && !text.includes("\n")) {
    // balance: narrowest measure that keeps the same number of lines
    let lo = s.max * 0.4;
    let hi = s.max;
    for (let i = 0; i < 9; i++) {
      const mid = (lo + hi) / 2;
      const t = wrap(ctx, text, mid);
      if (t.length <= lines.length && t.every((l) => ctx.measureText(l).width <= mid)) hi = mid;
      else lo = mid;
    }
    lines = wrap(ctx, text, hi);
  }
  const rtl = RTL.test(text);
  let effect: Effect = s.effect ?? "fade";
  if (effect === "letters" && !plain) effect = rtl ? "wipe" : "words";
  if (effect === "words" && rtl) effect = "wipe";
  const lead = size * (s.lead ?? (plain ? 1.16 : 1.4));
  let at = 0;
  const made: Line[] = lines.map((l, i) => {
    const width = ctx.measureText(l).width;
    const bits: Line["bits"] = [];
    if (effect === "letters") {
      const chars = Array.from(l);
      let prefix = "";
      for (const c of chars) {
        prefix += c;
        const x = ctx.measureText(prefix).width - ctx.measureText(c).width;
        if (c.trim()) bits.push({ s: c, x });
      }
    } else if (effect === "words") {
      let prefix = "";
      for (const w of l.split(" ")) {
        bits.push({ s: w, x: prefix ? ctx.measureText(prefix).width : 0 });
        prefix += w + " ";
      }
    }
    const line = { text: l, width, y: i * lead, bits, at };
    at += effect === "letters" ? bits.length * 0.034 : effect === "words" ? bits.length * 0.085 : 0.28;
    return line;
  });
  return {
    kind: "text", lines: made, left: s.left, face, size, lead, fill: s.fill, effect, rtl, alpha: s.alpha ?? 1,
    delay: s.delay ?? 0, h: made.length * lead, gap: s.gap ?? 0,
  };
}

/** Draw centred on x=0, with y=0 the top of the block. `age` is seconds since the scene began. */
export function drawText(ctx: Ctx, it: TextItem, age: number) {
  const t = age - it.delay;
  if (t <= 0) return;
  ctx.save();
  setFont(ctx, it.face, it.size);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.direction = it.rtl ? "rtl" : "ltr";
  const base = ctx.globalAlpha * it.alpha;
  for (const l of it.lines) {
    const x0 = -l.width / 2;
    ctx.save();
    if (it.left) ctx.translate(-x0, 0);
    const y = l.y + it.lead * 0.76;
    ctx.fillStyle = it.fill.foil
      ? gilt(ctx, it.fill.foil, x0, y - it.size, x0 + l.width, y + it.size * 0.4, span(t, 1.1, 2.7))
      : it.fill.color;
    if (it.effect === "letters" || it.effect === "words") {
      const each = it.effect === "letters" ? 0.034 : 0.085;
      l.bits.forEach((b, i) => {
        const p = span(t, l.at + i * each, l.at + i * each + 0.7);
        if (p <= 0) return;
        const e = easeOut(p);
        ctx.globalAlpha = base * clamp(p * 1.6);
        ctx.fillText(b.s, x0 + b.x, y + (1 - e) * it.size * 0.42);
      });
    } else if (it.effect === "wipe") {
      const p = span(t, l.at, l.at + 0.5 + l.width / 900);
      if (p <= 0) { ctx.restore(); continue; }
      const reach = l.width + it.size;
      const px = x0 - it.size * 0.5 + reach * easeOut(p) ** 0.9;
      ctx.save();
      ctx.globalAlpha = base;
      ctx.beginPath();
      const top = y - it.size * 1.5;
      const bot = y + it.size * 0.95;
      if (it.rtl) {
        const q = -px;
        ctx.moveTo(-x0 + it.size, top);
        ctx.lineTo(q - it.size * 0.3, top);
        ctx.lineTo(q + it.size * 0.3, bot);
        ctx.lineTo(-x0 + it.size, bot);
      } else {
        ctx.moveTo(x0 - it.size, top);
        ctx.lineTo(px + it.size * 0.3, top);
        ctx.lineTo(px - it.size * 0.3, bot);
        ctx.lineTo(x0 - it.size, bot);
      }
      if (p < 1) ctx.clip();
      ctx.textAlign = "center";
      ctx.fillText(l.text, 0, y);
      ctx.restore();
    } else {
      const p = span(t, l.at, l.at + 0.7);
      ctx.globalAlpha = base * p;
      ctx.textAlign = "center";
      ctx.fillText(l.text, 0, y + (1 - easeOut(p)) * 18);
    }
    ctx.restore();
  }
  ctx.restore();
}

export type Stack = { items: Item[]; h: number };
export function stack(items: (Item | null | false | undefined | "")[]): Stack {
  const list = items.filter((i): i is Item => !!i);
  return { items: list, h: list.reduce((n, i, k) => n + i.h + (k ? i.gap : 0), 0) };
}
/** Draw a stack centred horizontally on 0 with its top at `y`. */
export function drawStack(ctx: Ctx, s: Stack, y: number, age: number) {
  s.items.forEach((it, i) => {
    if (i) y += it.gap;
    ctx.save();
    ctx.translate(0, y);
    if (it.kind === "text") drawText(ctx, it, age);
    else if (age > it.delay) it.draw(ctx, age - it.delay);
    ctx.restore();
    y += it.h;
  });
}
