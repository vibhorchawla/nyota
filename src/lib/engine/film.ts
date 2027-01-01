/**
 * Directs a card: cuts it into scenes on the beat, lays the lettering over the
 * photographs and draws any instant of the film. `draw(ctx, t)` is a pure function
 * of time, so the live preview, the guest's screen and the MP4 match frame for frame.
 */
import { barSeconds } from "../audio/music";
import { alpha, contrast, FORMATS, luminance, mix, parseDate, readable, type Card } from "../card";
import { album, type Shot } from "../photos";
import { buildAir } from "./air";
import { buildGround, buildTitle, cover, facesFor, loadDesign, LOOKS, wantsPortrait } from "./designs";
import { buildFlight } from "./flight";
import { buildMoment } from "./moments";
import { buildOpener, loadKit, waxSeal } from "./openers";
import { archPath, canvas, clamp, dot, ease, easeOut, foil, glow, grain, light, span, TAU, vgrad, type Ctx } from "./paint";
import { buildPlate, loadImage, soften, type Plate, type Stage } from "./photo";
import { cssFont, drawStack, FACES, layout, loadFaces, stack, type DrawItem, type Fill, type Item, type Stack } from "./type";

export type SceneKind = "open" | "title" | "photo" | "message" | "event" | "moment" | "place" | "date" | "close";
/** `n` counts photos and functions. */
export type Scene = { kind: SceneKind; start: number; dur: number; n?: number };
export type Timeline = { scenes: Scene[]; duration: number; opensAt: number; hold: number; rest: number; poster: number };

