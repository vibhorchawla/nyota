"use client";
/* Nine ways to find the date. Every one ends with the date in plain sight, and can be skipped to it. */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { luminance, mix, parseDate, type Card, type DateBy } from "@/lib/card";
import { petal } from "@/lib/engine/air";
import { tinted } from "@/lib/engine/openers";
import { clamp, ease, easeOut, rngFrom, sprite, TAU } from "@/lib/engine/paint";
import { loadImage } from "@/lib/engine/photo";
import { FACES } from "@/lib/engine/type";
import { flamesFor, Lamp } from "./NoteReveal";
import { useRub } from "./useRub";

type Day = { date: Date; day: string; month: string; short: string; year: string; week: string };
type Props = { card: Card; day: Day; onDone: () => void; gone: boolean };

export function dayOf(d: Date): Day {
  const get = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", o).format(d);
  return { date: d, day: String(d.getDate()), month: get({ month: "long" }), short: get({ month: "short" }).slice(0, 3), year: String(d.getFullYear()), week: get({ weekday: "long" }) };
}
const Plain = ({ day }: { day: Day }) => <div className="day"><small>{day.week}</small><p><span>{day.month}</span><b>{day.day}</b><span>{day.year}</span></p></div>;

/** Gold leaf over the date. */
export function Scratch({ card, onDone, day }: Omit<Props, "gone" | "day"> & { day: Day | null }) {
  const { canvas, gone, finish, on } = useRub(async (x, w, h, k) => {
    const gold = mix(card.palette.foil, "#9a6a1c", 0.3);
    const g = x.createLinearGradient(0, 0, w, h);
    for (const [o, col] of [[0, mix(gold, "#3a1d08", 0.25)], [0.22, mix(gold, "#fff3cf", 0.55)], [0.42, gold], [0.6, mix(gold, "#fff3cf", 0.7)], [0.8, mix(gold, "#3a1d08", 0.2)], [1, mix(gold, "#fff3cf", 0.35)]] as const) g.addColorStop(o, col);
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    const im = await loadImage("/textures/paper.webp");
    if (!im) return;
    // crumpled leaf catches the light unevenly
    x.globalCompositeOperation = "hard-light";
    x.globalAlpha = 0.85;
    x.drawImage(im, 0, 0, 420 * k, 420 * k);
    x.drawImage(im, 420 * k, 0, 420 * k, 420 * k);
    x.globalAlpha = 1;
  }, onDone);
  return (
    <>
      <div className="leaf-box" data-gone={gone || undefined}>
        {day ? <Plain day={day} /> : <div className="day"><strong>{card.text.date}</strong></div>}
        <canvas ref={canvas} aria-hidden="true" {...on} />
      </div>
      {!gone && <button className="skip" onClick={finish}>Reveal the date</button>}
    </>
  );
}

/** Three things to uncover, in any order; the last one finishes it. */
function useThree(onDone: () => void, wait = 700) {
  const [open, setOpen] = useState<number[]>([]);
  const show = (i: number) => {
    if (open.includes(i)) return;
    navigator.vibrate?.(20);
    const now = [...open, i];
    setOpen(now);
    if (now.length === 3) setTimeout(onDone, wait);
  };
  return { open, show, all: () => { setOpen([0, 1, 2]); setTimeout(onDone, wait); } };
}
const three = (d: Day) => [d.day, d.month, d.year];
const PART = ["day", "month", "year"];

function Balloons({ card, day, onDone, gone }: Props) {
  const { open, show, all } = useThree(onDone);
  const refs = useRef<(HTMLCanvasElement | null)[]>([]);
  const p = card.palette;
  const tones = useMemo(() => [p.bloom[0], p.bloom[1], p.bloom[2]].map((c) => (luminance(c) > 0.8 ? mix(c, p.foil, 0.6) : c)), [p]);
  useEffect(() => {
    let live = true;
    void loadImage("/textures/balloon.webp").then((im) => {
      if (live) refs.current.forEach((c, i) => c && c.getContext("2d")!.drawImage(tinted(im, tones[i], c.width, c.height, true), 0, 0));
    });
    return () => { live = false; };
  }, [tones]);
  return (
    <>
      <div className="pops">
        {three(day).map((t, i) => (
          <button key={i} data-pop={open.includes(i) || undefined} aria-label={open.includes(i) ? t : `Pop the balloon hiding the ${PART[i]}`} onClick={() => show(i)} style={{ "--c": tones[i], "--i": i } as CSSProperties}>
            <b data-long={t.length > 4 || undefined}>{t}</b>
            <canvas ref={(el) => { refs.current[i] = el; }} width={300} height={380} />
            {open.includes(i) && Array.from({ length: 10 }, (_, j) => <i key={j} style={{ "--a": `${j * 36 + i * 11}deg`, "--far": `${90 + ((j * 47) % 70)}px` } as CSSProperties} />)}
          </button>
        ))}
      </div>
      {!gone && <button className="skip" onClick={all}>Pop them all</button>}
    </>
  );
}

