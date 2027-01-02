"use client";
import { useEffect, useRef } from "react";
import { FORMATS, type Card } from "@/lib/card";
import { filmFor } from "@/lib/stills";
import { stillOf } from "@/lib/festivals";

type Props = {
  id: string; card: Card; width?: number;
  /** "hover" plays the opening under a pointer; "tap" follows `open`. */
  play?: "hover" | "tap" | "never"; open?: boolean;
  /** Rest on the closed card instead of the names. */
  closed?: boolean;
};

/** A finished picture of an unedited template, so galleries show at once instead of drawing every card. */
async function ready(name: string): Promise<HTMLImageElement | null> {
  const im = new Image();
  im.src = `/stills/${name}.webp`;
  return im.decode().then(() => im, () => null);
}

/** A card drawn by the real engine: a still that opens when asked. */
export default function Thumb({ id, card, width = 360, play = "hover", open = false, closed = false }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const run = useRef<(on: boolean) => void>(() => {});
  const f = FORMATS[card.format];
  const own = stillOf(id, card);
  const still = own && `${own}${closed ? "-closed" : ""}`;
  // a design lent to another day is a different film
  const reel = `${id} ${own ?? ""}`;
  useEffect(() => {
    const el = ref.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let dead = false;
    let turn = 0;
    const show = async (on: boolean) => {
      const mine = ++turn;
      cancelAnimationFrame(raf);
      const film = await filmFor(reel, card, width);
      if (dead || mine !== turn) return;
      const { hold, rest, poster } = film.timeline;
      const ctx = el.getContext("2d")!;
      if (!on || calm) return film.draw(ctx, on || !closed ? poster : hold, 4);
      let t = hold;
      let idle = 4;
      let before = 0;
      const step = (now: number) => {
        if (dead || mine !== turn) return;
        if (now - before > 30) {
          const d = before ? Math.min(0.1, (now - before) / 1000) : 0;
          before = now;
          idle += d;
          t = Math.min(rest, t + d);
          film.draw(ctx, t, idle);
        }
        // the names stay up with the picture still moving, then it rests
        if (idle < rest - hold + 16) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    run.current = (on) => void show(on);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (turn) return;
      if (!still) return void show(false);
      void ready(still).then((im) => {
        if (dead || turn) return;
        if (im) el.getContext("2d")!.drawImage(im, 0, 0, el.width, el.height);
        else void show(false);
      });
    }, { rootMargin: "160px" });
    io.observe(el);
    const hot = el.closest("a,button") ?? el;
    const on = (e: Event) => (e as PointerEvent).pointerType !== "touch" && void show(true);
    const off = (e: Event) => (e as PointerEvent).pointerType !== "touch" && void show(false);
    if (play === "hover") {
      hot.addEventListener("pointerenter", on);
      hot.addEventListener("pointerleave", off);
    }
    return () => {
      dead = true;
      io.disconnect();
      cancelAnimationFrame(raf);
      hot.removeEventListener("pointerenter", on);
      hot.removeEventListener("pointerleave", off);
    };
  }, [reel, card, width, play, closed, still]);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else run.current(open);
  }, [open]);
  return <canvas ref={ref} width={width} height={Math.round((width * f.h) / f.w)} className="thumb" style={{ background: `linear-gradient(${card.palette.sky[1]}, ${card.palette.deep})` }} data-still={still} role="img" aria-label={`${card.occasion} card: ${card.text.title}`} />;
}
