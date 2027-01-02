"use client";
import { useEffect, useRef, useState } from "react";
import type { Tube } from "@/lib/card";
import { ALLOW, BUFFERING, clock, heard, listen, PLAYING, tell, tubeSrc } from "@/lib/tube";

/** The song the maker has picked, playing from just before its main line, which they can move. */
export default function SongPreview({ tube, autoplay, onMark, onRemove }: { tube: Tube; autoplay: boolean; onMark: (at: number) => void; onRemove: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [src] = useState(() => tubeSrc(tube.id, Math.max(0, (tube.at ?? 0) - 3), autoplay));
  const [live, setLive] = useState(false);
  const [lost, setLost] = useState(false);
  const time = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (autoplay) box.current?.scrollIntoView({ block: "center" }); }, [autoplay]);
  useEffect(() => {
    let state = -1;
    const hear = (e: MessageEvent) => {
      const h = heard(e, frame.current);
      if (!h) return;
      if (h.error) return setLost(true);
      if (typeof h.time === "number") time.current = h.time;
      if (typeof h.state === "number") state = h.state;
      setLive((was) => state === PLAYING || (was && state === BUFFERING));
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, []);
  const move = (at: number) => {
    const to = Math.max(0, Math.round(at * 10) / 10);
    onMark(to);
    tell(frame.current, "seekTo", Math.max(0, to - 3), true);
    tell(frame.current, "playVideo");
  };
  return (
    <div className="now" ref={box}>
      <iframe ref={frame} title={`${tube.title} on YouTube`} allow={ALLOW} referrerPolicy="strict-origin-when-cross-origin" src={src} onLoad={() => listen(frame.current)} />
      <div>
        <p className="now-name"><b>{tube.title}</b><span>{tube.from}</span></p>
        {lost ? <p className="problem" role="alert">This song can&apos;t play right now. Please pick another.</p> : <>
          <p>{tube.at === undefined ? "Play it, then tap the button when the main line begins." : <>The main line begins at <b>{clock(tube.at)}</b>, as the names appear.</>}</p>
          <div className="row">
            {tube.at !== undefined && <><button type="button" className="btn line small" onClick={() => move(tube.at!)}>Hear the main line</button>
              <button type="button" className="btn line small" aria-label="Start the main line 1 second earlier" onClick={() => move(tube.at! - 1)}>−1 sec</button><button type="button" className="btn line small" aria-label="Start the main line 1 second later" onClick={() => move(tube.at! + 1)}>+1 sec</button></>}
            {tube.at === undefined && <button type="button" className="btn line small" disabled={!live} onClick={() => onMark(Math.round(time.current * 10) / 10)}>Main line starts now</button>}
          </div>
        </>}
        <button type="button" className="drop-song" onClick={onRemove}>Remove this song</button>
      </div>
    </div>
  );
}
