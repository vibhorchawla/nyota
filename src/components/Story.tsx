"use client";
/* The parts of a card a guest touches after it opens. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { alpha, contrast, mix, parseDate, readable, type Card } from "@/lib/card";
import { FACES } from "@/lib/engine/type";
import { startOf } from "@/lib/invite";
import type { Shot } from "@/lib/photos";

/** A card's colours and lettering as CSS variables. */
export function lookOf(card: Card): CSSProperties {
  const p = card.palette;
  const face = FACES[card.font];
  const veil = mix(p.deep, "#07030a", 0.62);
  const metal = contrast(p.foil, veil) > 7.5 ? p.foil : readable(mix(p.foil, "#ffe7b5", 0.4), veil, 7.5);
  return {
    "--veil": veil, "--veil-0": alpha(veil, 0), "--metal": metal, "--paper": p.paper, "--paper-ink": p.paperInk,
    "--display": `"${face.display.family}"`, "--display-weight": face.display.weight, "--display-size": face.display.size, "--script": `"${face.script.family}"`, "--script-size": face.script.size,
    "--body": `"${face.body.family}"`, "--body-weight": face.body.weight, "--body-size": face.body.size,
  } as CSSProperties;
}

/** A full-screen photograph that drifts slightly as it passes. */
export function Photo({ shot, className = "" }: { shot: Shot; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- may be a data URL; library files are already sized
  return <img className={`photo ${className}`} src={shot.src} alt="" loading="lazy" decoding="async" style={{ objectPosition: `${shot.fx * 100}% ${shot.fy * 100}%` }} />;
}

/** Marks a section once it has come into view, so its contents can arrive. */
export function Scene({ className = "", children, id, style }: { className?: string; children: ReactNode; id?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.35 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return <section ref={ref} id={id} className={`scene ${className}`} data-seen={seen || undefined} style={style}>{children}</section>;
}

/** The message waits behind a small round window; a touch opens it to the whole picture. */
export function Lens({ shot, children }: { shot: Shot; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Scene className="lens">
      <Photo shot={shot} className="far" />
      <div className="window" data-open={open || undefined}><Photo shot={shot} /></div>
      {open ? <div className="words" role="status">{children}</div> : (
        <button className="peek" onClick={() => setOpen(true)}><i /><span>Touch to read our note</span></button>
      )}
    </Scene>
  );
}

export function Countdown({ card }: { card: Card }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const s = startOf(card);
    if (!s) return;
    const tick = () => setLeft(s.date.getTime() - Date.now());
    const first = setTimeout(tick);
    const id = setInterval(tick, 1000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, [card]);
  if (left === null || left <= 0) return null;
  const s = Math.floor(left / 1000);
  const parts = [["days", Math.floor(s / 86400)], ["hours", Math.floor(s / 3600) % 24], ["min", Math.floor(s / 60) % 60], ["sec", s % 60]] as const;
  return <div className="count" role="img" aria-label={`${parts[0][1]} days to go`}>{parts.map(([k, v]) => <div key={k}><b key={v}>{String(v).padStart(2, "0")}</b><span>{k}</span></div>)}</div>;
}

const GRID = 14;
/** Gold leaf over the date. Rub it away with a finger, or press the button. */
export function Scratch({ card, onDone }: { card: Card; onDone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [gone, setGone] = useState(false);
  const rubbed = useRef(new Set<number>());
  const last = useRef<[number, number] | null>(null);
  const date = parseDate(card.text.date);
  const parts = date && new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", weekday: "long" }).formatToParts(date);
  const get = (t: string) => parts?.find((x) => x.type === t)?.value;
  const foil = card.palette.foil;
  useEffect(() => {
    const c = canvas.current!;
    const x = c.getContext("2d")!;
    let live = true;
    const im = new Image();
    im.src = "/textures/paper.webp";
    const paint = () => {
      if (!live) return;
      const k = Math.min(devicePixelRatio || 1, 2);
      const r = c.getBoundingClientRect();
      c.width = r.width * k;
      c.height = r.height * k;
      const gold = mix(foil, "#9a6a1c", 0.3);
      const g = x.createLinearGradient(0, 0, c.width, c.height);
      for (const [o, col] of [[0, mix(gold, "#3a1d08", 0.25)], [0.22, mix(gold, "#fff3cf", 0.55)], [0.42, gold], [0.6, mix(gold, "#fff3cf", 0.7)], [0.8, mix(gold, "#3a1d08", 0.2)], [1, mix(gold, "#fff3cf", 0.35)]] as const) g.addColorStop(o, col);
      x.fillStyle = g;
      x.fillRect(0, 0, c.width, c.height);
      if (im.naturalWidth) {
        // crumpled leaf catches the light unevenly
        x.globalCompositeOperation = "hard-light";
        x.globalAlpha = 0.85;
        x.drawImage(im, 0, 0, 420 * k, 420 * k);
        x.drawImage(im, 420 * k, 0, 420 * k, 420 * k);
        x.globalAlpha = 1;
      }
      x.globalCompositeOperation = "destination-out";
    };
    im.decode().then(paint, paint);
    return () => { live = false; };
  }, [foil]);
  const finish = () => {
    if (gone) return;
    setGone(true);
    navigator.vibrate?.(30);
    onDone();
  };
  const rub = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gone || (e.pointerType === "mouse" && e.buttons === 0 && e.type === "pointermove")) return void (last.current = null);
    const c = canvas.current!;
    const x = c.getContext("2d")!;
    const r = c.getBoundingClientRect();
    const k = c.width / r.width;
    const [a, b] = [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
    const from = last.current ?? [a, b];
    x.lineCap = x.lineJoin = "round";
    x.lineWidth = 54 * k;
    x.beginPath();
    x.moveTo(from[0], from[1]);
    x.lineTo(a + 0.1, b);
    x.stroke();
    last.current = [a, b];
    const steps = Math.ceil(Math.hypot(a - from[0], b - from[1]) / (14 * k)) + 1;
    for (let i = 0; i <= steps; i++) {
      const px = (from[0] + ((a - from[0]) * i) / steps) / c.width;
      const py = (from[1] + ((b - from[1]) * i) / steps) / c.height;
      for (const d of [-0.5, 0.5]) rubbed.current.add(Math.floor(px * GRID + d) * 100 + Math.floor(py * GRID * 0.6 + d));
    }
    if (rubbed.current.size > GRID * GRID * 0.6 * 0.5) finish();
  };
  return (
    <>
      <div className="leaf-box" data-gone={gone || undefined}>
        {date ? <div className="day"><small>{get("weekday")}</small><p><span>{get("month")}</span><b>{date.getDate()}</b><span>{get("year")}</span></p></div> : <div className="day"><strong>{card.text.date}</strong></div>}
        <canvas ref={canvas} aria-hidden="true" onPointerDown={(e) => { try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} last.current = null; rub(e); }} onPointerMove={rub} onPointerUp={() => (last.current = null)} />
      </div>
      {!gone && <button className="skip" onClick={finish}>Reveal the date</button>}
    </>
  );
}

/** A pile of prints: a tap sends the top one to the back. */
export function Prints({ shots }: { shots: Shot[] }) {
  const [top, setTop] = useState(0);
  const n = shots.length;
  return (
    <button className="prints" onClick={() => setTop((top + 1) % n)} aria-label={`Photo ${top + 1} of ${n}${n > 1 ? ". Show the next" : ""}`}>
      {shots.map((s, i) => {
        const d = (i - top + n) % n;
        // eslint-disable-next-line @next/next/no-img-element -- a picture from the maker's device
        return <img key={i} src={s.src} alt="" style={{ "--d": d, "--lean": `${((i * 37) % 9) - 4}deg`, zIndex: n - d } as CSSProperties} data-back={d === n - 1 && n > 1 ? "" : undefined} />;
      })}
    </button>
  );
}
