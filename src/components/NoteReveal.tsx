"use client";
/* Seven ways to reach the note. Each has a plain button too, so none depends on a steady hand. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { mix, type Card, type Note } from "@/lib/card";
import { loadImage, soften } from "@/lib/engine/photo";
import { tinted } from "@/lib/engine/openers";
import { shotOf, type Shot } from "@/lib/photos";
import { Photo, Scene } from "./Story";
import { useRub } from "./useRub";

type Props = { card: Card; shot: Shot };

/** Real flames, chosen so a diya never turns up where it doesn't belong. */
export function flamesFor(card: Card): string[] {
  return ["diya", "mandap", "palace", "holi"].includes(card.world) ? ["diyaflame", "glasscandle", "diya1", "pillarcandle", "diyarangoli"] : ["glasscandle", "pillarcandle", "onecandle", "glasscandle", "pillarcandle"];
}
export function Lamp({ id, lit, onClick, label }: { id: string; lit: boolean; onClick: () => void; label: string }) {
  const s = shotOf(id);
  return (
    <button className="lamp" data-lit={lit || undefined} aria-pressed={lit} aria-label={label} onClick={onClick}>
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized for this use */}
      <img src={s.small} alt="" style={{ objectPosition: `${s.sx * 100}% ${s.fy * 100}%` }} />
    </button>
  );
}

function Lens({ card, shot }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Scene className="lens">
      <Photo shot={shot} className="far" />
      <div className="window" data-open={open || undefined}><Photo shot={shot} /></div>
      {open ? <div className="words" role="status"><p>{card.text.message}</p></div> : (
        <button className="peek" onClick={() => setOpen(true)}><i /><span>Touch to read our note</span></button>
      )}
    </Scene>
  );
}

function Lamps({ card, shot }: Props) {
  const [lit, setLit] = useState<number[]>([]);
  const n = 5;
  const on = lit.length / n;
  return (
    <Scene className="lamps-note" style={{ "--on": on } as CSSProperties}>
      <Photo shot={shot} />
      <div className="center">
        <p className="say" aria-hidden={on < 1}>{card.text.message}</p>
        <div className="lamps">{flamesFor(card).map((id, i) => <Lamp key={i} id={id} lit={lit.includes(i)} label={`Light lamp ${i + 1} of ${n}`} onClick={() => !lit.includes(i) && setLit([...lit, i])} />)}</div>
        {on < 1 ? <button className="skip" onClick={() => setLit([0, 1, 2, 3, 4])}>{lit.length ? "Light the rest" : "Touch each flame to light it, or light them all"}</button> : <p className="sr" role="status">{card.text.message}</p>}
      </div>
    </Scene>
  );
}

