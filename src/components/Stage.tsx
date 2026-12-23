"use client";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import type { Card } from "@/lib/card";
import { Player, type PlayerState } from "@/lib/player";

type Props = { card: Card; width?: number | "fill"; front?: boolean; gate?: boolean; loop?: boolean; sound?: boolean; autoplay?: boolean; onState?: (s: PlayerState) => void; ref?: Ref<Player | null>; label: string };

export default function Stage({ card, width = 720, front = false, gate = false, loop = false, sound = false, autoplay = true, onState, ref, label }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const player = useRef<Player | null>(null);
  const tell = useRef(onState);
  useEffect(() => {
    tell.current = onState;
  });
  // the player must exist before the ref handle and the load effect below
  useImperativeHandle(ref, () => {
    const p = new Player(canvas.current!, { width, front, gate, loop, onState: (s) => tell.current?.(s) });
    player.current = p;
    return p;
  }, [width, front, gate, loop]);
  useEffect(() => {
    let live = true;
    const p = player.current!;
    const first = !p.duration;
    const id = setTimeout(() => {
      void p.load(card).then(() => {
        const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (live && first && p.duration) {
          if (autoplay && !calm) p.play();
          else if (gate) p.seek(p.timeline!.hold);
          else p.seek(p.timeline!.poster);
        }
      });
    }, first ? 0 : 140);
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [card, autoplay, width, front, gate, loop]);
  useEffect(() => player.current?.setSound(sound), [sound, width, front, gate, loop]);
  useEffect(() => () => player.current?.destroy(), [width, front, gate, loop]);
  useEffect(() => {
    if (width !== "fill") return;
    let id: ReturnType<typeof setTimeout>;
    let [w, h] = [innerWidth, innerHeight];
    const fit = () => {
      clearTimeout(id);
      id = setTimeout(() => {
        // a phone's address bar sliding away is not a new shape
        if (innerWidth === w && Math.abs(innerHeight - h) < 140) return;
        [w, h] = [innerWidth, innerHeight];
        void player.current?.refit();
      }, 220);
    };
    addEventListener("resize", fit);
    return () => {
      clearTimeout(id);
      removeEventListener("resize", fit);
    };
  }, [width, front, gate, loop]);
  return <canvas ref={canvas} className="stage-canvas" role="img" aria-label={label} />;
}
