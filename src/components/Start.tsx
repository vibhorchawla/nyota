"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { lightCard, MOMENTS, MAX_PHOTOS, TEXT_LIMITS, type Card, type PlaceShot } from "@/lib/card";
import { revise } from "@/lib/composer";
import { fill, nameFor, type Facts } from "@/lib/fill";
import { shrinkImage } from "@/lib/media";
import { loadDraft } from "@/lib/mine";
import { tuneUrl } from "@/lib/audio/music";
import { dressed, festivalById } from "@/lib/festivals";
import { templateById, type Template } from "@/lib/templates";
import { WAYS } from "@/lib/ways";
import Finder, { FIRST } from "./Finder";
import Logo from "./Logo";
import SoundPicker from "./SoundPicker";
import Storyboard from "./Storyboard";
import Studio from "./Studio";
import Thumb from "./Thumb";
import { MomentLoop } from "./Flight";
import VenuePhotos from "./VenuePhotos";

type Step = "template" | "details" | "plan" | "studio";
const STEPS: [Step, string][] = [["template", "Card"], ["details", "Details"], ["plan", "Plan"], ["studio", "Studio"]];
const BLANK: Facts = { about: "", names: "", date: "", time: "", venue: "", address: "" };
const BOXES: [keyof Facts, string, string][] = [
  ["names", "Names", "Priya and Rohan"], ["date", "Date", "14 February 2027"], ["time", "Time", "7 pm onwards"], ["venue", "Venue", "Taj Lawns"], ["address", "Area or city", "Banjara Hills, Hyderabad"],
];

const post = async (body: object) => {
  const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error("no answer");
  return res.json() as Promise<{ card: Card; note: string; by: string }>;
};