export function timelineOf(card: Card): Timeline {
  const bar = barSeconds(card.music);
  const snap = (want: number) => Math.max(1, Math.round(want / bar)) * bar;
  const { text } = card;
  const moments = album(card).moments.length;
  const plan: [SceneKind, number, number?][] = [["open", snap(4.2)], ["title", snap(5)]];
  if (card.moment !== "none") plan.push(["moment", snap(6.4)]);
  // the 3D moment already shows library pictures; the maker's own still get a scene each
  for (let i = 0; i < (card.moment === "none" || card.photos.length ? moments : 0); i++) plan.push(["photo", snap(moments > 3 ? 2.5 : 3.2), i]);
  if (text.message) plan.push(["message", snap(3 + text.message.length * 0.024)]);
  card.events.forEach((_, i) => plan.push(["event", snap(2.8), i]));
  if (card.place.length) plan.push(["place", snap(2.4 + card.place.length * 2.5)]);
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

/** A short rule for lettering set to the left. */
const bar = (color: string, delay: number, gap: number): DrawItem => ({
  kind: "draw", h: 5, gap, delay,
  draw(ctx, age) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 150 * easeOut(age / 0.8), 5);
  },
});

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
  const wanted = opts.front ? [pics.hero, ...(wantsPortrait(card) && pics.moments[0] ? [pics.moments[0]] : [])] : timeline.scenes.filter((s) => s.kind !== "place" && s.kind !== "moment").map(shotFor);
  const allText = Object.values(text).join(" ") + card.events.map((e) => `${e.name} ${e.when} ${e.where}`).join(" ");
  const [images, kit, tex, , flight, moment] = await Promise.all([
    Promise.all([...new Map(wanted.map((s) => [s.key, s])).values()].map(async (s) => [s, await loadImage(small ? s.small : s.src)] as const)),
    loadKit(card, small),
    loadDesign(card),
    loadFaces(set, allText + "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz", facesFor(card)),
    opts.front || !card.place.length ? null : buildFlight(card, small ? 760 : 1920),
    opts.front ? null : buildMoment(card, small ? 760 : 1920),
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

  /* what later scenes are set on, and the ink that reads there */
  const look = LOOKS[card.design];
  const ground = opts.front ? null : buildGround(card, stage, tex);
  const ink2 = ground?.ink ?? ink;
  const head2: Fill = ground ? { color: ground.accent, ...(ground.dark && { foil: ground.accent }) } : headline;
  const metal2 = ground?.accent ?? metal;
  const pictures = new Map(images.filter(([, im]) => im).map(([s, im]) => [s.key, im!]));
  const portrait = pics.moments[0] && pictures.get(pics.moments[0].key);
  const titled = buildTitle({ card, st: stage, tex, hero, heroIm: pictures.get(pics.hero.key) ?? null, portrait: portrait ? { im: portrait, shot: pics.moments[0] } : null, m, metal, ink, veil });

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
  /** Half the frame for a photograph and half for words; every other scene swaps them. */
  const half = (flip: boolean) => {
    const ph = H * 0.53;
    return { py: flip ? H - ph : 0, ph, ty: flip ? H * 0.07 : ph + H * 0.035, th: H - ph - H * 0.105 };
  };
  const inset = ground && look.inset !== "low" ? look.inset : null;
  const toLeft = inset === "band";
  const face = { display: look.display, body: look.body };
  const long = text.message.length > 130;
  stacks.set("message", inset
    ? stack([layout(m, set, { text: text.message, role: "body", face: face.body, size: face.body?.family === "Caveat" ? 78 : long ? 56 : 66, fill: { color: ink2 }, max: Math.min(W - 180, 900), maxLines: 8, effect: "words", delay: 0.4, lead: 1.36, left: toLeft })])
    : stack([
      rule(metal2, 0.1, 0, 130),
      layout(m, set, { text: text.message, role: "body", face: face.body, size: face.body?.family === "Caveat" ? 88 : long ? 60 : 70, fill: { color: ink2 }, max: room, maxLines: 9, effect: "words", delay: 0.35, gap: 40, lead: 1.42 }),
      rule(metal2, 1.4, 40, 130),
    ]));
  const date = parseDate(text.date);
  const say = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", o).format(date!);
  const left = look.date === "left";
  const line = (t: string, size: number, o: { head?: boolean; delay: number; gap?: number; lines?: number; caps?: boolean; lead?: number }) =>
    layout(m, set, { text: t, role: o.head ? "display" : "body", face: o.head ? face.display : face.body, size, fill: o.head ? head2 : { color: ink2 }, max: left ? W - 200 : room, maxLines: o.lines ?? 1, caps: o.caps, track: o.caps ? 0.12 : undefined, effect: o.head ? "letters" : "fade", delay: o.delay, gap: o.gap, lead: o.lead, left });
  const when: (Item | null | false | "")[] = !date
    ? [text.date && line(text.date, 104, { head: true, delay: 0.3, lines: 2 })]
    : look.date === "ring" ? [dateRow(m, card, date, ink2, head2, 0.25)]
      : left ? [line(String(date.getDate()), 420, { head: true, delay: 0.2, lead: 0.92 }), line(say({ month: "long" }), 170, { head: true, delay: 0.4, lead: 1.1 }), line(say({ weekday: "long" }) + ", " + date.getFullYear(), 62, { delay: 0.8, gap: 12 })]
        : [line(say({ weekday: "long" }), 50, { delay: 0.1, caps: true }), line(String(date.getDate()), 520, { head: true, delay: 0.25, lead: 0.98 }), line(say({ month: "long", year: "numeric" }), 100, { head: true, delay: 0.6, gap: 6 })];
  const mark = (delay: number, gap: number) => (left ? bar(metal2, delay, gap + 14) : rule(metal2, delay, gap));
  stacks.set("date", stack([
    ...when,
    text.time && line(text.time, 54, { delay: 0.9, gap: 22 }),
    text.venue && mark(1.1, 30),
    text.venue && line(text.venue, 82, { head: true, delay: 1.2, gap: 28, lines: 2 }),
    text.address && line(text.address, 47, { delay: 1.6, gap: 12, lines: 3, lead: 1.3 }),
  ]));
  stacks.set("place", stack([
    layout(m, set, { text: text.title, role: "body", size: 50, fill: { color: ink }, max: room, maxLines: 2, effect: "fade", delay: 0 }),
    rule(metal, 0.1, 22, 130),
    text.venue && layout(m, set, { text: text.venue, role: "display", size: 138, fill: headline, max: room, maxLines: 3, effect: set === "romance" ? "wipe" : "letters", delay: 0.15, gap: 18, lead: 1.1 }),
    text.address && layout(m, set, { text: text.address, role: "body", size: 50, fill: { color: ink }, max: room, maxLines: 3, effect: "fade", delay: 0.6, gap: 20, lead: 1.3 }),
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
    const max = inset ? Math.min(W - 180, 900) : Math.min(W - margin * 2, 1100);
    const [h, c] = inset ? [head2, ink2] : [headline, ink];
    return stack([
      layout(m, set, { text: e.name, role: "display", face: face.display, size: inset ? 138 : 148, fill: h, max, maxLines: 1, effect: set === "romance" && !face.display ? "wipe" : "letters", delay: 0.35, left: !inset || toLeft }),
      ...[e.when, e.where].filter(Boolean).map((t, i) => layout(m, set, { text: t, role: "body", face: face.body, size: 56, fill: { color: c }, max, maxLines: 1, delay: 0.75 + i * 0.18, gap: i ? 0 : 14, left: !inset || toLeft })),
    ]);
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
    if (ground) ctx.drawImage(ground.img, 0, 0, W, H);
    else {
      ctx.drawImage(bedOf(pl), 0, 0, W, H);
      ctx.fillStyle = alpha(veil, 0.42);
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(vignette, 0, 0, W, H);
    }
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

  /** A photograph set into the ground: printed, framed in an arch, or run to the edges. */
  function setIn(ctx: Ctx, im: HTMLImageElement, shot: Shot, flip: boolean, age: number) {
    const { py, ph } = half(flip);
    const zoom = 1.02 + age * 0.012;
    const e = easeOut(age / 1);
    ctx.save();
    if (inset === "band") {
      ctx.beginPath();
      ctx.rect(0, flip ? py + (1 - e) * ph : py, W, ph * e);
      ctx.clip();
      cover(ctx, im, shot, 0, py, W, ph, zoom);
      ctx.restore();
      ctx.fillStyle = foil(ctx, p.foil, 0, py, W, py + ph);
      ctx.fillRect(0, flip ? py + (1 - e) * ph - 7 : py + ph * e, W, 7);
      return;
    }
    const h = ph * 0.84;
    const w = Math.min(W * 0.8, h * (inset === "window" ? 0.84 : 1.02));
    ctx.translate(W / 2, py + ph * (flip ? 0.46 : 0.54) + (1 - e) * 80 * (flip ? 1 : -1));
    if (inset === "print") ctx.rotate((flip ? 0.035 : -0.04) - (1 - e) * 0.12);
    ctx.translate(0, -h / 2);
    const arch = (o: number) => archPath(card.frame === "cusp" ? "cusp" : card.frame === "gothic" ? "gothic" : "round", 0, -o, w + o * 2, h + o);
    const edge = inset === "window" ? arch(20) : new Path2D();
    if (inset === "print") edge.rect(-w / 2 - 22, -22, w + 44, h + 70);
    ctx.save();
    ctx.shadowColor = `rgba(0,0,0,${ground!.dark ? 0.7 : 0.4})`;
    ctx.shadowBlur = 40 * scale;
    ctx.shadowOffsetY = 16 * scale;
    ctx.fillStyle = inset === "print" ? "#faf7f0" : foil(ctx, p.foil, -w / 2, 0, w / 2, h);
    ctx.fill(edge);
    ctx.restore();
    if (inset === "window") ctx.clip(arch(0));
    else {
      ctx.beginPath();
      ctx.rect(-w / 2, 0, w, h);
      ctx.clip();
    }
    cover(ctx, im, shot, -w / 2, 0, w, h, zoom);
    ctx.restore();
  }
  const flips = (s: Scene) => s.kind === "message" || (s.n ?? 0) % 2 === 1;

  const n = timeline.scenes.length;
  /** The photograph under a scene, moving slowly the whole time it is on screen. */
  function picture(ctx: Ctx, s: Scene, t: number, idle: number) {
    if (s.kind === "moment") {
      const k = span(t, s.start, s.start + s.dur - 0.9);
      if (moment) moment.draw(ctx, W, H, k, idle);
      else hero.draw(ctx, k, idle);
      return;
    }
    if (s.kind === "place") {
      const k = span(t, s.start, s.start + s.dur);
      if (flight) flight.draw(ctx, W, H, k, idle);
      else hero.draw(ctx, k, idle);
      ctx.save();
      ctx.globalAlpha *= 0.85 * (flight ? span(k, flight.words - 0.08, flight.words + 0.12) : 1);
      ctx.drawImage(vignette, 0, 0, W, H);
      ctx.restore();
      return;
    }
    if (s.kind === "title" && titled) return titled.draw(ctx, t - s.start, idle);
    const pl = plateFor(s);
    if (ground && (s.kind === "message" || s.kind === "date" || (s.kind === "event" && inset))) {
      ctx.drawImage(ground.img, 0, 0, W, H);
      const im = s.kind !== "date" && inset && pictures.get(shotFor(s).key);
      if (im) setIn(ctx, im, shotFor(s), flips(s), t - s.start);
      return;
    }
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
    if (s.kind === "moment" || (s.kind === "title" && titled)) return;
    const age = t - s.start;
    const last = s === timeline.scenes[n - 1];
    const out = last ? 0 : ease(span(t, s.start + s.dur - 0.45, s.start + s.dur));
    if (out >= 1) return;
    if (s.kind === "place") {
      // the words stand in the room, and the camera comes up to them
      const at = s.start + s.dur * (flight?.words ?? 0.3);
      const st = stacks.get("place")!;
      const near = ease(span(t, at, s.start + s.dur));
      if (t < at) return;
      const k = Math.min(1, (H * 0.8) / st.h) * (0.62 + 0.38 * near);
      ctx.save();
      ctx.globalAlpha *= (1 - out) * clamp((t - at) * 2);
      const w = Math.min(W * 1.35, room + 700) * (0.8 + 0.2 * near);
      const h = st.h * k + 560;
      ctx.drawImage(shade, W / 2 - w / 2, H * 0.5 - h / 2, w, h);
      ctx.translate(W / 2, H * 0.5);
      ctx.scale(k, k);
      drawStack(ctx, st, -st.h / 2, t - at);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.globalAlpha *= 1 - out;
    if (inset && (s.kind === "event" || s.kind === "message")) {
      const st = s.kind === "event" ? captions[s.n!] : stacks.get("message")!;
      const { ty, th } = half(flips(s));
      const k = Math.min(1, th / st.h);
      ctx.translate(toLeft ? 90 : W / 2, ty + th / 2);
      ctx.scale(k, k);
      drawStack(ctx, st, -st.h / 2, age);
    } else if (s.kind === "event") {
      const st = captions[s.n!];
      const y = H - st.h - (wide ? H * 0.1 : H * 0.085);
      ctx.fillStyle = metal;
      ctx.fillRect(margin, y - 26, 130 * easeOut((age - 0.2) / 0.9), 3);
      ctx.translate(margin, 0);
      drawStack(ctx, st, y, age);
    } else if (s.kind === "date" && left) {
      const st = stacks.get("date")!;
      const k = Math.min(1.14, (H * 0.84) / st.h);
      ctx.translate(100, H * 0.5 - out * 40);
      ctx.scale(k, k);
      drawStack(ctx, st, -st.h / 2, age);
    } else if (s.kind === "date" && ground) {
      const st = stacks.get("date")!;
      const k = Math.min(1.18, (H * 0.84) / st.h);
      ctx.translate(W / 2, H * 0.5 - out * 40);
      ctx.scale(k, k);
      drawStack(ctx, st, -st.h / 2, age);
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
