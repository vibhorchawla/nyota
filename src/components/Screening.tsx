"use client";
import { useState, type Ref } from "react";
import { FORMATS, type Card } from "@/lib/card";
import type { Player, PlayerState } from "@/lib/player";
import Stage from "./Stage";

const at = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** The finished film with its music, as it will be sent. */
export default function Screening({ card, ref }: { card: Card; ref: React.RefObject<Player | null> & Ref<Player | null> }) {
  const [st, setSt] = useState<PlayerState | null>(null);
  const f = FORMATS[card.format];
  const on = !!st?.playing;
  const toggle = () => (on ? ref.current?.pause() : st?.ended ? ref.current?.replay() : ref.current?.play());
  return (
    <div className="screening" style={{ "--ratio": f.w / f.h } as React.CSSProperties}>
      <div className="film">
        <Stage ref={ref} card={card} sound onState={setSt} label={`The finished film for ${card.text.title}`} />
        <button type="button" className="film-go" data-on={on || undefined} disabled={!st?.ready} onClick={toggle} aria-label={on ? "Pause" : "Play"}>
          {!on && <i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5.500v13l10.500-6.500z" fill="currentColor" /></svg></i>}
        </button>
      </div>
      <div className="film-bar"><input type="range" aria-label="Position in the film" min={0} max={st?.duration || 1} step={0.05} value={st?.t ?? 0} onChange={(e) => ref.current?.seek(+e.target.value)} /><span>{at(st?.t ?? 0)} / {at(st?.duration ?? 0)}</span></div>
    </div>
  );
}
