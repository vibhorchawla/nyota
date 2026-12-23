/**
 * Directs a card: cuts it into scenes on the beat, lays the lettering over the
 * photographs and draws any instant of the film. `draw(ctx, t)` is a pure function
 * of time, so the live preview, the guest's screen and the MP4 match frame for frame.
 */
import { barSeconds } from "../audio/music";
import { alpha, contrast, FORMATS, luminance, mix, parseDate, readable, type Card } from "../card";
import { album, type Shot } from "../photos";
import { buildAir } from "./air";
import { buildOpener, loadKit, waxSeal } from "./openers";
import { archPath, canvas, clamp, dot, ease, easeOut, foil, glow, grain, light, span, TAU, vgrad, type Ctx } from "./paint";
import { buildPlate, loadImage, soften, type Plate, type Stage } from "./photo";
import { cssFont, drawStack, drawText, FACES, layout, loadFaces, stack, type DrawItem, type Fill, type Item, type Stack } from "./type";

export type SceneKind = "open" | "title" | "photo" | "message" | "event" | "date" | "close";
/** `n` counts photos and functions. */
export type Scene = { kind: SceneKind; start: number; dur: number; n?: number };
export type Timeline = { scenes: Scene[]; duration: number; opensAt: number; hold: number; rest: number; poster: number };

export function timelineOf(card: Card): Timeline {
  const bar = barSeconds(card.music);
  const snap = (want: number) => Math.max(1, Math.round(want / bar)) * bar;
  const { text } = card;
  const moments = album(card).moments.length;
  const plan: [SceneKind, number, number?][] = [["open", snap(4.2)], ["title", snap(5)]];
  for (let i = 0; i < moments; i++) plan.push(["photo", snap(moments > 3 ? 2.5 : 3.2), i]);
  if (text.message) plan.push(["message", snap(3 + text.message.length * 0.024)]);
  card.events.forEach((_, i) => plan.push(["event", snap(2.8), i]));
  if (text.date || text.venue) plan.push(["date", snap(5)]);
  plan.push(["close", snap(4.6)]);
  let t = 0;
  const scenes = plan.map(([kind, dur, n]) => {
    const s: Scene = { kind, start: t, dur, n };
    t += dur;
    return s;
  });
  const hold = scenes[0].dur * 0.28;
  const title = scenes[1];
  return { scenes, duration: t, hold, opensAt: hold, rest: title.start + title.dur - 0.5, poster: title.start + Math.min(3.2, title.dur * 0.7) };
}

export type Film = {
  W: number;
  H: number;
  timeline: Timeline;
  /** `idle` keeps lights, water and petals moving while `t` waits for a tap. */
  draw: (ctx: Ctx, t: number, idle?: number) => void;
};
export type FilmOptions = {
  /** Only the opening and the names: all a guest's first screen or a closed card needs. */
  front?: boolean;
};

const CROSS = 0.9;

/* ---------- small animated ornaments ---------- */

function rule(color: string, delay: number, gap: number, w = 190): DrawItem {
  return {
    kind: "draw", h: 26, gap, delay,
    draw(ctx, age) {
      const e = easeOut(age / 0.9);
      for (const s of [-1, 1]) {
        const g = ctx.createLinearGradient(s * 20, 0, s * (24 + w * e), 0);
        g.addColorStop(0, color);
        g.addColorStop(1, alpha(color, 0));
        ctx.fillStyle = g;
        ctx.fillRect(s > 0 ? 24 : -24 - w * e, 12, w * e, 2.4);
      }
      ctx.save();
      ctx.translate(0, 13);
      ctx.rotate(Math.PI / 4 + (1 - e) * 2);
      ctx.fillStyle = color;
      ctx.fillRect(-7 * e, -7 * e, 14 * e, 14 * e);
      ctx.restore();
    },
  };
}