function Tear({ day, onDone, gone }: Props) {
  const n = 5;
  const [at, setAt] = useState(0);
  const pages = useMemo(() => Array.from({ length: n }, (_, i) => dayOf(new Date(day.date.getFullYear(), day.date.getMonth(), day.date.getDate() - (n - 1 - i)))), [day]);
  const go = (to: number) => {
    if (at >= n - 1) return;
    navigator.vibrate?.(15);
    setAt(to);
    if (to >= n - 1) setTimeout(onDone, 750);
  };
  return (
    <>
      <button className="pad" onClick={() => go(at + 1)} disabled={gone} aria-label={at < n - 1 ? `Calendar at ${pages[at].day} ${pages[at].month}. Tear off the page` : `${day.week} ${day.day} ${day.month} ${day.year}`}>
        <span className="binding" />
        {pages.map((d, i) => (
          <span key={i} className="tearoff" data-torn={i < at || undefined} data-last={i === n - 1 || undefined} style={{ zIndex: n - i, "--w": `${i % 2 ? 26 : -22}deg` } as CSSProperties}>
            <em>{d.month} {d.year}</em><b>{d.day}</b><small>{d.week}</small>
          </span>
        ))}
      </button>
      {!gone && <button className="skip" onClick={() => go(n - 1)}>Tear straight to the day</button>}
    </>
  );
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function Flaps({ day, onDone, gone }: Props) {
  const rows = useMemo(() => [day.week.toUpperCase().padEnd(9), `${day.day.padStart(2, "0")} ${day.short.toUpperCase()}   `, `${day.year}     `].map((r) => [...r.slice(0, 9)]), [day]);
  const [tick, setTick] = useState(-1);
  const flat = rows.flat();
  const land = (i: number) => 9 + i * 1.5;
  const end = land(flat.length) + 1;
  useEffect(() => {
    if (tick < 0 || tick > end) return;
    const id = setTimeout(() => {
      setTick(tick + 1);
      if (tick + 1 > end) onDone();
    }, 62);
    return () => clearTimeout(id);
  }, [tick, end, onDone]);
  return (
    <>
      <button className="board" disabled={tick >= 0} onClick={() => setTick(0)} aria-label={tick > end ? `${day.week} ${day.day} ${day.month} ${day.year}` : "Start the departure board"}>
        {rows.map((r, y) => <span key={y}>{r.map((ch, x) => {
          const i = y * 9 + x;
          const set = tick >= land(i);
          const c = tick < 0 ? " " : set || ch === " " ? ch : GLYPHS[(tick * 7 + i * 5) % GLYPHS.length];
          return <i key={x} data-turn={(tick >= 0 && !set && ch !== " ") || undefined}><b key={c + (set ? "" : tick)}>{c}</b></i>;
        })}</span>)}
      </button>
      {!gone && (tick < 0 ? <p className="hint">Tap the board to see when</p> : <button className="skip" onClick={() => setTick(Math.ceil(end))}>Show it now</button>)}
    </>
  );
}

function Lamps({ card, day, onDone, gone }: Props) {
  const { open, show, all } = useThree(onDone);
  const f = flamesFor(card);
  return (
    <>
      <div className="lit-date">{three(day).map((t, i) => <div key={i}><Lamp id={f[i]} lit={open.includes(i)} label={open.includes(i) ? t : `Light the lamp for the ${PART[i]}`} onClick={() => show(i)} /><b data-on={open.includes(i) || undefined} data-long={t.length > 4 || undefined}>{t}</b></div>)}</div>
      {!gone && <button className="skip" onClick={all}>Light all three</button>}
    </>
  );
}

function Cards({ card, day, onDone, gone }: Props) {
  const { open, show, all } = useThree(onDone);
  return (
    <>
      <div className="hand" style={{ "--back": mix(card.palette.deep, card.palette.bloom[0], 0.25) } as CSSProperties}>
        {three(day).map((t, i) => (
          <button key={i} data-up={open.includes(i) || undefined} aria-label={open.includes(i) ? t : `Turn the card for the ${PART[i]}`} onClick={() => show(i)} style={{ "--fan": `${(i - 1) * 7}deg` } as CSSProperties}>
            <span className="side back" /><span className="side face" data-suit={i % 2 ? "red" : undefined}><i>{"♠♥♣"[i]}</i><b data-long={t.length > 4 || undefined}>{t}</b><i>{"♠♥♣"[i]}</i></span>
          </button>
        ))}
      </div>
      {!gone && <button className="skip" onClick={all}>Turn all three</button>}
    </>
  );
}

function Ticket({ card, day, onDone, gone }: Props) {
  const [pull, setPull] = useState(0);
  const [torn, setTorn] = useState(false);
  const from = useRef<number | null>(null);
  const tear = () => {
    if (torn) return;
    setTorn(true);
    navigator.vibrate?.(35);
    setTimeout(onDone, 650);
  };
  return (
    <>
      <div className="ticket">
        <div className="stay"><small>{card.text.kicker || card.occasion}</small><strong>{card.text.title}</strong></div>
        <div className="under"><Plain day={day} /></div>
        <button className="stub" data-torn={torn || undefined} aria-label="Tear off the stub to see the date" style={{ "--pull": pull } as CSSProperties}
          onPointerDown={(e) => { from.current = e.clientY; try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} }}
          onPointerMove={(e) => { if (from.current === null || torn) return; const d = clamp((e.clientY - from.current) / 110); setPull(d); if (d >= 1) tear(); }}
          onPointerUp={() => { from.current = null; if (!torn) setPull(0); }} onClick={tear}>
          <span>Admit one</span><em>Pull to tear</em>
        </button>
      </div>
      {!gone && !torn && <button className="skip" onClick={tear}>Tear it for me</button>}
    </>
  );
}

