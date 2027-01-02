"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { restoreCard, lightCard, MAX_PHOTOS, TEXT_LIMITS, type Card, type PlaceShot } from "@/lib/card";
import { revise } from "@/lib/composer";
import { fill, nameFor, type Facts } from "@/lib/fill";
import { shrinkImage } from "@/lib/media";
import { loadDraft, saveDraft, savePreview } from "@/lib/mine";
import type { Player } from "@/lib/player";
import { TUNE_NAMES } from "@/lib/sounds";
import { dressed, festivalById } from "@/lib/festivals";
import { TEMPLATES, templateById, type Template } from "@/lib/templates";
import { WAYS } from "@/lib/ways";
import Finder, { FIRST } from "./Finder";
import Logo from "./Logo";
import Screening from "./Screening";
import { takeBack } from "@/lib/pay";
import SendPanel from "./SendPanel";
import SoundPicker from "./SoundPicker";
import Storyboard from "./Storyboard";
import Studio, { type Owner } from "./Studio";
import Thumb from "./Thumb";
import VenuePhotos from "./VenuePhotos";

type Step = "template" | "details" | "song" | "plan" | "send" | "studio";
const STEPS: [Step, string][] = [["template", "Card"], ["details", "Details"], ["song", "Song"], ["plan", "Check"], ["send", "Send"]];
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
  const [owner, setOwner] = useState<Owner>(null);
  /** The details the card was last made from: words changed since by asking are kept until these change. */
  const from = useRef<Facts | null>(null);
  const film = useRef<Player | null>(null);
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
      // back from logging in, with the card that was put aside
      if (q.has("send")) {
        history.replaceState(null, "", "/create");
        void takeBack().then((a) => {
          if (!a) return;
          const was = templateById(a.template);
          setCard(restoreCard(a.card, (was ?? TEMPLATES[0]).card));
          if (!was || !a.facts) return setStep("studio");
          setTemplate(dressed(was, festivalById(a.day)));
          setFacts(a.facts);
          from.current = a.facts;
          setPhotos(a.photos ?? []);
          setPlace(a.place ?? []);
          setSound(a.sound ?? {});
          setStep("send");
        });
        return;
      }
      if (t) {
        setTemplate(t);
        setStep("details");
      }
    });
    return () => clearTimeout(id);
  }, []);

  if (step === "studio" && card) return <Studio first={card} had={owner} />;

  const put = (k: keyof Facts, v: string) => setFacts((f) => ({ ...f, [k]: v }));
  const use = (t: Template) => {
    // the words and photos stay; only the design and its music start again
    setTemplate(t);
    setSound({});
    setCard(null);
    setPast([]);
    setOwner(null);
    go("details");
  };
  /** The card from everything filled in so far, keeping any look that was asked for since. */
  const build = (): Card => {
    const made = fill(template!, facts, photos, template!.card.rsvp ? place : []);
    return card ? { ...card, text: from.current === facts ? card.text : made.text, photos, place: made.place, ...sound } : { ...made, ...sound };
  };
  const check = () => {
    const c = build();
    from.current = facts;
    setCard(c);
    saveDraft(c);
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
    // a song picked by hand stays, unless the words were about the music
    const music = /music|song|tune|sound/i.test(say) ? next.music : sound.music ?? next.music;
    const tube = /music|song|tune|sound/i.test(say) && next.music !== card.music ? undefined : card.tube;
    if (sound.music || card.tube) setSound((s) => ({ ...s, music, tube }));
    setPast((p) => [...p, card]);
    setCard({ ...next, photos: card.photos, place: card.place, song: card.song, songAt: card.songAt, songName: card.songName, music, tube });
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
    setCard(build());
    from.current = facts;
    go("song");
  };
  const at = STEPS.findIndex(([s]) => s === step);
  const dressedUp = card ? { ...card, ...sound } : template && { ...template.card, ...sound };
  const playing = !dressedUp ? "" : dressedUp.song ? dressedUp.songName || "Your own song" : dressedUp.tube ? dressedUp.tube.title : TUNE_NAMES[dressedUp.music];
  const mine = step === "song" && card ? card : template?.card;
  const shown = template && mine && (
    <div className="chosen">
      <Thumb key={mine === card ? `mine ${card.seed} ${card.text.title}` : `${template.id} ${template.for ?? ""}`} id={mine === card ? `mine ${card.seed} ${card.text.title}` : template.id} card={mine} width={360} />
      <p><b>{template.card.occasion}</b>{WAYS[template.card.opener]}</p>
      <button className="btn line small" onClick={() => go("template")}>Choose another</button>
    </div>
  );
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
      {problem && <p className="problem" role="alert">{problem}</p>}
      <button className="btn rani big" disabled={!!busy}>{busy ? `${busy}…` : "Next: choose the song"}</button>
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
        {draft && at < 2 ? <Link className="btn line small resume" href="/studio">Continue my last card</Link> : <i />}
      </header>
      <main data-step={step}>
        {step === "template" && (
          <Finder find={find} onFind={setFind} onUse={use} year head={<>
            <h1 ref={top} tabIndex={-1}>What are you <em>celebrating?</em></h1>
            <p className="lead">Search your festival or programme, see how a card opens, then make it yours.</p>
          </>} />
        )}
        {step === "details" && template && (
          <>
            <h1 ref={top} tabIndex={-1}>Make it <em>yours</em></h1>
            <p className="lead">Fill in what you know now. You can change it all later.</p>
            <div className="with">
              {shown}
              {form}
            </div>
          </>
        )}
        {step === "song" && dressedUp && (
          <>
            <h1 ref={top} tabIndex={-1}>Pick the <em>song</em></h1>
            <p className="lead">It starts when they open your card. Tap one to hear it.</p>
            <div className="with">
              {shown}
              <div className="brief">
                <SoundPicker card={dressedUp} set={(p) => setSound((s) => ({ ...s, ...p }))} />
                <div className="onward"><p><small>Your card opens with</small><b>{playing}</b></p><button className="btn rani big" onClick={check}>Next: check your card</button></div>
              </div>
            </div>
          </>
        )}
        {step === "plan" && card && (
          <div className="plan" data-busy={busy || undefined}>
            <aside>
              <h1 ref={top} tabIndex={-1}>Any <em>changes?</em></h1>
              <p className="lead">This is your card, scene by scene.</p>
              <button className="btn rani big" disabled={!!busy} onClick={() => { saveDraft(card); go("send"); }}>Looks good, show the video</button>
              <dl className="facts">
                <div><dt>Words and photos</dt><dd>{card.text.title}{card.text.date && `, ${card.text.date}`}</dd><dd><button onClick={() => go("details")}>Change</button></dd></div>
                <div><dt>Song</dt><dd>{playing}</dd><dd><button onClick={() => go("song")}>Change</button></dd></div>
              </dl>
              <div className="ideas">
                <button disabled={!!busy} onClick={() => change("Different photos")}>Different photos</button>
                <button disabled={!!busy} onClick={() => change("Surprise me")}>Different look</button>
                {past.length > 0 && <button disabled={!!busy} onClick={() => { setCard({ ...past[past.length - 1], ...sound }); setPast(past.slice(0, -1)); setNote("Back to the version before."); }}>Undo</button>}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); void change(ask); }}>
                <label htmlFor="ask-plan">Or tell us what to change</label>
                <textarea id="ask-plan" className="box" rows={2} maxLength={600} value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="Make it emerald and gold" />
                <button className="btn line small" disabled={!!busy || ask.trim().length < 2}>{busy ? `${busy}…` : "Change it"}</button>
              </form>
              <p className="said" role="status">{note}</p>
              <button className="deeper" disabled={!!busy} onClick={() => { history.replaceState(null, "", "/studio"); go("studio"); }}>Open the full editor</button>
            </aside>
            <Storyboard card={card} />
          </div>
        )}
        {step === "send" && card && (
          <div className="premiere" style={{ "--sky": card.palette.sky[1], "--deep": card.palette.deep } as React.CSSProperties}>
            <Screening ref={film} card={card} />
            <div className="ready">
              <h1 ref={top} tabIndex={-1}>It&apos;s <em>ready</em></h1>
              <p className="lead">Watch it once with the sound on, then send it.</p>
              <SendPanel card={card} aside={{ facts, photos, place, sound, template: template?.id, day: template?.for }} owner={owner} onOwner={setOwner} onBusy={() => film.current?.pause()} />
              <div className="again"><button onClick={() => go("plan")}>Make a change</button><button onClick={() => { film.current?.pause(); savePreview(card); window.open("/demo/draft", "_blank"); }}>Try opening it full screen</button></div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
