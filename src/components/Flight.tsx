"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MOMENTS, type Card } from "@/lib/card";
import { buildFlight, inOrder } from "@/lib/engine/flight";
import { buildMoment } from "@/lib/engine/moments";
import { pacer } from "@/lib/engine/pace";
import type { Ctx } from "@/lib/engine/paint";

type Ready = { draw: (ctx: Ctx, W: number, H: number, k: number, t: number) => void; words?: number };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Pictures are kept just large enough for this screen. */
const keepAt = () => Math.min(2048, Math.max(1100, Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio, 1.6)));

const fly = (card: Card, max: number): Promise<Ready | null> => buildFlight(card, max);
const moment = (card: Card, max: number): Promise<Ready | null> => buildMoment(card, max);

/** The venue as one long shot, flown by scrolling. `children` arrive once the camera is inside. */
export default function Flight({ card, intro, ahead, children }: { card: Card; intro?: string; ahead?: string; children: ReactNode }) {
  return <Scrub card={card} ahead={ahead} build={fly} legs={card.place.length} intro={intro} label={`A flight to ${card.text.venue || "the venue"}`}>{children}</Scrub>;
}
/** The card's own moment in 3D, turned by scrolling. */
export function MomentScene({ card }: { card: Card }) {
  return card.moment === "none" ? null : <Scrub card={card} build={moment} legs={1} className="moment" label={`${card.text.title}. ${MOMENTS[card.moment].line}.`} />;
}

/** `ahead` is how far off screen it starts to get ready. */
function Scrub({ card, build, legs, intro, label, ahead = "250% 0px", className = "", children }: { card: Card; build: (card: Card, max: number) => Promise<Ready | null>; legs: number; intro?: string; label: string; ahead?: string; className?: string; children?: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const screen = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: ahead });
    io.observe(root.current!);
    return () => io.disconnect();
  }, [ahead]);
  useEffect(() => {
    if (!near) return;
    const box = root.current!;
    const el = screen.current!;
    const ctx = el.getContext("2d", { alpha: false })!;
    let live = true;
    let id = 0;
    let fly: Ready | null = null;
    let k = -1;
    let shown = false;
    const still = calm();
    const pace = pacer();
    const frame = (now: number) => {
      id = 0;
      if (!live || !fly) return;
      pace.tick(now);
      const r = box.getBoundingClientRect();
      const want = still ? 0.96 : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      // the camera has some weight, so a flick of the wheel still moves like a drone
      k = k < 0 || Math.abs(want - k) < 0.0004 ? want : k + (want - k) * 0.11;
      const q = Math.min(devicePixelRatio, 1.6, 1900 / Math.max(el.clientWidth, el.clientHeight)) * pace.fine;
      const [w, h] = [Math.round(el.clientWidth * q), Math.round(el.clientHeight * q)];
      if (el.width !== w || el.height !== h) [el.width, el.height] = [w, h];
      const unit = Math.min(w, h) / 1080;
      ctx.setTransform(unit, 0, 0, unit, 0, 0);
      fly.draw(ctx, w / unit, h / unit, k, still ? 0 : now / 1000);
      const words = fly.words ?? 2;
      box.style.setProperty("--come", String(Math.min(1, Math.max(0, (k - words) / (0.94 - words)))));
      box.style.setProperty("--sky", String(Math.max(0, 1 - k / 0.13)));
      box.toggleAttribute("data-in", k > words + 0.04);
      if (shown && (k !== want || (!still && !pace.rest))) id = requestAnimationFrame(frame);
    };
    const wake = () => { pace.wake(); if (!id && shown) id = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { shown = e.isIntersecting; wake(); });
    io.observe(box);
    const nudge = () => { if (pace.rest) wake(); };
    addEventListener("scroll", nudge, { passive: true });
    addEventListener("resize", wake);
    void build(card, keepAt()).then((f) => {
      if (!live) return;
      fly = f;
      setReady(true);
      if (!f) box.toggleAttribute("data-in", true);
      wake();
    });
    return () => { live = false; cancelAnimationFrame(id); io.disconnect(); removeEventListener("scroll", nudge); removeEventListener("resize", wake); };
  }, [card, near, build]);
  return (
    <section ref={root} className={`fly ${className}`} data-ready={ready || undefined} style={{ "--legs": legs } as React.CSSProperties}
      onFocus={() => { const r = root.current!.getBoundingClientRect(); if (r.bottom > innerHeight + 4) scrollBy({ top: r.bottom - innerHeight, behavior: "instant" }); }}>
      <div className="fly-screen">
        <canvas ref={screen} role="img" aria-label={label} />
        {intro && <p className="fly-sky" aria-hidden="true">{intro}</p>}
        {children && <div className="fly-in">{children}</div>}
      </div>
    </section>
  );
}

/** The same flight playing by itself, for the person making the card. */
export function FlightLoop({ card }: { card: Card }) {
  return <Loop card={card} build={fly} long={2.2 + card.place.length * 2.8} label={`Preview of the flight through ${inOrder(card.place).length} venue photos`} />;
}
/** The card's own 3D moment, playing by itself. */
export function MomentLoop({ card }: { card: Card }) {
  return card.moment === "none" ? null : <Loop card={card} build={moment} long={6} label={`Preview of ${MOMENTS[card.moment].name}: ${MOMENTS[card.moment].line}`} />;
}
function Loop({ card, build, long, label }: { card: Card; build: (card: Card, max: number) => Promise<Ready | null>; long: number; label: string }) {
  const screen = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    let id = 0;
    void build(card, 900).then((fly) => {
      const ctx = screen.current?.getContext("2d", { alpha: false });
      if (!live || !fly || !ctx) return;
      const { width: w, height: h } = ctx.canvas;
      const from = performance.now();
      const frame = (now: number) => {
        const t = (now - from) / 1000;
        ctx.setTransform(w / 1080, 0, 0, w / 1080, 0, 0);
        fly.draw(ctx, 1080, (h / w) * 1080, calm() ? 0.9 : Math.min(1, (t % (long + 1.2)) / long), t);
        if (live && !calm()) id = requestAnimationFrame(frame);
      };
      id = requestAnimationFrame(frame);
    });
    return () => { live = false; cancelAnimationFrame(id); };
  }, [card, build, long]);
  return <canvas ref={screen} width={450} height={800} role="img" aria-label={label} />;
}