/** From a template to an approved plan: pick a card, add the details, see every scene, then the studio. */
export default function Start() {
  const [step, setStep] = useState<Step>("template");
  const [facts, setFacts] = useState<Facts>(BLANK);
  const [photos, setPhotos] = useState<string[]>([]);
  const [find, setFind] = useState(FIRST);
  const [template, setTemplate] = useState<Template | null>(null);
  const [place, setPlace] = useState<PlaceShot[]>([]);
  const [sound, setSound] = useState<Partial<Card>>({});
  const heard = useRef<HTMLAudioElement>(null);
  const [card, setCard] = useState<Card | null>(null);
  const [past, setPast] = useState<Card[]>([]);
  const [ask, setAsk] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const [draft, setDraft] = useState(false);
  const top = useRef<HTMLHeadingElement>(null);

  const go = (s: Step) => {
    setStep(s);
    heard.current?.pause();
    setProblem("");
    scrollTo({ top: 0, behavior: "instant" });
    setTimeout(() => top.current?.focus({ preventScroll: true }));
  };
  useEffect(() => {
    const id = setTimeout(() => {
      const q = new URLSearchParams(location.search);
      const own = templateById(q.get("template"));
      const t = own && dressed(own, festivalById(q.get("for")));
      const want = q.get("q")?.slice(0, 80);
      if (want) setFind({ ...FIRST, q: want });
      setDraft(!!loadDraft());
      if (t) {
        setTemplate(t);
        setStep("details");
      }
    });
    return () => clearTimeout(id);
  }, []);

  if (step === "studio" && card) return <Studio first={card} />;

  const put = (k: keyof Facts, v: string) => setFacts((f) => ({ ...f, [k]: v }));
  const use = (t: Template) => {
    setTemplate(t);
    setSound({});
    go("details");
  };
  const choose = (c: Card) => {
    setCard(c);
    setPast([]);
    setNote("");
    go("plan");
  };
  const change = async (say: string) => {
    if (!card || say.trim().length < 2) return;
    setBusy("Changing the plan");
    let next: Card;
    let word: string;
    try {
      const data = await post({ prompt: say, card: lightCard(card) });
      next = data.card;
      word = data.note;
    } catch {
      const r = revise(card, say);
      next = r.card;
      word = r.changed.length ? `Updated: ${r.changed.join(", ")}.` : "We couldn't match that to a change. Try naming a colour, a place or a material.";
    }
    setPast((p) => [...p, card]);
    setCard({ ...next, photos: card.photos, place: card.place, song: card.song, songAt: card.songAt, songName: card.songName, ...(card.tube?.opens && { tube: card.tube }) });
    setNote(word);
    setAsk("");
    setBusy("");
  };
  const addPhotos = async (files: File[]) => {
    setBusy("Adding your photos");
    setProblem("");
    try {
      const got = await Promise.all(files.slice(0, MAX_PHOTOS - photos.length).map((f) => shrinkImage(f)));
      setPhotos((p) => [...p, ...got]);
    } catch {
      setProblem("One of those files couldn't be opened as a picture. Please try another.");
    }
    setBusy("");
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!template) return;
    if (nameFor(template).needed && !facts.names.trim()) return setProblem("Add the name first, so your card doesn't go out with ours.");
    choose({ ...fill(template, facts, photos, template.card.rsvp ? place : []), ...sound });
  };
  const at = STEPS.findIndex(([s]) => s === step);
  const dressedUp = template && { ...template.card, ...sound };
  const form = (
    <form className="brief" onSubmit={submit}>
      <div className="boxes">
        {BOXES.map(([k, label, hint]) => (
          <label key={k}>
            <span>{template && k === "names" ? nameFor(template).label : label}</span>
            <input value={facts[k]} maxLength={k === "names" ? 48 : 60} placeholder={template && k === "names" ? nameFor(template).hint : hint} onChange={(e) => put(k, e.target.value)} />
          </label>
        ))}
      </div>
      <label className="tell">
        <span>Your message (optional)</span>
        <textarea className="box" rows={3} maxLength={TEXT_LIMITS.message} value={facts.about} onChange={(e) => put("about", e.target.value)}
          placeholder={template ? fill(template, facts, []).text.message : ""} />
      </label>
      <fieldset>
      <legend>Photos of you</legend>
      <div className="add">
        {photos.map((p, i) => (
          <figure key={i}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a data URL from this device */}
            <img src={p} alt={`Photo ${i + 1}`} />
            <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => setPhotos(photos.filter((_, j) => j !== i))}>×</button>
          </figure>
        ))}
        {photos.length < MAX_PHOTOS && (
          <label className="drop">
            <input type="file" accept="image/*" multiple disabled={!!busy} onChange={(e) => {
              const list = [...(e.target.files ?? [])];
              e.target.value = "";
              if (list.length) void addPhotos(list);
            }} />
            <span>Add photos</span>
          </label>
        )}
        <p className="note">Optional, up to {MAX_PHOTOS}. Leave it empty and we&apos;ll pick real photographs that suit your day.</p>
      </div>
      </fieldset>
      {template?.card.rsvp && (
        <details className="extra" open={place.length > 0 || undefined}>
          <summary><b>Want your venue in 3D too?</b><span>Add photos of the place and guests fly through it. Skip this for a simple card.</span></summary>
          <VenuePhotos card={{ ...template.card, text: fill(template, facts, []).text }} place={place} onChange={setPlace} />
        </details>
      )}
      {template && <details className="extra music" open>
        <summary><b>Choose the music</b><span>{dressedUp!.song ? `Your own music: ${dressedUp!.songName || "added"}` : dressedUp!.tube?.opens ? `Opens with the main line of ${dressedUp!.tube.title}` : "Opens with our tune. Use a film song or your own music instead."}</span></summary>
        <SoundPicker key={`${template.id} ${template.for ?? ""}`} card={dressedUp!} set={(p) => { heard.current?.pause(); setSound((s) => ({ ...s, ...p })); }}
          onHear={() => setTimeout(() => void heard.current?.play().catch(() => {}))} onSong={(on) => { if (on) heard.current?.pause(); }} />
        {dressedUp!.music !== "none" && <audio ref={heard} src={tuneUrl(dressedUp!.music)} preload="none" />}
      </details>}
      {problem && <p className="problem" role="alert">{problem}</p>}
      <button className="btn rani big" disabled={!!busy}>{busy ? `${busy}…` : "Make the plan"}</button>
    </form>
  );

  return (
    <div className="start">
      <header>
        <Logo />
        <ol aria-label="Progress">
          {STEPS.map(([s, name], i) => (
            <li key={s} data-done={i < at || undefined} aria-current={i === at ? "step" : undefined}>
              {i < at ? <button onClick={() => go(s)}>{name}</button> : <span>{name}</span>}
            </li>
          ))}
        </ol>
        {draft && at < 2 ? <Link className="resume" href="/studio">Continue my last card</Link> : <i />}
      </header>
      <main>
        {step === "template" && (
          <>
            <h1 ref={top} tabIndex={-1}>What are you <em>celebrating?</em></h1>
            <p className="lead">Search your festival or programme, see how a card opens, then make it yours.</p>
            <Finder find={find} onFind={setFind} onUse={use} year />
          </>
        )}
        {step === "details" && template && (
          <>
            <h1 ref={top} tabIndex={-1}>Make it <em>yours</em></h1>
            <p className="lead">Fill in what you know now. You can change all of it later.</p>
            <div className="with">
              <div className="chosen">
                <Thumb key={`${template.id} ${template.for ?? ""}`} id={template.id} card={template.card} width={360} />
                <p><b>{template.card.occasion}</b>{WAYS[template.card.opener]}</p>
                {template.card.moment !== "none" && <figure className="comes"><MomentLoop card={template.card} /><figcaption><b>{MOMENTS[template.card.moment].name}, in 3D</b>{MOMENTS[template.card.moment].line}.</figcaption></figure>}
                <button className="btn line small" onClick={() => go("template")}>Choose another</button>
              </div>
              {form}
            </div>
          </>
        )}
        {step === "plan" && card && (
          <div className="plan" data-busy={busy || undefined}>
            <aside>
              <h1 ref={top} tabIndex={-1}>Here&apos;s <em>the plan</em></h1>
              <p className="lead">Every scene, in order, before you make it. Approve it, or tell us what to change.</p>
              <button className="btn rani big" disabled={!!busy} onClick={() => { history.replaceState(null, "", "/studio"); go("studio"); }}>Looks right, make it</button>
              <form onSubmit={(e) => { e.preventDefault(); void change(ask); }}>
                <label htmlFor="ask-plan">Ask for changes</label>
                <textarea id="ask-plan" className="box" rows={3} maxLength={600} value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="Make it emerald and gold, and use a folded letter for the note" />
                <button className="btn line small" disabled={!!busy || ask.trim().length < 2}>{busy ? `${busy}…` : "Change the plan"}</button>
              </form>
              <div className="ideas">
                <button disabled={!!busy} onClick={() => change("Different photos")}>Different photos</button>
                <button disabled={!!busy} onClick={() => change("Surprise me")}>Surprise me</button>
                {past.length > 0 && <button disabled={!!busy} onClick={() => { setCard(past[past.length - 1]); setPast(past.slice(0, -1)); setNote("Back to the version before."); }}>Undo</button>}
              </div>
              <p className="said" role="status">{note}</p>
            </aside>
            <Storyboard card={card} />
          </div>
        )}
      </main>
    </div>
  );
}