/** Classic "AUGUST | 26 | 2027" row, with a ring drawn round the day. */
function dateRow(ctx: Ctx, card: Card, date: Date, ink: string, accent: Fill, delay: number): DrawItem {
  const set = card.font;
  const parts = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", weekday: "long" }).formatToParts(date);
  const get = (t: string) => parts.find((x) => x.type === t)?.value ?? "";
  const side = (text: string) => layout(ctx, set, { text, role: "body", size: 47, fill: { color: ink }, max: 236, maxLines: 1, caps: true, track: 0.1, effect: "fade", delay: 0.5 });
  const week = layout(ctx, set, { text: get("weekday"), role: "body", size: 46, fill: { color: ink }, max: 460, maxLines: 1, caps: true, track: 0.18, effect: "letters", delay: 0.1 });
  const day = layout(ctx, set, { text: String(date.getDate()), role: set === "romance" ? "body" : "display", size: 184, fill: accent, max: 300, maxLines: 1, effect: "fade", delay: 0.2 });
  const month = side(get("month"));
  const year = side(get("year"));
  return {
    kind: "draw", h: 340, gap: 24, delay,
    draw(c, age) {
      drawStack(c, { items: [week], h: week.h }, 0, age);
      const cy = 208;
      c.save();
      c.translate(0, cy - day.lead * 0.47);
      drawStack(c, { items: [day], h: day.h }, 0, age);
      c.restore();
      const e = easeOut((age - 0.5) / 1.3);
      if (e > 0) {
        c.strokeStyle = foil(c, card.palette.foil, -120, cy - 120, 120, cy + 120);
        c.lineWidth = 4;
        c.beginPath();
        c.arc(0, cy, 128, -Math.PI / 2, -Math.PI / 2 + TAU * e);
        c.stroke();
        c.fillStyle = card.palette.foil;
        dot(c, Math.cos(-Math.PI / 2 + TAU * e) * 128, cy + Math.sin(-Math.PI / 2 + TAU * e) * 128, 7);
      }
      for (const [it, s] of [[month, -1], [year, 1]] as const) {
        c.save();
        c.translate(s * 276, cy - it.lead * 0.5);
        drawStack(c, { items: [it], h: it.h }, 0, age);
        c.restore();
        const l = easeOut((age - 0.7) / 0.7);
        if (l <= 0) continue;
        c.fillStyle = alpha(card.palette.foil, 0.7);
        for (const d of [-1, 1]) c.fillRect(s * 276 - 92 * l, cy + d * 42, 184 * l, 2);
      }
    },
  };
}

/** The outline a photograph is set in. */
function frameShape(frame: Card["frame"], w: number, h: number, o: number): Path2D {
  if (frame === "cusp" || frame === "gothic" || frame === "arch") return archPath(frame === "arch" ? "round" : frame, 0, -o, w + o * 2, h + o);
  const q = new Path2D();
  if (frame !== "deco") {
    q.roundRect(-w / 2 - o, -o, w + o * 2, h + o * 2, frame === "scallop" ? 84 + o : 5);
    return q;
  }
  const s = 38;
  const [x0, x1, y0, y1] = [-w / 2 - o, w / 2 + o, -o, h + o];
  const pts = [[x0 + s, y0], [x1 - s, y0], [x1 - s, y0 + s], [x1, y0 + s], [x1, y1 - s], [x1 - s, y1 - s], [x1 - s, y1], [x0 + s, y1], [x0 + s, y1 - s], [x0, y1 - s], [x0, y0 + s], [x0 + s, y0 + s]];
  pts.forEach(([a, b], i) => (i ? q.lineTo(a, b) : q.moveTo(a, b)));
  q.closePath();
  return q;
}

/* ---------- the film ---------- */

