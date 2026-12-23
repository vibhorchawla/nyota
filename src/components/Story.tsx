"use client";
/* The parts of a card a guest touches after it opens. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { alpha, contrast, mix, readable, type Card } from "@/lib/card";
import { groundOf, LOOKS } from "@/lib/engine/designs";
import { FACES } from "@/lib/engine/type";
import { startOf } from "@/lib/invite";
import type { Shot } from "@/lib/photos";

/** A card's colours and lettering as CSS variables. */
export function lookOf(card: Card): CSSProperties {
  const p = card.palette;
  const look = LOOKS[card.design];
  const face = { ...FACES[card.font], ...(look.display && { display: look.display }), ...(look.body && { body: look.body }) };
  const g = groundOf(card);
  const veil = mix(p.deep, "#07030a", 0.62);
  const metal = contrast(p.foil, veil) > 7.5 ? p.foil : readable(mix(p.foil, "#ffe7b5", 0.4), veil, 7.5);
  return {
    "--veil": veil, "--veil-0": alpha(veil, 0), "--metal": metal, "--paper": p.paper, "--paper-ink": p.paperInk,
    "--display": `"${face.display.family}"`, "--display-weight": face.display.weight, "--display-size": face.display.size, "--script": `"${face.script.family}"`, "--script-size": face.script.size,
    "--body": `"${face.body.family}"`, "--body-weight": face.body.weight, "--body-size": face.body.size * (look.body?.family === "Caveat" ? 1.22 : 1),
    "--metal-0": metal, "--veil-1": veil,
    ...(g && { "--g": g.base, "--g-0": alpha(g.base, 0), "--g-ink": g.ink, "--g-accent": g.accent, "--g-image": g.image ? `url(${g.image})` : "none" }),
  } as CSSProperties;
}

/** A full-screen photograph that drifts slightly as it passes. */
export function Photo({ shot, className = "" }: { shot: Shot; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- may be a data URL; library files are already sized
  return <img className={`photo ${className}`} src={shot.src} alt="" loading="lazy" decoding="async" style={{ objectPosition: `${shot.fx * 100}% ${shot.fy * 100}%` }} />;
}

/** A photograph set beside its words, in the manner of the card's design. */
export function Inlay({ card, shot, flip, children }: { card: Card; shot: Shot; flip?: boolean; children: ReactNode }) {
  return (
    <Scene className={`inlay in-${LOOKS[card.design].inset}${flip ? " flip" : ""}`}>
      <div className="set"><Photo shot={shot} /></div>
      <div className="caption">{children}</div>
    </Scene>
  );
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
