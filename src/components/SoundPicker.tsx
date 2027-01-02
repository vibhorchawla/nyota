"use client";
import { useState } from "react";
import { MUSIC, type Card, type Music, type Tube } from "@/lib/card";
import { soundsFor } from "@/lib/festivals";
import { album } from "@/lib/photos";
import { SONGS, tubeId, TUNE_NAMES, TUNES } from "@/lib/sounds";
import TubePlayer from "./TubePlayer";

/** The card's music, and the song its guests can play. */
export default function SoundPicker({ card, set, onHear, onSong }: { card: Card; set: (patch: Partial<Card>) => void; onHear: () => void; onSong: (on: boolean) => void }) {
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const suits = soundsFor(card);
  const tune = (k: Music, star = false) => (
    <button key={k} type="button" title={MUSIC[k]} aria-pressed={!card.song && card.music === k} onClick={() => { set({ music: k, song: undefined }); onHear(); }}>{star ? `${TUNE_NAMES[k]}, made for this day` : TUNE_NAMES[k]}</button>
  );
  const song = (s: Tube) => <button key={s.id} type="button" title={s.from} aria-pressed={card.tube?.id === s.id} onClick={() => set({ tube: s })}>{s.title}</button>;
  const near = new Set(suits?.songs.map((s) => s.id));
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setProblem("");
    if (!tubeId(link)) return setProblem("Paste a link from the Share button on YouTube.");
    setBusy(true);
    try {
      const res = await fetch(`/api/song?link=${encodeURIComponent(link.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      set({ tube: data });
      setLink("");
    } catch (x) {
      setProblem(x instanceof Error && !/fetch|JSON|network/i.test(x.message) ? x.message : "We couldn't check that link. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <fieldset>
        <legend>Music when the card opens</legend>
        {suits && <div className="chips">{tune(suits.music, true)}</div>}
        <p className="note">{card.song ? "Your own song is playing instead. Pick a tune to go back to ours." : card.music === "none" ? "This card opens without music." : `${MUSIC[card.music][0].toUpperCase()}${MUSIC[card.music].slice(1)}. Tap a tune to hear it.`}</p>
        <details className="tunes">
          <summary>All {Object.keys(MUSIC).length - 1} tunes</summary>
          {TUNES.map(([name, set]) => <div key={name}><h4>{name}</h4><div className="chips">{(Object.keys(set) as Music[]).map((k) => tune(k))}</div></div>)}
        </details>
      </fieldset>
      <fieldset>
        <legend>A film song guests can play</legend>
        {card.tube && <div className="picked">
          <p><b>{card.tube.title}</b>{card.tube.from && `, ${card.tube.from}`}</p>
          <TubePlayer key={card.tube.id} tube={card.tube} shot={album(card).close} onPlay={onSong} />
          <button type="button" className="btn line small" onClick={() => set({ tube: undefined })}>Remove this song</button>
        </div>}
        {!!suits?.songs.length && <div className="chips">{suits.songs.map(song)}</div>}
        <details className="tunes">
          <summary>{suits?.songs.length ? "More songs" : `Choose from ${Object.keys(SONGS).length} songs`}</summary>
          <div className="chips">{Object.values(SONGS).filter((s) => !near.has(s.id)).map(song)}</div>
        </details>
        <form className="paste" onSubmit={add}>
          <input aria-label="YouTube link" placeholder="Or paste any YouTube link" value={link} onChange={(e) => setLink(e.target.value)} />
          <button className="btn line small" disabled={busy || !link.trim()}>{busy ? "Checking…" : "Add"}</button>
        </form>
        {problem && <p className="problem" role="alert">{problem}</p>}
        <p className="note">It plays from YouTube inside the card, so YouTube may show an ad first. It isn&apos;t part of the MP4: to send a video with a film song, add the song in WhatsApp Status or Instagram.</p>
      </fieldset>
    </>
  );
}
