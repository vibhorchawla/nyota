"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { Player, PlayerState } from "@/lib/player";
import { album } from "@/lib/photos";
import { templateById } from "@/lib/templates";
import Stage from "./Stage";
import Thumb from "./Thumb";

const TRY = [
  ["Emerald wedding", "Wedding invitation for Priya and Rohan, 14 February 2027 at Taj Lawns, Hyderabad. Emerald and gold, palace doors."],
  ["Fifth birthday", "Myra is turning 5 on 20 March, 4 pm at Jumping Jacks. Balloons and lots of confetti."],
  ["Diwali wishes", "Happy Diwali from the Sharma family. Deep purple, diyas, santoor music."],
];
const DECK = ["rang-mahal", "balloon-room", "noor", "gulaal", "diwali-soiree", "rose-gate"].map((id) => templateById(id)!);
const HEROES = DECK.map((t) => album(t.card).hero);

export default function Hero() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [at, setAt] = useState(0);
  const [st, setSt] = useState<PlayerState | null>(null);
  const player = useRef<Player | null>(null);
  const n = DECK.length;
  const move = (to: number) => {
    setSt(null);
    setAt((to + n) % n);
  };
  const go = () => router.push(prompt.trim() ? `/create?prompt=${encodeURIComponent(prompt.trim())}` : "/create");
  const opened = !!st && !st.waiting;
  return (
    <section className="hero">
      {HEROES.map((h, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- already sized for this use
        <img key={h.key} className="hero-bg" src={h.small} alt="" data-on={i === at || undefined} loading={i ? "lazy" : "eager"} />
      ))}
      <div className="hero-in">
        <div className="pitch">
          <h1>An invitation worth opening</h1>
          <p className="lead">Tap the seal and the doors swing wide. Every card is a film of real photographs, yours or ours, with your names in gold and music to match.</p>
          <form className="ask" onSubmit={(e) => { e.preventDefault(); go(); }}>
            <label htmlFor="ask">Describe your card</label>
            <textarea id="ask" rows={2} maxLength={2000} value={prompt} onChange={(e) => setPrompt(e.target.value)}
              placeholder="Who is it for, what's the occasion, when and where?"
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(); } }} />
            <button className="btn rani">Make my card</button>
          </form>
          <div className="tries"><span>Try</span>{TRY.map(([name, text]) => <button key={name} type="button" onClick={() => setPrompt(text)}>{name}</button>)}</div>
        </div>
        <div className="deck-box" role="group" aria-label="Sample cards">
          <div className="deck">
            {DECK.map((t, i) => {
              let d = (i - at + n) % n;
              if (d > n / 2) d -= n;
              const mid = d === 0;
              return (
                <button key={t.id} className="deck-card" style={{ "--d": d, "--far": Math.abs(d) } as React.CSSProperties} data-mid={mid || undefined} data-off={Math.abs(d) > 1 || undefined} tabIndex={Math.abs(d) > 1 ? -1 : 0}
                  aria-label={mid ? (opened ? `${t.name}, open. Play it again` : `Open ${t.name}`) : `Show ${t.name}`}
                  onClick={() => { if (!mid) move(i); else if (opened) player.current?.replay(); else player.current?.open(); }}>
                  <Thumb id={t.id} card={t.card} width={360} play="never" closed />
                  {mid && <Stage ref={player} card={t.card} width={660} front gate onState={setSt} label={`${t.card.occasion} card: ${t.card.text.title}`} />}
                </button>
              );
            })}
          </div>
          <div className="deck-bar">
            <button aria-label="Previous card" onClick={() => move(at - 1)}><svg viewBox="0 0 24 24"><path d="m14.500 5-7 7 7 7" /></svg></button>
            {opened ? <Link href={`/demo/${DECK[at].id}`}>See it full screen</Link> : <p>Tap the card to open it</p>}
            <button aria-label="Next card" onClick={() => move(at + 1)}><svg viewBox="0 0 24 24"><path d="m9.500 5 7 7-7 7" /></svg></button>
          </div>
        </div>
      </div>
    </section>
  );
}
