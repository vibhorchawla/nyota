"use client";
import { useEffect, useRef, useState } from "react";
import type { Card } from "@/lib/card";
import { me, type Me } from "@/lib/account";
import { fileName, save, whatsapp } from "@/lib/invite";
import { remember } from "@/lib/mine";
import { publishCard } from "@/lib/upload";
import type { Owner } from "./Studio";

/** Send a finished card: as a link, or as a video. */
export default function SendPanel({ card, owner, onOwner, onBusy }: { card: Card; owner: Owner; onOwner: (o: Owner) => void; onBusy?: () => void }) {
  const stop = useRef<AbortController | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [made, setMade] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [guest, setGuest] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState<Me | null>(null);
  useEffect(() => () => stop.current?.abort(), []);
  useEffect(() => { let live = true; void me().then((m) => live && setUser(m)); return () => { live = false; }; }, []);
  const who = guest.trim();
  const url = owner ? `${location.origin}/c/${owner.id}${who ? `?to=${encodeURIComponent(who)}` : ""}` : "";
  const hello = `${who ? `Dear ${who}, ` : ""}${card.rsvp ? "you're invited!" : "this is for you."} Tap to open: ${url}`;

  const video = async () => {
    onBusy?.();
    setError("");
    setMade("");
    setProgress(0);
    const job = (stop.current = new AbortController());
    try {
      const { exportMp4 } = await import("@/lib/export");
      const r = await exportMp4(card, setProgress, job.signal);
      save(r.blob, fileName(card, "mp4"));
      setMade(`Saved: ${Math.round(r.seconds)} seconds, ${(r.blob.size / 1e6).toFixed(1)} MB.${r.silent ? " This browser couldn't add sound. Chrome or Edge can." : ""}`);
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
      const o = await publishCard(card, owner, poster);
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
    <div className="send-panel">
      {error && <p className="problem" role="alert">{error}</p>}
      <section>
        <h3>Send it as a link</h3>
        <p>{card.rsvp ? "It opens on their whole screen with your music. They can reply and get directions." : "It opens on their whole screen with your music, and they can write back."}</p>
        {owner && <>
          <a className="btn rani big" href={whatsapp(hello)} target="_blank" rel="noreferrer">Send on WhatsApp</a>
          <div className="link"><input readOnly aria-label="Card link" value={url} onFocus={(e) => e.target.select()} /><button type="button" className="btn line small" onClick={copy}>{copied ? "Copied" : "Copy link"}</button></div>
          <label>Who is it for? <small>(optional, shown on the cover)</small><input value={guest} maxLength={50} placeholder="The Sharma family" onChange={(e) => setGuest(e.target.value)} /></label>
          <a className="see-it" href={url} target="_blank" rel="noreferrer">Open it as they will</a>
        </>}
        {!saved && <button type="button" className={`btn ${owner ? "line small" : "rani big"}`} disabled={saving} onClick={publish}>{saving ? "Saving…" : owner ? "Save changes to this link" : "Get my link"}</button>}
        {!owner && <p className="note">Anyone with the link can open the card.</p>}
        {saved && <p className="done" role="status">Saved. Find it later, with any replies, in My cards{user ? "." : <> on this browser. <a href="/login" target="_blank" rel="noreferrer">Log in</a> to keep it on every device.</>}</p>}
      </section>
      <section>
        <h3>Or as a video</h3>
        <p>An MP4{card.music === "none" && !card.song && !card.voice ? "" : " with its music"}{card.tube && !card.song && " (our tune)"}, for WhatsApp Status and Reels.</p>
        {card.tube && !card.song && <p className="note">{card.tube.title} plays only in the link. For the video, add it from the music in WhatsApp Status or Instagram when you post.</p>}
        {progress === null ? <button type="button" className="btn line small" onClick={video}>Download the video</button>
          : <div className="making"><progress value={progress} aria-label="Making the video" /><span>{Math.round(progress * 100)}%</span><button type="button" className="btn line small" onClick={() => stop.current?.abort()}>Cancel</button></div>}
        {made && <p className="done" role="status">{made}</p>}
      </section>
    </div>
  );
}
