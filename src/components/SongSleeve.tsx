"use client";
import { useEffect, useRef, useState } from "react";
import type { Tube } from "@/lib/card";
import { ALLOW, BUFFERING, heard, LINE, listen, OVER, PAUSED, PLAYING, tell, tubeSrc } from "@/lib/tube";

type Props = {
  tube: Tube;
  /** Sit in the top corner, on cards whose names are low. */
  high?: boolean;
  /** Sit at the bottom right of a wide screen. */
  right?: boolean;
  /** Start by itself, for a maker who has already pressed play. */
  auto?: boolean;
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
 * its rules ask: a small square with the album's cover, like a record sleeve. The card takes its time from the song so the names arrive on the line.
 */
export default function SongSleeve({ tube, high = false, right = false, auto = false, lead, go, onStart, onPlay, onGone }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const at = tube.at ?? 0, start = Math.max(0, at - lead);
  const [src] = useState(() => tubeSrc(tube.id, start, auto));
  const calls = useRef({ go, onStart, onPlay, onGone });
  useEffect(() => { calls.current = { go, onStart, onPlay, onGone }; });
  const begun = useRef(false);
  const sung = useRef(false);

  useEffect(() => {
    let was = false, state = -1, time = -1, timer: ReturnType<typeof setTimeout> | undefined, stuck: ReturnType<typeof setTimeout> | undefined;
    const end = () => {
      tell(frame.current, "pauseVideo");
      // a song that fails before the tap just leaves: the card still waits for its guest
      if (!begun.current && calls.current.go) { begun.current = true; calls.current.onStart(0); }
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
    const open = setTimeout(() => { if (!begun.current) { begun.current = true; calls.current.onStart(0); } }, auto ? PATIENCE * 2 : PATIENCE);
    // a phone may refuse to start it: leave YouTube's own button there a while, then clear the view
    const leave = setTimeout(() => { if (!sung.current) calls.current.onGone(); }, 45_000);
    return () => { clearTimeout(open); clearTimeout(leave); };
  }, [go, auto]);

  return (
    <aside className="sleeve" data-on={go || undefined} data-high={high || undefined} data-right={right || undefined} aria-label={`Song: ${tube.title}`}>
      <iframe ref={frame} title={`${tube.title} on YouTube`} tabIndex={go ? undefined : -1} allow={ALLOW} referrerPolicy="strict-origin-when-cross-origin" src={src} onLoad={() => listen(frame.current)} />
      <button type="button" tabIndex={go ? undefined : -1} onClick={() => { tell(frame.current, "pauseVideo"); onGone(); }}>Close song</button>
    </aside>
  );
}
