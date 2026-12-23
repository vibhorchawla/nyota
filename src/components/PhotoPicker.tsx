"use client";
import { useEffect, useRef, useState } from "react";
import type { Card } from "@/lib/card";
import { PHOTOS, shotOf, WORLD_PHOTOS, type PhotoId } from "@/lib/photos";

type Props = { title: string; card: Card; value?: string; own: string[]; onPick: (ref: string | undefined) => void; onFile: (f: File) => void; onClose: () => void };

/** Choose one picture: from the maker's own, a new upload, or the library. */
export default function PhotoPicker({ title, card, value, own, onPick, onFile, onClose }: Props) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => box.current?.showModal(), []);
  const [q, setQ] = useState("");
  const near = WORLD_PHOTOS[card.world];
  const ids = [...near, ...(Object.keys(PHOTOS) as PhotoId[]).filter((id) => !near.includes(id))]
    .filter((id) => q.toLowerCase().split(/\s+/).every((w) => `${PHOTOS[id].label} ${id}`.toLowerCase().includes(w)));
  const tile = (ref: string, label: string) => (
    <button key={ref} type="button" aria-pressed={ref === value} onClick={() => { onPick(ref); box.current?.close(); }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- small library copies and data URLs */}
      <img src={shotOf(ref).small} alt="" loading="lazy" /><span>{label}</span>
    </button>
  );
  return (
    <dialog ref={box} className="send-box picker" onClose={onClose} aria-labelledby="pick-title">
      <button className="x" aria-label="Close" onClick={() => box.current?.close()}>×</button>
      <h2 id="pick-title">{title}</h2>
      <div className="row">
        <label className="btn rani small"><input className="sr" type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) { onFile(f); box.current?.close(); } }} />Upload a photo</label>
        <button type="button" className="btn line small" onClick={() => { onPick(undefined); box.current?.close(); }}>Choose for me</button>
      </div>
      {own.length > 0 && <><h3>Your photos</h3><div className="tiles">{own.map((p, i) => tile(p, `Photo ${i + 1}`))}</div></>}
      <h3>Library</h3>
      <input type="search" aria-label="Search the library" placeholder="Search, e.g. rose, beach, lamp" value={q} onChange={(e) => setQ(e.target.value)} />
      {!ids.length && <p className="note">Nothing by that name. Try a simpler word, or upload your own.</p>}
      <div className="tiles">{ids.map((id) => tile(id, PHOTOS[id].label))}</div>
    </dialog>
  );
}
