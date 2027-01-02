"use client";
import { useMemo, useState } from "react";
import { FORMATS, type Card } from "@/lib/card";
import { timelineOf } from "@/lib/engine/film";
import type { Player, PlayerState } from "@/lib/player";
import { clock } from "@/lib/tube";
import SongSleeve from "./SongSleeve";
import Stage from "./Stage";

/** The finished film with its music, as it will be sent. A film song plays beside it, in step. */
export default function Screening({ card, ref }: { card: Card; ref: React.RefObject<Player | null> }) {
  const [st, setSt] = useState<PlayerState | null>(null);
  /** Counts showings with the film song; 0 while it is off. */
  const [show, setShow] = useState(0);
  const [song, setSong] = useState(false);
  const lead = useMemo(() => timelineOf(card).scenes[1].start, [card]);
  const f = FORMATS[card.format];
  const tube = card.song ? undefined : card.tube;
  const waiting = show > 0 && !st?.playing && !song;
  const on = !!st?.playing || show > 0;
  const toggle = () => {
    if (on) { ref.current?.pause(); setShow(0); setSong(false); }
    else if (tube) { ref.current?.unlock(); setShow(1); }
    else if (st?.ended) ref.current?.replay();
    else ref.current?.play();
  };
  return (
    <div className="screening" data-song={!!tube || undefined} style={{ "--ratio": f.w / f.h } as React.CSSProperties}>
      <div className="film">
        <Stage ref={ref} card={card} sound={!song} autoplay={!tube} onState={(s) => { setSt(s); if (s.ended) { setShow(0); setSong(false); } }} label={`The finished film for ${card.text.title}`} />
        <button type="button" className="film-go" data-on={on || undefined} disabled={!st?.ready} onClick={toggle} aria-label={on ? "Pause" : "Play"}>
          {waiting ? <span>Starting your song</span> : !on && <i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5.500v13l10.500-6.500z" fill="currentColor" /></svg></i>}
        </button>
      </div>
      <div className="film-bar"><input type="range" aria-label="Position in the film" disabled={show > 0} min={0} max={st?.duration || 1} step={0.05} value={st?.t ?? 0} onChange={(e) => ref.current?.seek(+e.target.value)} /><span>{clock(st?.t ?? 0)} / {clock(st?.duration ?? 0)}</span></div>
      {tube && <div className="beside">{show > 0 ? <SongSleeve key={show} tube={tube} auto lead={lead} go onPlay={setSong} onGone={() => setShow(0)} onStart={(late) => ref.current?.replay(late)} />
        : <p><small>Opens with</small><b>{tube.title}</b><span>Press play to hear them together</span></p>}</div>}
    </div>
  );
}
