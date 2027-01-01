"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Player, PlayerState } from "@/lib/player";
import { templateById } from "@/lib/templates";
import Stage from "./Stage";
import Storyboard from "./Storyboard";
import { useNear } from "./useNear";

const SAMPLE = templateById("salt-air")!;

/** Template, plan, film: each shown with the real thing, for one sample card. */
export default function Steps() {
  const player = useRef<Player | null>(null);
  const [st, setSt] = useState<PlayerState | null>(null);
  const [sound, setSound] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const near = useNear(box, "25% 0px");
  const playing = !!st?.playing && !st.waiting;
  const { text } = SAMPLE.card;
  return (
    <ol className="steps">
      <li>
        <div className="step-words"><h3>You pick a card</h3><p>Fill in one short form. Photos are optional, and photos of the venue turn into a 3D flight.</p></div>
        <figure className="quote tilts">
          <blockquote>{text.title}</blockquote>
          <figcaption><span>{SAMPLE.name}</span><span>{text.date}</span><span>{text.venue}</span></figcaption>
        </figure>
      </li>
      <li>
        <div className="step-words"><h3>You approve the plan</h3><p>Every scene as a still, in order, so you can change it before it&apos;s made.</p></div>
        <Storyboard card={SAMPLE.card} only={4} />
      </li>
      <li>
        <div className="step-words">
          <h3>They open the film</h3><p>One link for everyone, with each guest&apos;s name on it. Or an MP4 for WhatsApp and Reels.</p>
          <Link className="btn line" href={`/demo/${SAMPLE.id}`}>Open it as a guest</Link>
        </div>
        <div className="film-box tilts" ref={box}>
          {near && <Stage ref={player} card={SAMPLE.card} width={540} autoplay={false} sound={sound} onState={setSt} label={`${text.title}: a sample card`} />}
          <button aria-label={playing ? "Pause the film" : "Play the film with music"} data-on={playing || undefined}
            onClick={() => { if (playing) return player.current?.pause(); setSound(true); if (!st?.t || st.ended || st.t < 9) player.current?.seek(0); player.current?.play(); }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? "M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" : "M8 5v14l11-7z"} /></svg>
          </button>
        </div>
      </li>
    </ol>
  );
}
