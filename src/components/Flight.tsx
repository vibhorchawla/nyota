"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Card } from "@/lib/card";
import { buildFlight, inOrder, wordsAt, type Flight as Ready } from "@/lib/engine/flight";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Pictures are kept just large enough for this screen. */
const keepAt = () => Math.min(2048, Math.max(1100, Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio, 1.6)));

/** The venue as one long shot, flown by scrolling. `children` arrive once the camera is inside. */
export default function Flight({ card, intro, children }: { card: Card; intro?: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const screen = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "250% 0px" });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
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
    const frame = (now: number) => {
      id = 0;
      if (!live || !fly) return;
      const r = box.getBoundingClientRect();
      const want = still ? 0.96 : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      // the camera has some weight, so a flick of the wheel still moves like a drone
      k = k < 0 || Math.abs(want - k) < 0.0004 ? want : k + (want - k) * 0.11;
      const q = Math.min(devicePixelRatio, 1.6, 1900 / Math.max(el.clientWidth, el.clientHeight));
      const [w, h] = [Math.round(el.clientWidth * q), Math.round(el.clientHeight * q)];
      if (el.width !== w || el.height !== h) [el.width, el.height] = [w, h];
      const unit = Math.min(w, h) / 1080;
      ctx.setTransform(unit, 0, 0, unit, 0, 0);
      fly.draw(ctx, w / unit, h / unit, k, still ? 0 : now / 1000);
      const words = wordsAt(fly.kinds);
      box.style.setProperty("--come", String(Math.min(1, Math.max(0, (k - words) / (0.94 - words)))));
      box.style.setProperty("--sky", String(Math.max(0, 1 - k / 0.13)));
      box.toggleAttribute("data-in", k > words + 0.04);
      if (shown && (!still || k !== want)) id = requestAnimationFrame(frame);
    };
    const wake = () => { if (!id && shown) id = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { shown = e.isIntersecting; wake(); });
    io.observe(box);
    addEventListener("resize", wake);
    void buildFlight(card, keepAt()).then((f) => {
      if (!live) return;
      fly = f;
      setReady(true);
      if (!f) box.toggleAttribute("data-in", true);
      wake();
    });
    return () => { live = false; cancelAnimationFrame(id); io.disconnect(); removeEventListener("resize", wake); };
  }, [card, near]);
  return (
    <section ref={root} className="fly" data-ready={ready || undefined} style={{ "--legs": card.place.length } as React.CSSProperties}
      onFocus={() => { const r = root.current!.getBoundingClientRect(); if (r.bottom > innerHeight + 4) scrollBy({ top: r.bottom - innerHeight, behavior: "instant" }); }}>
      <div className="fly-screen">
        <canvas ref={screen} role="img" aria-label={`A flight to ${card.text.venue || "the venue"}`} />
        {intro && <p className="fly-sky" aria-hidden="true">{intro}</p>}
        <div className="fly-in">{children}</div>
      </div>
    </section>
  );
}

/** The same flight playing by itself, for the person making the card. */
export function FlightLoop({ card }: { card: Card }) {
  const screen = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    let id = 0;
    void buildFlight(card, 900).then((fly) => {
      const ctx = screen.current?.getContext("2d", { alpha: false });
      if (!live || !fly || !ctx) return;
      const { width: w, height: h } = ctx.canvas;
      const long = 2.2 + card.place.length * 2.8;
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
  }, [card]);
  return <canvas ref={screen} width={450} height={800} role="img" aria-label={`Preview of the flight through ${inOrder(card.place).length} venue photos`} />;
}
