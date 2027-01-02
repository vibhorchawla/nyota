"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { MUSIC, type Card, type Music, type Tube } from "@/lib/card";
import { tuneUrl } from "@/lib/audio/music";
import { soundsFor } from "@/lib/festivals";
import { isSolemn } from "@/lib/photos";
import { PUNJABI, SONGS, TUNE_NAMES, TUNES, type SongId } from "@/lib/sounds";
import OwnMusic from "./OwnMusic";
import SongPreview from "./SongPreview";

type Props = {
  card: Card;
  set: (patch: Partial<Card>) => void;
  /** Something here is about to play, so anything else should stop. */
  onHear?: () => void;
  /** Play the card itself from the start, where there is one on screen. */
  onWith?: () => void;
};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const PUNJABI_IDS = new Set([...PUNJABI].map((k) => SONGS[k as SongId].id));
const isPunjabi = (s: Tube) => PUNJABI_IDS.has(s.id);
const Note = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v11.500" /><circle cx="6.500" cy="18" r="2.500" /><circle cx="16.500" cy="15.500" r="2.500" /></svg>;

/** The card's song: a film song for the day, a song the maker adds, or a tune of ours. One tap picks it and plays it. */
export default function SoundPicker({ card, set, onHear, onWith }: Props) {
  const [playing, setPlaying] = useState<Music | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const suits = soundsFor(card);
  /** Counts taps on a film song, so each starts it afresh; a card that arrives with one waits. */
  const [taps, setTaps] = useState(0);
  useEffect(() => () => audio.current?.pause(), []);

  const hush = () => { audio.current?.pause(); setPlaying(null); };
  const choose = (k: Music) => {
    const same = playing === k;
    hush();
    if (card.music !== k || card.song || card.tube) set({ music: k, tube: undefined, song: undefined, songAt: undefined, songName: undefined });
    if (k === "none" || same) return;
    onHear?.();
    const a = (audio.current ??= new Audio());
    a.src = tuneUrl(k);
    a.onended = () => setPlaying(null);
    setPlaying(k);
    a.play().catch(() => setPlaying((p) => (p === k ? null : p)));
  };
  const sing = (s: Tube) => {
    hush();
    onHear?.();
    setTaps((n) => n + 1);
    // a main line that was moved by hand is kept
    if (card.tube?.id !== s.id || card.song) set({ tube: { ...s, opens: true }, song: undefined, songAt: undefined, songName: undefined });
  };
  const picked = card.song ? undefined : card.tube;
  // the player opens under the song that was tapped, so it is always in view
  const record = (s: Tube) => (
    <Fragment key={s.id}>
      <button type="button" className="tune record" aria-pressed={picked?.id === s.id} onClick={() => sing(s)}>
        <i aria-hidden="true"><Note /></i><span><b>{s.title}</b><small>{s.from}</small></span>
      </button>
      {picked?.id === s.id && <SongPreview key={taps} tube={picked} autoplay={taps > 0} onMark={(at) => set({ tube: { ...picked, at } })} onRemove={() => set({ tube: undefined })} />}
    </Fragment>
  );
  // only what suits the day, and the song already on the card if it came from elsewhere
  const suited = suits?.songs ?? [];
  const offered = picked && !suited.some((s) => s.id === picked.id) ? [picked, ...suited] : suited;
  const groups = [
    { name: "Bollywood songs", songs: offered.filter((s) => !isPunjabi(s)) },
    { name: "Punjabi songs", songs: offered.filter(isPunjabi) },
  ].filter((g) => g.songs.length);
  const best = suits?.music ?? "none";
  const near = (TUNES.find(([, set]) => best in set)?.[1] ?? {}) as Partial<Record<Music, string>>;
  const few = [...new Set([best, card.music, ...(Object.keys(near) as Music[])])].filter((k) => k !== "none").slice(0, 6);
  const tile = (k: Music) => (
    <button key={k} type="button" className="tune" aria-pressed={!card.song && !card.tube && card.music === k} data-playing={playing === k || undefined} onClick={() => choose(k)}>
      <i aria-hidden="true">{k === "none" ? <svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" /></svg> : playing === k ? <span className="eq"><u /><u /><u /></span> : <svg viewBox="0 0 24 24"><path d="M8.500 5.500v13l10.500-6.500z" fill="currentColor" /></svg>}</i>
      <span><b>{TUNE_NAMES[k]}</b><small>{k === best && k !== "none" ? "Made for this day" : k === "none" ? "The card opens quietly" : cap(MUSIC[k])}</small></span>
    </button>
  );
  return (
    <div className="songs">
      {!isSolemn(card) && !!groups.length && <section className="day-songs">
        <p className="note">Tap a song to hear its main line. It plays as your card opens.</p>
        {groups.map(({ name, songs }) => <div key={name}>
          <h3>{name}</h3>
          <div className="tune-list">{songs.map(record)}</div>
        </div>)}
        {card.tube && !card.song && <p className="note">It plays through YouTube, so its album cover shows in a small square on the card. YouTube may play an ad first. If the song can&apos;t start, your card opens with our tune.</p>}
      </section>}
      <section className="add-song" data-on={card.song ? true : undefined}>
        <header><i aria-hidden="true"><Note /></i><div><h3>{card.song ? "Your song" : groups.length ? "Or add your own song" : "Add your own song"}</h3><p>{card.song ? "It plays when they open the card." : "Pick a song file from your phone or computer. We find its main line and start it there."}</p></div></header>
        <OwnMusic card={card} set={(p) => set(p.song ? { ...p, tube: undefined } : p)} onHear={() => { hush(); onHear?.(); }} onWith={onWith && (() => { hush(); onWith(); })} />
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
