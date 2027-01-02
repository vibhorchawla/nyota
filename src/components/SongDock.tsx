"use client";
import { useEffect, useRef, useState } from "react";
import type { Tube } from "@/lib/card";
import { ALLOW, BUFFERING, heard, LINE, listen, OVER, PAUSED, PLAYING, tell, tubeSrc } from "@/lib/tube";

type Props = {
  tube: Tube;
  /** Seconds between the tap and the names. */
  lead: number;
  /** The guest has tapped the card. */
  go: boolean;
  /** Open the card, this many seconds into its opening. */
  onStart: (late: number) => void;
  onPlay: (on: boolean) => void;
  /** The line is over, or the guest has closed it. */
  onGone: () => void;
};
/** How long a guest waits for the song (an ad may come first) before the card opens without it. */
const PATIENCE = 3500;

/**
 * The main line of a film song as the card opens. YouTube's player stays in plain sight, as
 * its rules ask, and the card takes its time from the song so the names arrive on the line.
 */
export default function SongDock({ tube, lead, go, onStart, onPlay, onGone }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const at = tube.at ?? 0, start = Math.max(0, at - lead);
  const [src] = useState(() => tubeSrc(tube.id, start, false));
  const calls = useRef({ onStart, onPlay, onGone });
  useEffect(() => { calls.current = { onStart, onPlay, onGone }; });
  const begun = useRef(false);
  const sung = useRef(false);

  useEffect(() => {
    let was = false, state = -1, time = -1, timer: ReturnType<typeof setTimeout> | undefined, stuck: ReturnType<typeof setTimeout> | undefined;
    const end = () => {
      tell(frame.current, "pauseVideo");
      if (!begun.current) { begun.current = true; calls.current.onStart(0); }
      calls.current.onGone();
    };
    const hear = (e: MessageEvent) => {
      const h = heard(e, frame.current);
      if (!h) return;
      if (h.error) return end();
      if (typeof h.state === "number") {
        state = h.state;
        // a connection that gives out halfway shouldn't leave a dead player on the card
        if (state === PLAYING || state === PAUSED) { clearTimeout(stuck); stuck = undefined; }
        else if (sung.current) stuck ??= setTimeout(end, 5000);
      }
      if (typeof h.time === "number") time = h.time;
      // an ad has its own clock, so only the song's own time counts
      const now = (state === PLAYING || (was && state === BUFFERING)) && time > Math.floor(start) + 0.02;
      if (now !== was) calls.current.onPlay((was = now));
      if (now) sung.current = true;
      if (now && !begun.current && typeof h.time === "number") {
        begun.current = true;
        const early = start - time;
        timer = setTimeout(() => calls.current.onStart(Math.min(lead, Math.max(0, -early))), Math.max(30, early * 1000));
      }
      if (sung.current && (state === OVER || time >= at + LINE)) end();
    };
    const away = () => { if (document.hidden) tell(frame.current, "pauseVideo"); };
    addEventListener("message", hear);
    document.addEventListener("visibilitychange", away);
    return () => {
      clearTimeout(timer);
      clearTimeout(stuck);
      removeEventListener("message", hear);
      document.removeEventListener("visibilitychange", away);
      if (was) calls.current.onPlay(false);
    };
  }, [at, start, lead]);

  useEffect(() => {
    if (!go) return;
    if (!begun.current) tell(frame.current, "playVideo");
    const open = setTimeout(() => { if (!begun.current) { begun.current = true; calls.current.onStart(0); } }, PATIENCE);
    // a phone may refuse to start it: leave YouTube's own button there a while, then clear the view
    const leave = setTimeout(() => { if (!sung.current) calls.current.onGone(); }, 45_000);
    return () => { clearTimeout(open); clearTimeout(leave); };
  }, [go]);

  return (
    <aside className="dock" aria-label={`Song: ${tube.title}`}>
      <p><span><b>{tube.title}</b>{tube.from && tube.from !== tube.title && <small>{tube.from}</small>}</span>
        {go && <button type="button" onClick={() => { tell(frame.current, "pauseVideo"); onGone(); }}>Close song</button>}</p>
      <iframe ref={frame} title={`${tube.title} on YouTube`} allow={ALLOW} allowFullScreen referrerPolicy="strict-origin-when-cross-origin" src={src} onLoad={() => listen(frame.current)} />
    </aside>
  );
}
