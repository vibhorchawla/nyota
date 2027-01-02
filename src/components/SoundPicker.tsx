"use client";
import { useEffect, useRef, useState } from "react";
import { MUSIC, type Card, type Music } from "@/lib/card";
import { tuneUrl } from "@/lib/audio/music";
import { soundsFor } from "@/lib/festivals";
import { TUNE_NAMES, TUNES } from "@/lib/sounds";
import OwnMusic from "./OwnMusic";

type Props = {
  card: Card;
  set: (patch: Partial<Card>) => void;
  /** Something here is about to play, so anything else should stop. */
  onHear?: () => void;
  /** Play the card itself from the start, where there is one on screen. */
  onWith?: () => void;
};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const Note = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v11.500" /><circle cx="6.500" cy="18" r="2.500" /><circle cx="16.500" cy="15.500" r="2.500" /></svg>;

/** The card's song: a tune of ours, or a song the maker adds. One tap picks it and plays it. */
export default function SoundPicker({ card, set, onHear, onWith }: Props) {
  const [playing, setPlaying] = useState<Music | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const suits = soundsFor(card);
  useEffect(() => () => audio.current?.pause(), []);

  const hush = () => { audio.current?.pause(); setPlaying(null); };
  const choose = (k: Music) => {
    const same = playing === k;
    hush();
    if (card.music !== k || card.song) set({ music: k, song: undefined, songAt: undefined, songName: undefined });
    if (k === "none" || same) return;
    onHear?.();
    const a = (audio.current ??= new Audio());
    a.src = tuneUrl(k);
    a.onended = () => setPlaying(null);
    setPlaying(k);
    a.play().catch(() => setPlaying((p) => (p === k ? null : p)));
  };
  const best = suits?.music ?? "none";
  const near = (TUNES.find(([, set]) => best in set)?.[1] ?? {}) as Partial<Record<Music, string>>;
  const few = [...new Set([best, card.music, ...(Object.keys(near) as Music[])])].filter((k) => k !== "none").slice(0, 6);
  const tile = (k: Music) => (
    <button key={k} type="button" className="tune" aria-pressed={!card.song && card.music === k} data-playing={playing === k || undefined} onClick={() => choose(k)}>
      <i aria-hidden="true">{k === "none" ? <svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" /></svg> : playing === k ? <span className="eq"><u /><u /><u /></span> : <svg viewBox="0 0 24 24"><path d="M8.500 5.500v13l10.500-6.500z" fill="currentColor" /></svg>}</i>
      <span><b>{TUNE_NAMES[k]}</b><small>{k === best && k !== "none" ? "Made for this day" : k === "none" ? "The card opens quietly" : cap(MUSIC[k])}</small></span>
    </button>
  );
  return (
    <div className="songs">
      <section className="add-song" data-on={card.song ? true : undefined}>
        <header><i aria-hidden="true"><Note /></i><div><h3>{card.song ? "Your song" : "Add your own song"}</h3><p>{card.song ? "It plays when they open the card." : "Pick a song file from your phone or computer. We find its main line and start it there."}</p></div></header>
        <OwnMusic card={card} set={set} onHear={() => { hush(); onHear?.(); }} onWith={onWith && (() => { hush(); onWith(); })} />
        {!card.song && !!suits?.songs.length && <p className="note">Popular on this day: {suits.songs.map((s) => s.title).join(", ")}.</p>}
      </section>
      <section>
        <h3>Or use one of ours</h3>
        <div className="tune-list">{(few.length ? few : (["raag", "piano", "santoor"] as Music[])).map(tile)}{tile("none")}</div>
        <details className="tunes">
          <summary>See all {Object.keys(MUSIC).length - 1} tunes</summary>
          {TUNES.filter(([, list]) => !("none" in list)).map(([name, list]) => <div key={name}><h4>{name}</h4><div className="tune-list">{(Object.keys(list) as Music[]).map(tile)}</div></div>)}
        </details>
      </section>
    </div>
  );
}