/** `size` is a width in pixels, or a whole viewport to fill. */
export async function createFilm(card: Card, size: number | { w: number; h: number }, opts: FilmOptions = {}): Promise<Film> {
  const fmt = FORMATS[card.format];
  const pw = typeof size === "number" ? size : size.w;
  const ph = typeof size === "number" ? Math.round((size * fmt.h) / fmt.w) : size.h;
  const scale = Math.min(pw, ph) / 1080;
  const stage: Stage = { W: pw / scale, H: ph / scale, scale };
  const { W, H } = stage;
  const small = Math.max(pw, ph) <= 760;
  const p = card.palette;
  const set = card.font;
  const text = card.text;
  const timeline = timelineOf(card);
  const pics = album(card);

  /** Which photograph each scene is filmed on. */
  const shotFor = (s: Scene): Shot =>
    s.kind === "photo" ? pics.moments[s.n!] : s.kind === "event" ? pics.events[s.n!] : s.kind === "message" ? pics.message : s.kind === "date" ? pics.date : s.kind === "close" ? pics.close : pics.hero;
  const wanted = opts.front ? [pics.hero] : timeline.scenes.map(shotFor);
  const allText = Object.values(text).join(" ") + card.events.map((e) => `${e.name} ${e.when} ${e.where}`).join(" ");
  const [images, kit] = await Promise.all([
    Promise.all([...new Map(wanted.map((s) => [s.key, s])).values()].map(async (s) => [s, await loadImage(small ? s.small : s.src)] as const)),
    loadKit(card.opener, small),
    loadFaces(set, allText + "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"),
  ]);
  const grade = { sky: p.sky, strength: luminance(mix(p.sky[0], p.sky[1], 0.5)) < 0.08 ? 0.26 : 0.36 };
  const plates = new Map<string, Plate>();
  images.forEach(([s, im], i) => {
    if (im) plates.set(s.key, buildPlate(s, im, stage, s.own ? null : grade, small, i % 2 ? -1 : 1));
  });
  const blank = (): Plate => {
    const [c, x] = canvas(W * scale, H * scale);
    x.fillStyle = vgrad(x, 0, c.height, p.sky.map((s, i) => [i / 2, mix(s, p.deep, 0.5)] as [number, string]));
    x.fillRect(0, 0, c.width, c.height);
    return { shot: pics.hero, img: c, glare: 0.3, at: () => [W / 2, H / 2], draw: (ctx) => ctx.drawImage(c, 0, 0, W, H) };
  };
  const hero = plates.get(pics.hero.key) ?? blank();
  const plateFor = (s: Scene) => plates.get(shotFor(s).key) ?? hero;

  const display = cssFont(FACES[set].display, "{}");
  const air = buildAir(card, stage);
  const [, m] = canvas(8, 8);

  /* lettering is always light on a shaded photograph, in the card's own metal and ink */
  const veil = mix(p.deep, "#07030a", 0.62);
  const ink = luminance(p.ink) > 0.55 ? p.ink : mix(p.paper, "#ffffff", 0.4);
  const metal = contrast(p.foil, veil) > 7.5 ? p.foil : readable(mix(p.foil, "#ffe7b5", 0.4), veil, 7.5);
  const headline: Fill = { color: metal, foil: metal };
  const wide = W > H * 1.2;
  const room = wide ? Math.min(W * 0.62, 1250) : Math.min(W * 0.8, 860);

  const titleItems = (px: number, max: number, fill: Fill, delay: number): Item[] => {
    const effect = set === "romance" ? "wipe" : "letters";
    const pair = text.title.match(/^(.+?)\s+(&|and|weds|\+|और|و)\s+(.+)$/i);
    if (!pair) return [layout(m, set, { text: text.title, role: "display", size: px, fill, max, maxLines: 3, effect, delay, lead: 1.1 })];
    const name = (t: string, s: number, d: number) => layout(m, set, { text: t, role: "display", size: s, fill, max: max * 1.02, maxLines: 1, effect, delay: d });
    const a = name(pair[1], px, delay);
    const s = Math.min(a.size, name(pair[3], px, delay).size) / (a.face.size || 1);
    return [
      name(pair[1], s, delay),
      { ...layout(m, set, { text: /^(and|\+)$/i.test(pair[2]) ? "&" : pair[2], role: "script", size: s * 0.55, fill: { color: metal }, max, maxLines: 1, effect: "fade", delay: delay + 0.5 }), gap: -s * 0.1 },
      { ...name(pair[3], s, delay + 0.75), gap: -s * 0.02 },
    ];
  };

  const stacks = new Map<SceneKind, Stack>();
  stacks.set("title", stack([
    text.kicker && layout(m, set, { text: text.kicker, role: "body", size: 43, fill: { color: ink }, max: room - 40, maxLines: 2, caps: set !== "playful", track: 0.13, effect: "words", delay: 0.2, lead: 1.42 }),
    ...titleItems(208, room, headline, 0.55).map((i, k) => (k ? i : { ...i, gap: 40 })),
    rule(metal, 1.6, 34),
    text.subtitle && layout(m, set, { text: text.subtitle, role: "body", size: 51, fill: { color: ink }, max: room - 40, maxLines: 3, effect: "words", delay: 1.7, gap: 28, lead: 1.32 }),
  ]));
  stacks.set("message", stack([
    rule(metal, 0.1, 0, 130),
    layout(m, set, { text: text.message, role: "body", size: text.message.length > 130 ? 60 : 70, fill: { color: ink }, max: room, maxLines: 9, effect: "words", delay: 0.35, gap: 40, lead: 1.42 }),
    rule(metal, 1.4, 40, 130),
  ]));
  const date = parseDate(text.date);
  stacks.set("date", stack([
    date ? dateRow(m, card, date, ink, headline, 0.25)
      : text.date && layout(m, set, { text: text.date, role: "display", size: 104, fill: headline, max: room, maxLines: 2, effect: "letters", delay: 0.3 }),
    text.time && layout(m, set, { text: text.time, role: "body", size: 52, fill: { color: ink }, max: room, maxLines: 1, delay: 0.9, gap: 22 }),
    text.venue && rule(metal, 1.1, 30),
    text.venue && layout(m, set, { text: text.venue, role: "display", size: 80, fill: headline, max: room, maxLines: 2, effect: "letters", delay: 1.2, gap: 28 }),
    text.address && layout(m, set, { text: text.address, role: "body", size: 45, fill: { color: ink }, max: room - 40, maxLines: 3, delay: 1.6, gap: 12, alpha: 0.9, lead: 1.3 }),
  ]));
  const signScript = set === "romance" || set === "regal";
  const stamp = opts.front ? null : waxSeal(kit.seal, contrast(p.bloom[0], "#ffffff") > 3 ? mix(p.bloom[0], "#3a0410", 0.35) : mix(p.foil, "#8a5a17", 0.3), text.monogram, display, Math.round(300 * scale));
  stacks.set("close", stack([
    stamp && { kind: "draw", h: 300, gap: 0, delay: 0.1, draw: (ctx, age) => {
      // pressed down onto the picture
      const e = easeOut(age / 0.55);
      const z = 1.7 - 0.7 * e;
      ctx.save();
      ctx.globalAlpha *= clamp(age * 3.2);
      ctx.translate(0, 150);
      ctx.scale(z, z);
      ctx.drawImage(stamp, -150, -150, 300, 300);
      ctx.restore();
    } },
    text.signoff && layout(m, set, { text: text.signoff, role: signScript ? "script" : "display", size: 98, fill: headline, max: room, maxLines: 3, effect: signScript ? "wipe" : "letters", delay: 0.6, gap: 44, lead: 1.22 }),
    rule(metal, 1.2, 28, 120),
    layout(m, set, { text: text.title, role: "body", size: 52, fill: { color: ink }, max: room, maxLines: 2, effect: "words", delay: 1.4, gap: 22 }),
  ]));

  /* functions: name, time and place low on the picture, like a film title */
  const margin = wide ? W * 0.07 : 84;
  const captions = card.events.map((e) => {
    const max = Math.min(W - margin * 2, 1100);
    return [
      layout(m, set, { text: e.name, role: "display", size: 148, fill: headline, max, maxLines: 1, effect: set === "romance" ? "wipe" : "letters", delay: 0.35 }),
      ...[e.when, e.where].filter(Boolean).map((t, i) => layout(m, set, { text: t, role: "body", size: 54, fill: { color: ink }, max, maxLines: 1, delay: 0.75 + i * 0.18, gap: i ? 0 : 14 })),
    ];
  });

  /* a quiet patch behind lettering, drawn once */
  const [shade, sctx] = canvas(256, 256);
  glow(sctx, 128, 128, 128, veil, 0.95);
  sctx.globalCompositeOperation = "destination-over";
  glow(sctx, 128, 128, 112, veil, 0.75);
  const [vignette, vctx] = canvas(256, 256);
  {
    const g = vctx.createRadialGradient(128, 118, 60, 128, 128, 184);
    g.addColorStop(0, alpha(veil, 0));
    g.addColorStop(1, alpha(veil, 0.74));
    vctx.fillStyle = g;
    vctx.fillRect(0, 0, 256, 256);
  }

  /* names on the closed card */
  const paperAccent = readable(mix(p.deep, p.bloom[0], 0.2), p.paper, 5.5);
  const nameplate = (max: number, onPaper: boolean) => stack([
    text.kicker && layout(m, set, { text: text.kicker, role: "body", size: 36, fill: { color: onPaper ? p.paperInk : ink }, max, maxLines: 2, caps: set !== "playful", track: 0.12, lead: 1.35 }),
    { ...layout(m, set, { text: text.title.replace(/\s+(and|weds|\+)\s+/i, " & "), role: "display", size: 92, fill: onPaper ? { color: paperAccent } : headline, max, maxLines: 2, lead: 1.12 }), gap: 14 },
  ]);
  const opener = buildOpener(card, stage, kit, hero, display, (ctx, max) => {
    const st = nameplate(max, true);
    drawStack(ctx, st, -st.h / 2, 60);
  });
  const on = opener.plate;
  const onPaper = on.on === "paper";
  const plate = nameplate(on.max, onPaper);
  let label: HTMLCanvasElement | null = null;
  const lw = Math.max(...plate.items.map((i) => (i.kind === "text" ? Math.max(...i.lines.map((l) => l.width)) : 0))) + 130;
  const lhh = plate.h + 92;
  if (onPaper) {
    const pad = 40;
    const [c, x] = canvas((lw + pad * 2) * scale, (lhh + pad * 2) * scale);
    x.scale(scale, scale);
    x.translate(pad, pad);
    x.save();
    x.shadowColor = "rgba(0,0,0,.6)";
    x.shadowBlur = 26 * scale;
    x.shadowOffsetY = 12 * scale;
    x.fillStyle = p.paper;
    x.fillRect(0, 0, lw, lhh);
    x.restore();
    if (kit.tex.paper) {
      x.save();
      x.globalCompositeOperation = "source-atop";
      x.beginPath();
      x.rect(0, 0, lw, lhh);
      x.clip();
      x.globalCompositeOperation = "overlay";
      x.drawImage(kit.tex.paper, 0, 0, 900, 900);
      x.restore();
    }
    x.strokeStyle = foil(x, mix(p.foil, "#8a5a17", 0.3), 0, 0, lw, lhh);
    for (const [i, l] of [[14, 3.5], [23, 1.4]]) {
      x.lineWidth = l;
      x.strokeRect(i, i, lw - i * 2, lhh - i * 2);
    }
    label = c;
  }

  /* own photographs are set in a frame over a soft copy of themselves, so no one is cropped out */
  const beds = new Map<string, HTMLCanvasElement>();
  const bedOf = (pl: Plate) => {
    let b = beds.get(pl.shot.key);
    if (!b) beds.set(pl.shot.key, (b = soften(pl.img, (W * scale) / 2, (H * scale) / 2, 16)));
    return b;
  };
  const originals = new Map(images.filter(([s, im]) => s.own && im).map(([s, im]) => [s.key, im!]));

  function ownPhoto(ctx: Ctx, pl: Plate, age: number, n: number) {
    const im = originals.get(pl.shot.key);
    if (!im) return;
    ctx.drawImage(bedOf(pl), 0, 0, W, H);
    ctx.fillStyle = alpha(veil, 0.42);
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(vignette, 0, 0, W, H);
    const e = easeOut(age / 1.1);
    const arch = card.frame === "cusp" || card.frame === "gothic" || card.frame === "arch";
    const ratio = arch ? 0.72 : clamp(im.naturalWidth / im.naturalHeight, 0.66, wide ? 1.6 : 1.1);
    const h = Math.min(H * 0.78, (W * 0.82) / ratio);
    const w = h * ratio;
    ctx.save();
    ctx.translate(W / 2, H / 2 + (1 - e) * 90);
    ctx.rotate((n % 2 ? 1 : -1) * 0.012 * (1 - e));
    ctx.translate(0, -h / 2);
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.6)";
    ctx.shadowBlur = 50 * scale;
    ctx.shadowOffsetY = 20 * scale;
    ctx.fillStyle = p.paper;
    ctx.fill(frameShape(card.frame, w, h, 20));
    ctx.restore();
    ctx.save();
    ctx.clip(frameShape(card.frame, w, h, 0));
    const s = Math.max(w / im.naturalWidth, h / im.naturalHeight) * (1.03 + age * 0.014);
    ctx.drawImage(im, -(im.naturalWidth * s) / 2, (h - im.naturalHeight * s) * 0.32, im.naturalWidth * s, im.naturalHeight * s);
    ctx.restore();
    ctx.strokeStyle = foil(ctx, p.foil, -w / 2, 0, w / 2, h, span(age, 0.8, 2.3));
    ctx.lineWidth = 5;
    ctx.stroke(frameShape(card.frame, w, h, 3));
    ctx.restore();
  }

  const n = timeline.scenes.length;
  /** The photograph under a scene, moving slowly the whole time it is on screen. */
  function picture(ctx: Ctx, s: Scene, t: number, idle: number) {
    const pl = plateFor(s);
    if (s.kind === "photo" && pl.shot.own) return ownPhoto(ctx, pl, t - s.start, s.n!);
    if (s.kind === "open" || s.kind === "title") pl.draw(ctx, 0.5 - 0.5 * Math.cos(idle * 0.16), idle);
    else pl.draw(ctx, clamp((t - s.start) / (s.dur + CROSS)), idle);
    if (s.kind === "event") {
      ctx.fillStyle = vgrad(ctx, H * 0.38, H, [[0, alpha(veil, 0)], [0.55, alpha(veil, 0.72)], [1, alpha(veil, 0.95)]]);
      ctx.fillRect(0, H * 0.38, W, H * 0.62 + 2);
      ctx.fillStyle = vgrad(ctx, 0, H * 0.24, [[0, alpha(veil, 0.45)], [1, alpha(veil, 0)]]);
      ctx.fillRect(0, 0, W, H * 0.24);
      return;
    }
    if (s.kind === "message" || s.kind === "date" || s.kind === "close") {
      ctx.fillStyle = alpha(veil, 0.4);
      ctx.fillRect(0, 0, W, H);
    }
    ctx.drawImage(vignette, 0, 0, W, H);
  }

  function lettering(ctx: Ctx, s: Scene, t: number) {
    const age = t - s.start;
    const last = s === timeline.scenes[n - 1];
    const out = last ? 0 : ease(span(t, s.start + s.dur - 0.45, s.start + s.dur));
    if (out >= 1) return;
    ctx.save();
    ctx.globalAlpha *= 1 - out;
    if (s.kind === "event") {
      const items = captions[s.n!];
      const total = items.reduce((h, i, k) => h + i.h + (k ? i.gap : 0), 0);
      let y = H - total - (wide ? H * 0.1 : H * 0.085);
      const e = easeOut((age - 0.2) / 0.9);
      ctx.fillStyle = metal;
      ctx.fillRect(margin, y - 26, 130 * e, 3);
      items.forEach((it, k) => {
        if (k) y += it.gap;
        ctx.save();
        ctx.translate(margin + it.lines[0].width / 2, y);
        drawText(ctx, it, age);
        ctx.restore();
        y += it.h;
      });
    } else {
      const st = stacks.get(s.kind);
      if (st) {
        // a guest's first screen leaves room below for the way on
        const low = opts.front && wide && s.kind === "title";
        const k = Math.min(1, (H * (low ? 0.7 : 0.84)) / st.h);
        const h = Math.min(st.h * k + 480, H * 1.25);
        const w = Math.min(W * 1.3, room + 620);
        const cy = low ? H * 0.45 : s.kind === "title" ? H * 0.485 : H * 0.5;
        ctx.save();
        const glare = plateFor(s).glare;
        ctx.globalAlpha *= clamp(age * 1.6);
        if (s.kind === "title") {
          ctx.fillStyle = alpha(veil, clamp(glare - 0.3) * 0.62);
          ctx.fillRect(0, 0, W, H);
        }
        ctx.globalAlpha *= clamp(0.66 + glare * 0.6);
        ctx.drawImage(shade, W / 2 - w / 2, cy - h / 2, w, h);
        ctx.restore();
        ctx.translate(W / 2, cy - out * 40);
        ctx.scale(k, k);
        drawStack(ctx, st, -st.h / 2, age);
      }
    }
    ctx.restore();
  }

  return {
    W: pw,
    H: ph,
    timeline,
    draw(ctx, time, idle = time) {
      const t = clamp(time, 0, timeline.duration);
      const { scenes, hold } = timeline;
      ctx.save();
      ctx.setTransform(ctx.canvas.width / W, 0, 0, ctx.canvas.height / H, 0, 0);
      ctx.globalAlpha = 1;
      ctx.imageSmoothingQuality = small ? "medium" : "high";
      const at = Math.max(0, scenes.findLastIndex((s) => t >= s.start));
      const now = scenes[at];
      const open = span(t, hold, scenes[0].dur + 0.35);

      const cross = at > 1 ? ease((t - now.start) / CROSS) : 1;
      if (open > 0) {
        if (cross < 1) picture(ctx, scenes[at - 1], t, idle);
        ctx.save();
        ctx.globalAlpha = cross;
        picture(ctx, now, t, idle);
        ctx.restore();
        // the cut is carried by light, as through a lens
        if (cross < 1) light(ctx, W * (at % 2 ? 0.1 : 0.9), H * 0.2, Math.hypot(W, H) * 0.6, mix(p.foil, "#ffdcae", 0.5), 0.34 * Math.sin(Math.PI * cross));
        light(ctx, W * (0.18 + 0.1 * Math.sin(idle * 0.21)), H * 0.04, Math.max(W, H) * 0.42, mix(p.foil, "#fff0d0", 0.5), 0.13 + 0.05 * Math.sin(idle * 0.6));
        if (now.kind === "title") lettering(ctx, now, t);
        ctx.save();
        ctx.globalAlpha = clamp(open * 3);
        air.dust(ctx, idle);
        air.draw(ctx, idle + 3);
        ctx.restore();
        if (now.kind !== "title" && now.kind !== "open") lettering(ctx, now, t);
      }
      if (open < 1) {
        if (open > 0) light(ctx, W / 2, H * 0.46, Math.hypot(W, H) * 0.62, mix(p.foil, "#fff3d8", 0.62), opener.flood(open));
        ctx.save();
        opener.draw(ctx, open, idle);
        ctx.restore();
        air.dust(ctx, idle, 1 - open);
        const a = 1 - span(open, 0, 0.12);
        if (a > 0) {
          const k = on.scale ?? 1;
          ctx.save();
          ctx.globalAlpha = a;
          ctx.translate(W / 2, H * on.y);
          ctx.scale(k, k);
          if (label) ctx.drawImage(label, -lw / 2 - 40, -lhh / 2 - 40, lw + 80, lhh + 80);
          drawStack(ctx, plate, -plate.h / 2, 60);
          ctx.restore();
        }
      }
      if (!small) grain(ctx, W, H, 0.055);
      ctx.restore();
    },
  };
}
