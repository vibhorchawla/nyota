"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { buildShowroom } from "@/lib/engine/showroom";

/** The cards on a real-looking set. One thing to press; scrolling walks up to the middle card and opens it. */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const screen = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const box = root.current!;
    const el = screen.current!;
    const ctx = el.getContext("2d", { alpha: false })!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let live = true;
    let id = 0;
    let shown = true;
    let draw: Awaited<ReturnType<typeof buildShowroom>> = null;
    let k = -1;
    const want: [number, number] = [0, 0];
    const look: [number, number] = [0, 0];
    const frame = (now: number) => {
      id = 0;
      if (!live || !draw) return;
      const r = box.getBoundingClientRect();
      const to = still ? 0 : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      k = k < 0 || Math.abs(to - k) < 0.0004 ? to : k + (to - k) * 0.11;
      want.forEach((v, i) => { look[i] += (v - look[i]) * 0.06; });
      const q = Math.min(devicePixelRatio, 1.6, 1900 / Math.max(el.clientWidth, el.clientHeight));
      const [w, h] = [Math.round(el.clientWidth * q), Math.round(el.clientHeight * q)];
      if (el.width !== w || el.height !== h) [el.width, el.height] = [w, h];
      draw(ctx, w, h, k, still ? 0 : now / 1000, look);
      box.dataset.at = k < 0.2 ? "0" : k < 0.68 ? "1" : "2";
      if (shown && !still) id = requestAnimationFrame(frame);
    };
    const wake = () => { if (!id && shown) id = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { shown = e.isIntersecting; box.dataset.on = String(shown); wake(); });
    io.observe(box);
    const move = (e: PointerEvent) => { if (e.pointerType !== "touch") [want[0], want[1]] = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]; };
    addEventListener("pointermove", move);
    addEventListener("resize", wake);
    void buildShowroom().then((d) => {
      if (!live) return;
      draw = d;
      setReady(true);
      wake();
    });
    return () => { live = false; cancelAnimationFrame(id); io.disconnect(); removeEventListener("pointermove", move); removeEventListener("resize", wake); };
  }, []);
  return (
    <section className="set" ref={root} data-at="0" data-on="true" data-ready={ready || undefined}>
      <div className="set-screen">
        <canvas ref={screen} role="img" aria-label="Invitation cards standing on marble plinths, with brass bells and balloons" />
        <div className="set-words">
          <div className="set-lines">
            <div><h1>Invitations <em>they can walk into</em></h1><p>Cards for weddings, festivals and birthdays that open in 3D.</p></div>
            <div><h2>Every card opens <em>its own way</em></h2><p>A ring box, temple bells, a marigold tunnel. No two are the same.</p></div>
            <div><h2>Your names, <em>your photos</em></h2><p>Fill in one short form, then send a link or a video.</p></div>
          </div>
          <Link className="btn gold big" href="/create">Make a card</Link>
        </div>
      </div>
    </section>
  );
}
