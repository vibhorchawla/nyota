"use client";
import { useEffect, useRef, useState } from "react";
import type { Card } from "@/lib/card";
import { loudness } from "@/lib/audio/hook";
import { addSong, cutSong, openSong, originalOf } from "@/lib/media";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const BARS = 120;
const explain = (e: unknown) => (e instanceof Error && !/fetch|JSON|network/i.test(e.message) ? e.message : "That didn't work. Please try again.");

/** The maker's own recording: we find its best part, and they can move it. */
export default function OwnMusic({ card, set, onHear, onWith }: { card: Card; set: (patch: Partial<Card>) => void; onHear?: () => void; onWith?: () => void }) {
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const [shape, setShape] = useState<{ bars: number[]; long: number; of: string } | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const { song } = card;
  const kept = song ? originalOf(song) : null;
  const value = drag ?? (kept?.from ?? 0) + (card.songAt ?? 0);

  useEffect(() => {
    if (!song) return;
    let live = true;
    void (async () => {
      try {
        const buffer = originalOf(song)?.buffer ?? (await openSong(await (await fetch(song)).blob()));
        if (live) setShape({ bars: loudness(buffer.getChannelData(0), BARS), long: buffer.duration, of: song });
      } catch { /* the song still plays; only its picture is missing */ }
    })();
    return () => { live = false; };
  }, [song]);

  const job = async (label: string, run: () => Promise<Partial<Card>>) => {
    audio.current?.pause();
    setBusy(label);
    setProblem("");
    try { set(await run()); } catch (e) { setProblem(explain(e)); }
    setBusy("");
  };
  const settle = () => {
    if (drag === null) return;
    const to = drag;
    if (kept) void job("Trimming your song", () => cutSong(kept.buffer, to)).then(() => setDrag(null));
    else { set({ songAt: to }); setDrag(null); }
  };
  const listen = () => {
    const a = audio.current!;
    if (playing) return a.pause();
    onHear?.();
    a.currentTime = Math.max(0, (card.songAt ?? 0) - 2);
    void a.play().catch(() => setProblem("Your browser couldn't play that recording."));
  };
  return (
    <div className="own">
      <label className={`btn ${song ? "line small" : "rani"}`}>
        <input className="sr" type="file" accept="audio/*,.mp3,.m4a,.wav" disabled={!!busy} onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void job("Finding the best part", () => addSong(f));
        }} />{busy ? `${busy}…` : song ? "Change song" : "Choose a song"}
      </label>
      {song && <>
        <p><b>{card.songName || "Your music"}</b></p>
        {shape?.of === song && <div className="wave" data-busy={busy || undefined}>
          <svg viewBox={`0 0 ${BARS} 40`} preserveAspectRatio="none" aria-hidden="true">{shape.bars.map((v, i) => {
            const s = (i / BARS) * shape.long, lit = s >= value - shape.long / BARS && s < value + 30;
            return <rect key={i} x={i + 0.15} width={0.7} y={20 - Math.max(1, v * 19)} height={Math.max(2, v * 38)} data-lit={lit || undefined} />;
          })}</svg>
          <input type="range" aria-label="Where the main line begins" aria-valuetext={clock(value)} min={0} max={Math.max(1, Math.floor(shape.long - 5))} step={0.1} value={value} disabled={!!busy}
            onChange={(e) => setDrag(+e.target.value)} onPointerUp={settle} onKeyUp={settle} onBlur={settle} />
        </div>}
        <p className="note">The main line begins at <b>{clock(value)}</b> and lands as the names appear. Slide to move it.</p>
        <div className="row">
          <button type="button" className="btn line small" disabled={!!busy} onClick={listen}>{playing ? "Stop" : "Hear the main line"}</button>
          {onWith && <button type="button" className="btn line small" disabled={!!busy} onClick={() => { audio.current?.pause(); onWith(); }}>Play it with the card</button>}
        </div>
        <button type="button" className="drop-song" disabled={!!busy} onClick={() => { audio.current?.pause(); set({ song: undefined, songAt: undefined, songName: undefined }); }}>Remove this song</button>
        <audio ref={audio} src={song} preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      </>}
      {problem && <p className="problem" role="alert">{problem}</p>}
      <p className="note">MP3, M4A or WAV. Please use music you have the right to share.</p>
    </div>
  );
}
