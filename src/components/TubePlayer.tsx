"use client";
import { useEffect, useRef, useState } from "react";
import type { Tube } from "@/lib/card";
import type { Shot } from "@/lib/photos";
import { ALLOW, BUFFERING, heard, listen, PLAYING, tell, tubeSrc } from "@/lib/tube";

type Props = {
  tube: Tube;
  shot?: Shot;
  muted?: boolean;
  /** Seconds to start from. */
  from?: number;
  /** Started or stopped, and where in the song. */
  onPlay?: (on: boolean, time: number) => void;
  onTime?: (time: number) => void;
};

/**
 * A song in YouTube's own player. Until someone taps, this is only a photograph with a
 * button: nothing is asked of YouTube. It stops when it is scrolled out of sight.
 */
export default function TubePlayer({ tube, shot, muted = false, from = 0, onPlay, onTime }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [src, setSrc] = useState("");
  const [lost, setLost] = useState(false);
  const calls = useRef({ onPlay, onTime });
  useEffect(() => { calls.current = { onPlay, onTime }; });
  const page = `https://www.youtube.com/watch?v=${tube.id}`;
  const on = !!src;

  useEffect(() => {
    if (!on) return;
    let was = false, at = 0, state = -1;
    const hear = (e: MessageEvent) => {
      const h = heard(e, frame.current);
      if (!h) return;
      if (h.error) {
        setLost(true);
        setSrc("");
        return;
      }
      if (typeof h.time === "number") calls.current.onTime?.((at = h.time));
      if (typeof h.state === "number") state = h.state;
      const now = state === PLAYING || (was && state === BUFFERING);
      if (now !== was) calls.current.onPlay?.((was = now), at);
    };
    addEventListener("message", hear);
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) tell(frame.current, "pauseVideo"); }, { threshold: 0.35 });
    io.observe(box.current!);
    return () => {
      removeEventListener("message", hear);
      io.disconnect();
      if (was) calls.current.onPlay?.(false, at);
    };
  }, [on]);
  useEffect(() => { if (muted) tell(frame.current, "pauseVideo"); }, [muted]);
  useEffect(() => { tell(frame.current, "seekTo", from, true); }, [from]);

  return (
    <div className="tube" ref={box}>
      {on ? (
        <iframe ref={frame} title={`${tube.title} on YouTube`} allow={ALLOW} allowFullScreen referrerPolicy="strict-origin-when-cross-origin" src={src} onLoad={() => listen(frame.current)} />
      ) : lost ? (
        <p className="tube-lost">This song can&apos;t play here. <a href={page} target="_blank" rel="noreferrer">Open it on YouTube</a></p>
      ) : (
        <button type="button" onClick={() => setSrc(tubeSrc(tube.id, from, true))} aria-label={`Play ${tube.title} on YouTube`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- may be a data URL; library files are already sized */}
          {shot && <img src={shot.src} alt="" loading="lazy" decoding="async" style={{ objectPosition: `${shot.fx * 100}% ${shot.fy * 100}%` }} />}
          <span className="tube-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5.500v13l10.500-6.500z" fill="currentColor" /></svg></span>
        </button>
      )}
      <p className="tube-by"><span>Plays on YouTube</span><a href={page} target="_blank" rel="noreferrer">Open there</a></p>
    </div>
  );
}
