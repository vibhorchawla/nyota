"use client";
import { useEffect, useRef, useState } from "react";
import type { Card } from "@/lib/card";
import { fileName, save, whatsapp } from "@/lib/invite";
import { remember } from "@/lib/mine";
import type { Owner } from "./Studio";

export default function SendDialog({ card, owner, onOwner, onClose }: { card: Card; owner: Owner; onOwner: (o: Owner) => void; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const stop = useRef<AbortController | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [made, setMade] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [guest, setGuest] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    box.current?.showModal();
    return () => stop.current?.abort();
  }, []);
  const who = guest.trim();
  const url = owner ? `${location.origin}/c/${owner.id}${who ? `?to=${encodeURIComponent(who)}` : ""}` : "";
  const hello = `${who ? `Dear ${who}, ` : ""}${card.rsvp ? "you're invited!" : "this is for you."} Tap to open: ${url}`;

  const video = async () => {
    setError("");
    setMade("");
    setProgress(0);
    const job = (stop.current = new AbortController());
    try {
      const { exportMp4 } = await import("@/lib/export");
      const r = await exportMp4(card, setProgress, job.signal);
      save(r.blob, fileName(card, "mp4"));
      setMade(`Saved: ${r.width} × ${r.height}, ${Math.round(r.seconds)} seconds, ${(r.blob.size / 1e6).toFixed(1)} MB.${r.silent ? " This browser couldn't add sound. Chrome or Edge can." : ""}`);
    } catch (e) {
      if (!job.signal.aborted) setError(e instanceof Error ? e.message : "The video couldn't be made.");
    } finally {
      setProgress(null);
    }
  };
  const publish = async () => {
    setSaving(true);
    setError("");
    try {
      const { linkPoster } = await import("@/lib/stills");
      const poster = await linkPoster(card).catch(() => undefined);
      const res = await fetch(owner ? `/api/cards/${owner.id}` : "/api/cards", {
        method: owner ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", ...(owner && { "x-owner-key": owner.key }) },
        body: JSON.stringify({ card, poster }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const o = owner ?? { id: data.id as string, key: data.key as string };
      remember({ ...o, at: Date.now(), card });
      onOwner(o);
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error && !/fetch|JSON|network/i.test(e.message) ? e.message : "The card couldn't be saved. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };
  const copy = async () => {
    await navigator.clipboard.writeText(url).then(() => setCopied(true), () => setError("Copying was blocked. Select the link and copy it."));
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <dialog ref={box} className="send-box" onClose={onClose} aria-labelledby="send-title">
      <button className="x" aria-label="Close" onClick={() => box.current?.close()}>×</button>
      <h2 id="send-title">Send your card</h2>
      {error && <p className="problem" role="alert">{error}</p>}
      <section>
        <h3>As a link</h3>
        <p>{card.rsvp ? "Guests tap to open it, scratch for the date, reply, get directions and save the date." : "They tap to open it and can write back to you."}</p>
        {owner && <>
          <label>Address it to someone <small>(optional)</small><input value={guest} maxLength={50} placeholder="The Sharma family" onChange={(e) => setGuest(e.target.value)} /></label>
          <div className="link"><input readOnly aria-label="Card link" value={url} onFocus={(e) => e.target.select()} /><button className="btn line small" onClick={copy}>{copied ? "Copied" : "Copy"}</button></div>
          <div className="row"><a className="btn rani small" href={whatsapp(hello)} target="_blank" rel="noreferrer">Share on WhatsApp</a><a className="btn line small" href={url} target="_blank" rel="noreferrer">Open it</a></div>
        </>}
        {!saved && <button className={`btn small ${owner ? "line" : "rani"}`} disabled={saving} onClick={publish}>{saving ? "Saving…" : owner ? "Save changes to this link" : "Create the link"}</button>}
        {!owner && <p className="note">Anyone with the link can open the card.</p>}
        {saved && <p className="done" role="status">Saved. Find it later, with any replies, in My cards on this browser.</p>}
      </section>
      <section>
        <h3>As a video</h3>
        <p>An MP4 with sound for WhatsApp, Status and Reels. It&apos;s made on your device.</p>
        {progress === null ? <button className="btn line small" onClick={video}>Download MP4</button>
          : <div className="making"><progress value={progress} aria-label="Making the video" /><span>{Math.round(progress * 100)}%</span><button className="btn line small" onClick={() => stop.current?.abort()}>Cancel</button></div>}
        {made && <p className="done" role="status">{made}</p>}
      </section>
    </dialog>
  );
}
