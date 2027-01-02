"use client";
import { useEffect, useRef, useState } from "react";
import type { Tube } from "@/lib/card";
import type { Shot } from "@/lib/photos";

const HOME = "https://www.youtube-nocookie.com";
/** What YouTube's player says it is doing. */
const PLAYING = 1, BUFFERING = 3;

const say = (to: HTMLIFrameElement | null, m: object) => to?.contentWindow?.postMessage(JSON.stringify({ id: 1, channel: "widget", ...m }), HOME);
const pause = (it: HTMLIFrameElement | null) => say(it, { event: "command", func: "pauseVideo", args: [] });

/**
 * A song in YouTube's own player. Until someone taps, this is only a photograph with a
 * button: nothing is asked of YouTube. It stops when it is scrolled out of sight.
 */
export default function TubePlayer({ tube, shot, muted = false, onPlay }: { tube: Tube; shot?: Shot; muted?: boolean; onPlay?: (on: boolean) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [on, setOn] = useState(false);
  const [lost, setLost] = useState(false);
  const tell = useRef(onPlay);
  useEffect(() => { tell.current = onPlay; });
  const page = `https://www.youtube.com/watch?v=${tube.id}`;

  useEffect(() => {
    if (!on) return;
    let was = false;
    const hear = (e: MessageEvent) => {
      if (e.origin !== HOME || e.source !== frame.current?.contentWindow) return;
      let d: { event?: string; info?: unknown };
      try {
        d = JSON.parse(e.data);
      } catch {
        return;
      }
      if (d.event === "onError") {
        setLost(true);
        setOn(false);
        return;
      }
      const state = d.event === "onStateChange" ? d.info : d.event === "infoDelivery" ? (d.info as { playerState?: number } | null)?.playerState : undefined;
      if (typeof state !== "number") return;
      const now = state === PLAYING || (was && state === BUFFERING);
      if (now !== was) tell.current?.((was = now));
    };
    addEventListener("message", hear);
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) pause(frame.current); }, { threshold: 0.35 });
    io.observe(box.current!);
    return () => {
      removeEventListener("message", hear);
      io.disconnect();
      if (was) tell.current?.(false);
    };
  }, [on]);
  useEffect(() => { if (muted) pause(frame.current); }, [muted]);

  return (
    <div className="tube" ref={box}>
      {on ? (
        <iframe ref={frame} title={`${tube.title} on YouTube`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
          src={`${HOME}/embed/${tube.id}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`} onLoad={() => say(frame.current, { event: "listening" })} />
      ) : lost ? (
        <p className="tube-lost">This song can&apos;t play here. <a href={page} target="_blank" rel="noreferrer">Open it on YouTube</a></p>
      ) : (
        <button type="button" onClick={() => setOn(true)} aria-label={`Play ${tube.title} on YouTube`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- may be a data URL; library files are already sized */}
          {shot && <img src={shot.src} alt="" loading="lazy" decoding="async" style={{ objectPosition: `${shot.fx * 100}% ${shot.fy * 100}%` }} />}
          <span className="tube-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5.500v13l10.500-6.500z" fill="currentColor" /></svg></span>
        </button>
      )}
      <p className="tube-by"><span>Plays on YouTube</span><a href={page} target="_blank" rel="noreferrer">Open there</a></p>
    </div>
  );
}
