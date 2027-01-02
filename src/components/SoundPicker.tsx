"use client";
import { useRef, useState } from "react";
import { MUSIC, type Card, type Music, type Tube } from "@/lib/card";
import { soundsFor } from "@/lib/festivals";
import { album } from "@/lib/photos";
import { SONGS, tubeId, TUNE_NAMES, TUNES } from "@/lib/sounds";
import { clock } from "@/lib/tube";
import OwnMusic from "./OwnMusic";
import TubePlayer from "./TubePlayer";

type Way = "tune" | "film" | "own";
const WAYS: [Way, string, string][] = [
  ["tune", "Our tune", "Made for this day, ready to use"],
  ["film", "Film song", "Its main line plays as the names appear"],
  ["own", "Your own music", "Upload a file and we find the best part"],
];
type Props = {
  card: Card;
  set: (patch: Partial<Card>) => void;
  /** Let the maker hear the card's sound; `again` starts the card over. */
  onHear: (again?: boolean) => void;
  onSong: (on: boolean, time: number) => void;
  /** There is a card on screen to play along with. */
  staged?: boolean;
};

/** What a card sounds like: our tune, the main line of a film song, or the maker's own music. */
export default function SoundPicker({ card, set, onHear, onSong, staged = false }: Props) {
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [want, setWant] = useState<Way | null>(null);
  const [live, setLive] = useState(false);
  const time = useRef(0);
  const own = useRef<Partial<Card>>({});
  const suits = soundsFor(card);
  const way: Way = card.song ? "own" : card.tube?.opens ? "film" : want ?? "tune";
  const quiet = card.tube && { ...card.tube, opens: undefined };

  const go = (w: Way) => {
    if (w === way) return;
    if (card.song) own.current = { song: card.song, songAt: card.songAt, songName: card.songName };
    setWant(w);
    // the one it came with, unless only another has its main line marked
    const first = (card.tube?.at !== undefined ? card.tube : suits?.songs.find((s) => s.at !== undefined)) ?? card.tube ?? suits?.songs[0];
    if (w === "film") set({ song: undefined, songAt: undefined, songName: undefined, ...(first && { tube: { ...first, opens: true } }) });
    else if (w === "own") set({ tube: quiet, ...own.current });
    else set({ song: undefined, songAt: undefined, songName: undefined, tube: quiet });
  };
  const tune = (k: Music, star = false) => (
    <button key={k} type="button" title={MUSIC[k]} aria-pressed={card.music === k} onClick={() => { set({ music: k }); onHear(); }}>{star ? `${TUNE_NAMES[k]}, made for this day` : TUNE_NAMES[k]}</button>
  );
  const pick = (s: Tube) => set({ tube: { ...s, opens: way === "film" || undefined } });
  const song = (s: Tube) => <button key={s.id} type="button" title={s.from} aria-pressed={card.tube?.id === s.id} onClick={() => pick(s)}>{s.title}</button>;
  const near = new Set(suits?.songs.map((s) => s.id));
  const add = async (e: React.FormEvent | React.MouseEvent) => {
    e.preventDefault();
    setProblem("");
    if (!tubeId(link)) return setProblem("Paste a link from the Share button on YouTube.");
    setBusy(true);
    try {
      const res = await fetch(`/api/song?link=${encodeURIComponent(link.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      pick(data);
      setLink("");
    } catch (x) {
      setProblem(x instanceof Error && !/fetch|JSON|network/i.test(x.message) ? x.message : "We couldn't check that link. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  const at = card.tube?.at;
  const mark = (s: number) => card.tube && set({ tube: { ...card.tube, at: Math.max(0, Math.round(s * 10) / 10) } });
  const songs = (
      <>
        {way !== "film" && <p className="note">Guests can play it after the card has opened.</p>}
        {card.tube && <div className="picked">
          <p><b>{card.tube.title}</b>{card.tube.from && `, ${card.tube.from}`}</p>
          <TubePlayer key={card.tube.id} tube={card.tube} shot={album(card).close} from={way === "film" ? Math.max(0, (at ?? 0) - 3) : 0}
            onTime={(t) => { time.current = t; }} onPlay={(on, t) => { setLive(on); onSong(on, t); }} />
          {way === "film" && <div className="mark">
            <p>{at === undefined ? "Play the song, then tap the button as its main line begins." : <>The main line begins at <b>{clock(at)}</b>. The names appear right then.</>}</p>
            <div className="row">
              <button type="button" className="btn line small" disabled={!live} onClick={() => mark(time.current)}>Main line starts now</button>
              {at !== undefined && <><button type="button" className="btn line small" onClick={() => mark(at - 1)}>1 sec earlier</button><button type="button" className="btn line small" onClick={() => mark(at + 1)}>1 sec later</button></>}
            </div>
          </div>}
          {way !== "film" && <button type="button" className="btn line small" onClick={() => set({ tube: undefined })}>Remove this song</button>}
        </div>}
        {!!suits?.songs.length && <div className="chips">{suits.songs.map(song)}</div>}
        <details className="tunes">
          <summary>{suits?.songs.length ? "More songs" : `Choose from ${Object.keys(SONGS).length} songs`}</summary>
          <div className="chips">{Object.values(SONGS).filter((s) => !near.has(s.id)).map(song)}</div>
        </details>
        <div className="paste">
          <input aria-label="YouTube link" placeholder="Or paste any YouTube link" value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void add(e as unknown as React.FormEvent); }} />
          <button type="button" className="btn line small" disabled={busy || !link.trim()} onClick={add}>{busy ? "Checking…" : "Add"}</button>
        </div>
        {problem && <p className="problem" role="alert">{problem}</p>}
        <p className="note">Film songs play in YouTube&apos;s player, shown in the card, and YouTube may show an ad first. {way === "film" ? "If it can't start at once, the card opens with our tune. " : ""}They aren&apos;t in the MP4: add the song in WhatsApp Status or Instagram when you post it.</p>
      </>
  );
  return (
    <>
      <fieldset>
        <legend>Music when the card opens</legend>
        <div className="ways">{WAYS.map(([k, name, line]) => <button key={k} type="button" aria-pressed={way === k} onClick={() => go(k)}><b>{name}</b><span>{line}</span></button>)}</div>
        {way === "tune" && <>
          {suits && <div className="chips">{tune(suits.music, true)}</div>}
          <p className="note">{card.music === "none" ? "This card opens without music." : `${MUSIC[card.music][0].toUpperCase()}${MUSIC[card.music].slice(1)}. Tap a tune to hear it.`}</p>
          <details className="tunes">
            <summary>All {Object.keys(MUSIC).length - 1} tunes</summary>
            {TUNES.map(([name, list]) => <div key={name}><h4>{name}</h4><div className="chips">{(Object.keys(list) as Music[]).map((k) => tune(k))}</div></div>)}
          </details>
        </>}
        {way === "own" && <OwnMusic card={card} set={set} onHear={staged ? () => onHear(true) : undefined} />}
      </fieldset>
      {way === "film" ? <fieldset><legend>Choose the song</legend>{songs}</fieldset>
        : <details className="tunes full"><summary>{card.tube ? `Full song inside the card: ${card.tube.title}` : "Add a full film song inside the card"}</summary>{songs}</details>}
    </>
  );
}