/** Lettering turned into points for the sparks to fly to. */
function pointsOf(card: Card, day: Day, w: number, h: number): [number, number][] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d")!;
  const f = FACES[card.font].display;
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillStyle = "#fff";
  const put = (t: string, size: number, y: number) => {
    x.font = `${f.weight} ${size}px "${f.family}", serif`;
    const k = Math.min(1, (w * 0.86) / x.measureText(t).width);
    x.font = `${f.weight} ${size * k}px "${f.family}", serif`;
    x.fillText(t, w / 2, y);
  };
  put(day.day, h * 0.36, h * 0.3);
  put(day.month, h * 0.17, h * 0.58);
  put(day.year, h * 0.14, h * 0.77);
  const d = x.getImageData(0, 0, w, h).data;
  const step = Math.max(2, Math.round(w / 150));
  const out: [number, number][] = [];
  for (let b = 0; b < h; b += step) for (let a = 0; a < w; a += step) if (d[(b * w + a) * 4 + 3] > 130) out.push([a, b]);
  return out;
}
function Rocket({ card, day, onDone, gone }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"wait" | "up" | "done">("wait");
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const fire = () => {
    if (state !== "wait") return;
    setState("up");
    const c = ref.current!;
    const k = Math.min(devicePixelRatio || 1, 2);
    const w = (c.width = Math.round(c.offsetWidth * k));
    const h = (c.height = Math.round(c.offsetHeight * k));
    const x = c.getContext("2d")!;
    const r = rngFrom(4);
    const p = card.palette;
    const tones = [p.foil, "#fff3d0", mix(p.bloom[0], "#ffffff", 0.25), mix(p.bloom[1], "#ffffff", 0.2)];
    const bits = pointsOf(card, day, w, h).map(([a, b]) => {
      const turn = r() * TAU;
      const v = r() ** 0.5;
      return { a, b, bx: w / 2 + Math.cos(turn) * v * w * 0.48, by: h * 0.4 + Math.sin(turn) * v * h * 0.42, c: tones[Math.floor(r() * 4)], f: r() * 9, late: r() * 0.35 };
    });
    const loose = Array.from({ length: 150 }, () => ({ t: r() * TAU, v: 0.4 + r() * 0.75, c: tones[Math.floor(r() * 4)] }));
    let start = 0;
    let told = false;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = (now: number) => {
      start ||= now;
      const t = calm ? 9 : (now - start) / 1000;
      x.globalCompositeOperation = "source-over";
      x.clearRect(0, 0, w, h);
      x.globalCompositeOperation = "lighter";
      const glow = (a: number, b: number, s: number, col: string, al: number) => {
        x.globalAlpha = clamp(al);
        x.drawImage(sprite(col), a - s, b - s, s * 2, s * 2);
      };
      if (t < 1) {
        const y = h - easeOut(t * 0.9) * h * 0.62;
        for (let i = 0; i < 26; i++) glow(w / 2 + Math.sin(i * 1.7 + t * 30) * i * 0.13 * k, y + i * 7 * k, (5 - i * 0.12) * k, i < 6 ? "#fff3d0" : "#ff9a4a", 1 - i / 26);
      } else {
        const u = t - 1;
        glow(w / 2, h * 0.4, w * 0.7, "#fff3d0", 1 - u * 2.2);
        x.lineWidth = 1.6 * k;
        if (u < 1.5) for (const l of loose) {
          const e = easeOut(u * 0.75);
          const [cx, cy] = [Math.cos(l.t) * l.v * w * 0.62, Math.sin(l.t) * l.v * w * 0.62];
          x.globalAlpha = clamp(1 - u / 1.5);
          x.strokeStyle = l.c;
          x.beginPath();
          x.moveTo(w / 2 + cx * e, h * 0.4 + cy * e + u * u * 40 * k);
          x.lineTo(w / 2 + cx * Math.max(0, e - 0.09), h * 0.4 + cy * Math.max(0, e - 0.09) + u * u * 34 * k);
          x.stroke();
        }
        for (const q of bits) {
          const out = easeOut(u * 0.9);
          const home = ease((u - 0.65 - q.late) / 1.25);
          const [sx, sy] = [w / 2 + (q.bx - w / 2) * out, h * 0.4 + (q.by - h * 0.4) * out + u * 12 * k * (1 - home)];
          const s = (1.7 + 0.5 * Math.sin(t * 5 + q.f)) * k;
          x.globalAlpha = 0.72 + 0.28 * Math.sin(t * 6 + q.f);
          x.fillStyle = q.c;
          x.fillRect(sx + (q.a - sx) * home - s / 2, sy + (q.b - sy) * home - s / 2, s, s);
          if (q.late > 0.32) glow(sx + (q.a - sx) * home, sy + (q.b - sy) * home, 9 * k, q.c, 0.5);
        }
        if (u > 2.4 && !told) {
          told = true;
          setState("done");
          onDone();
        }
      }
      if (!calm && t < 24) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  return (
    <>
      <button className="sky" data-state={state} onClick={fire} disabled={state !== "wait"} aria-label={gone ? `${day.week} ${day.day} ${day.month} ${day.year}` : "Light the firework to see the date"}><canvas ref={ref} />{state === "wait" && <i />}</button>
      {state === "wait" && <p className="hint">Light the fuse</p>}
      {gone && <p className="time">{day.week}</p>}
    </>
  );
}

function Petals({ card, day, onDone, gone }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const sweep = useRef<(x: number, y: number, all?: boolean) => void>(() => {});
  const over = useRef(false);
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; }, [onDone]);
  const p = card.palette;
  const warm = card.world === "mandap" || card.world === "diya" || card.world === "holi";
  useEffect(() => {
    const c = ref.current!;
    const k = Math.min(devicePixelRatio || 1, 2);
    const w = (c.width = Math.round(c.offsetWidth * k));
    const h = (c.height = Math.round(c.offsetHeight * k));
    const x = c.getContext("2d")!;
    const r = rngFrom(card.seed ?? 8);
    const tones = warm ? ["#f58a12", "#ffb01f", "#e96a0c", p.bloom[0]] : [p.bloom[0], mix(p.bloom[0], p.bloom[2], 0.45), p.bloom[1], mix(p.bloom[0], "#3a0014", 0.3)];
    const faces = tones.flatMap((t, i) => [petal(t, i + 3, warm), petal(mix(t, "#ffffff", 0.2), i + 20, warm)]);
    const size = 78 * k;
    const edge = size * 0.46;
    const cols = Math.ceil((w - edge * 2) / (size * 0.33)) + 1;
    const rows = Math.ceil((h - edge * 2) / (size * 0.33)) + 1;
    const bits = Array.from({ length: cols * rows }, (_, i) => ({ x: edge + clamp(((i % cols) + r() * 0.9 - 0.45) / (cols - 1)) * (w - edge * 2), y: edge + clamp((Math.floor(i / cols) + r() * 0.9 - 0.45) / (rows - 1)) * (h - edge * 2), vx: 0, vy: 0, a: r() * TAU, va: 0, s: 0.72 + r() * 0.4, f: faces[Math.floor(r() * faces.length)], off: false }));
    for (let i = bits.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [bits[i], bits[j]] = [bits[j], bits[i]];
    }
    let raf = 0;
    let moving = false;
    const draw = () => {
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, w, h);
      let busy = false;
      for (const b of bits) {
        if (b.off) {
          b.x += b.vx;
          b.y += b.vy;
          b.vy += 0.16 * k;
          b.vx *= 0.985;
          b.a += b.va;
          if (b.y > h + size || b.x < -size || b.x > w + size) continue;
          busy = true;
        }
        const s = (size * b.s) / 160;
        x.setTransform(Math.cos(b.a) * s, Math.sin(b.a) * s, -Math.sin(b.a) * s, Math.cos(b.a) * s, b.x, b.y);
        x.drawImage(b.f, -80, -80);
      }
      moving = busy;
      if (busy) raf = requestAnimationFrame(draw);
    };
    draw();
    sweep.current = (a, b, all) => {
      const reach = 58 * k;
      for (const q of bits) {
        const [dx, dy] = [q.x - a * k, q.y - b * k];
        const d = Math.hypot(dx, dy) || 1;
        if (q.off || (!all && d > reach)) continue;
        q.off = true;
        const f = all ? 3 + r() * 6 : 3 + (1 - d / reach) * 5;
        q.vx = (dx / d) * f * k;
        q.vy = ((dy / d) * f - 2.5) * k;
        q.va = (r() - 0.5) * 0.3;
      }
      if (!moving) raf = requestAnimationFrame(draw);
      if (!over.current && bits.filter((q) => q.off).length > bits.length * 0.55) {
        over.current = true;
        navigator.vibrate?.(25);
        sweep.current(w / 2 / k, h / 2 / k, true);
        done.current();
      }
    };
    return () => cancelAnimationFrame(raf);
  }, [card.seed, p, warm]);
  const at = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "mouse" && e.buttons === 0 && e.type === "pointermove") return;
    const r = e.currentTarget.getBoundingClientRect();
    sweep.current(e.clientX - r.left, e.clientY - r.top);
  };
  return (
    <>
      <div className="leaf-box petals" data-gone={gone || undefined}><Plain day={day} /><canvas ref={ref} aria-hidden="true" onPointerDown={at} onPointerMove={at} /></div>
      {!gone && <button className="skip" onClick={() => sweep.current(150, 120, true)}>Brush them all away</button>}
    </>
  );
}