function Mist({ card, shot }: Props) {
  const { canvas, gone, finish, on } = useRub(async (x, w, h, k) => {
    x.fillStyle = mix(card.palette.deep, "#c8d4de", 0.6);
    x.fillRect(0, 0, w, h);
    const [im, drops] = await Promise.all([loadImage(shot.small), loadImage("/textures/drops.webp")]);
    if (im) {
      const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      c.getContext("2d")!.drawImage(im, (w - im.naturalWidth * s) / 2, (h - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s);
      x.drawImage(soften(c, w, h, 16), 0, 0);
      x.fillStyle = "rgba(214,224,234,.4)";
      x.fillRect(0, 0, w, h);
    }
    if (drops) {
      const s = 420 * k;
      const wet = tinted(drops, "#a9bac8", s, s, true);
      for (let a = 0; a < w; a += s) for (let b = 0; b < h; b += s) x.drawImage(wet, a, b, s, s);
    }
  }, () => {}, 74);
  return (
    <Scene className="mist-note">
      <Photo shot={shot} className="far" />
      <div className="center">
        <div className="pane-glass" data-gone={gone || undefined}>
          <Photo shot={shot} />
          <p className="say" aria-hidden={!gone}>{card.text.message}</p>
          <canvas ref={canvas} aria-hidden="true" {...on} />
        </div>
        {gone ? <p className="sr" role="status">{card.text.message}</p> : <button className="skip" onClick={finish}>Wipe the glass with your finger, or clear it all</button>}
      </div>
    </Scene>
  );
}

function Develop({ card, shot }: Props) {
  const [over, setOver] = useState(false);
  return (
    <Scene className="develop">
      <Photo shot={shot} className="far" />
      <div className="center">
        <button className="instant" data-over={over || undefined} aria-label={over ? "Turn back to the photo" : "Turn the photo over to read the note"} onClick={() => setOver(!over)}>
          <span className="side"><span className="film"><Photo shot={shot} /></span></span>
          <span className="side back"><span>{card.text.message}</span></span>
        </button>
        <p className="hint">{over ? "Tap to turn it back" : "There's something on the back"}</p>
        {over && <p className="sr" role="status">{card.text.message}</p>}
      </div>
    </Scene>
  );
}

function Hold({ card, shot }: Props) {
  const [k, setK] = useState(0);
  const raf = useRef(0);
  const at = useRef(0);
  const done = k >= 1;
  const run = (up: boolean) => {
    cancelAnimationFrame(raf.current);
    let before = performance.now();
    const step = (now: number) => {
      at.current = Math.max(0, Math.min(1, at.current + ((now - before) / 1000) * (up ? 0.62 : -1.1)));
      before = now;
      setK(at.current);
      if (at.current >= 1) return void navigator.vibrate?.(40);
      if (up || at.current > 0) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const finish = () => {
    cancelAnimationFrame(raf.current);
    at.current = 1;
    setK(1);
  };
  return (
    <Scene className="hold" style={{ "--k": k } as CSSProperties}>
      <Photo shot={shot} className="grey" />
      <Photo shot={shot} className="full" />
      {done ? <div className="words" role="status"><p>{card.text.message}</p></div> : (
        <div className="center low">
          <button className="press" onPointerDown={() => run(true)} onPointerUp={() => at.current < 1 && run(false)} onPointerLeave={() => at.current > 0 && at.current < 1 && run(false)} onContextMenu={(e) => e.preventDefault()} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); finish(); } }} aria-label="Press and hold to read the note">
            <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" /><circle cx="60" cy="60" r="54" pathLength="1" strokeDasharray={`${k} 1`} /></svg>
          </button>
          <p className="hint">Press and hold to bring it to life</p>
          <button className="skip" onClick={finish}>Or show it now</button>
        </div>
      )}
    </Scene>
  );
}

function Unfold({ card, shot }: Props) {
  const [open, setOpen] = useState(false);
  const sheet = (i: number) => <span className="slice" style={{ "--i": i } as CSSProperties}><span className="sheet"><span>{card.text.message}</span></span></span>;
  return (
    <Scene className="unfold">
      <Photo shot={shot} />
      <div className="center">
        <button className="folded" data-open={open || undefined} aria-expanded={open} aria-label={open ? "Fold the letter" : "Unfold the letter"} onClick={() => setOpen(!open)}>
          <span className="leaf mid-leaf">{sheet(1)}</span>
          <span className="leaf low-leaf">{sheet(2)}<i /></span>
          <span className="leaf top-leaf">{sheet(0)}<i><b>{card.text.monogram}</b></i></span>
        </button>
        <p className="hint">{open ? "" : "A letter for you. Tap to unfold it"}</p>
        {open && <p className="sr" role="status">{card.text.message}</p>}
      </div>
    </Scene>
  );
}

function Words({ card, shot }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const words = card.text.message.split(/\s+/);
  useEffect(() => {
    const el = box.current!.closest("section")!;
    const read = () => {
      const r = el.getBoundingClientRect();
      setAt(Math.max(0, Math.min(1, (innerHeight * 0.35 - r.top) / (r.height - innerHeight * 0.95))));
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => { removeEventListener("scroll", read); removeEventListener("resize", read); };
  }, []);
  return (
    <Scene className="by-word">
      <div className="stick" ref={box}>
        <Photo shot={shot} />
        <p className="say">{words.map((w, i) => <span key={i} data-lit={at * words.length > i || undefined}>{w} </span>)}</p>
      </div>
    </Scene>
  );
}

const WAYS: Record<Note, (p: Props) => React.ReactNode> = { lens: Lens, lamps: Lamps, mist: Mist, develop: Develop, hold: Hold, unfold: Unfold, words: Words };
export default function NoteReveal(p: Props) {
  const Way = WAYS[p.card.journey.note];
  return <Way {...p} />;
}