const ASK: Record<DateBy, string> = {
  scratch: "Rub the gold to find the date", balloons: "Pop them to find the date", tear: "Tear the pages to our day", flaps: "Now arriving", lamps: "Light the lamps to see the day",
  cards: "Turn the cards for the date", ticket: "Tear the stub for the date", rocket: "One spark, one date", petals: "Brush the petals aside",
};
const WAYS: Record<Exclude<DateBy, "scratch">, (p: Props) => React.ReactNode> = { balloons: Balloons, tear: Tear, flaps: Flaps, lamps: Lamps, cards: Cards, ticket: Ticket, rocket: Rocket, petals: Petals };

export default function DateReveal({ card, onDone, done }: { card: Card; onDone: () => void; done: string }) {
  const [gone, setGone] = useState(false);
  const tell = useRef(() => {});
  useEffect(() => {
    tell.current = () => { setGone(true); onDone(); };
  });
  const [finish] = useState(() => () => tell.current());
  const day = useMemo(() => {
    const d = parseDate(card.text.date);
    return d && dayOf(d);
  }, [card.text.date]);
  // a date written in words ("the second Sunday of May") has no day, month and year to hide
  const way = day ? card.journey.date : "scratch";
  const Way = way === "scratch" ? null : WAYS[way];
  return (
    <>
      <h2>{gone ? done : ASK[way]}</h2>
      {Way && day ? <Way card={card} day={day} onDone={finish} gone={gone} /> : <Scratch card={card} day={day} onDone={finish} />}
      {gone && <p className="sr" role="status">{day ? `${day.week} ${day.day} ${day.month} ${day.year}` : card.text.date}</p>}
    </>
  );
}
