"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { lightCard, MAX_PHOTOS, monogramOf, sanitizeCard, type Card, type Design } from "@/lib/card";
import { revise } from "@/lib/composer";
import { briefOf, couple, DESIGN_NAMES, directions, draftFor, withFacts, type Facts } from "@/lib/directions";
import { shrinkImage } from "@/lib/media";
import { loadDraft } from "@/lib/mine";
import { newSeed } from "@/lib/rng";
import { templateById, TEMPLATES, type Template } from "@/lib/templates";
import Logo from "./Logo";
import Storyboard from "./Storyboard";
import Studio from "./Studio";
import Thumb from "./Thumb";

type Step = "brief" | "designs" | "plan" | "studio";
const STEPS: [Step, string][] = [["brief", "Brief"], ["designs", "Design"], ["plan", "Plan"], ["studio", "Studio"]];
const OCCASIONS = [
  "Wedding", "Nikah", "Engagement", "Reception", "Birthday", "Anniversary", "Baby shower", "Naming ceremony", "Housewarming", "Puja", "Diwali", "Eid", "Holi", "Christmas", "New Year",
  "Graduation", "Farewell", "Party", "Launch event", "Music night", "Match day", "Thank you", "Memorial",
];
const BLANK: Facts = { occasion: "", about: "", names: "", date: "", time: "", venue: "", address: "" };
const BOXES: [keyof Facts, string, string][] = [
  ["names", "Names", "Priya and Rohan"], ["date", "Date", "14 February 2027"], ["time", "Time", "7 pm onwards"], ["venue", "Venue", "Taj Lawns"], ["address", "Area or city", "Banjara Hills, Hyderabad"],
];

/** A template with the person's own facts in it. Sample details are cleared, never sent by mistake. */
function fill(t: Template, f: Facts, photos: string[]): Card {
  const title = couple(f.names) || t.card.text.title;
  return sanitizeCard({
    ...t.card, photos, seed: newSeed(),
    events: t.card.events.map((e) => ({ name: e.name, when: "", where: "" })),
    text: {
      ...t.card.text, title, monogram: monogramOf(title), date: f.date.trim(), time: f.time.trim(), venue: f.venue.trim(), address: f.address.trim(),
      ...(f.about.trim() && { message: f.about.trim() }),
    },
  }, t.card);
}
const post = async (body: object) => {
  const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error("no answer");
  return res.json() as Promise<{ card: Card; note: string; by: string }>;
};

/** From an idea to an approved plan: brief, four designs, storyboard, then the studio. */
export default function Start() {
  const [step, setStep] = useState<Step>("brief");
  const [facts, setFacts] = useState<Facts>(BLANK);
  const [photos, setPhotos] = useState<string[]>([]);
  const [template, setTemplate] = useState<Template | null>(null);
  const [from, setFrom] = useState<"scratch" | "template">("scratch");
  const [base, setBase] = useState<{ card: Card; brief: string; by: string } | null>(null);
  const [sets, setSets] = useState<Card[]>([]);
  const [seen, setSeen] = useState<Design[]>([]);
  const [card, setCard] = useState<Card | null>(null);
  const [past, setPast] = useState<Card[]>([]);
  const [ask, setAsk] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const [draft, setDraft] = useState(false);
  const top = useRef<HTMLHeadingElement>(null);
  const [live, setLive] = useState<Card | null>(null);
  const { occasion, names, about } = facts;
  // a first sketch follows the brief as it is typed
  useEffect(() => {
    if (from !== "scratch" || step !== "brief") return;
    const text = briefOf({ ...BLANK, occasion, names, about });
    const id = setTimeout(() => setLive(text.length > 3 ? draftFor(text) : TEMPLATES[0].card), 500);
    return () => clearTimeout(id);
  }, [from, step, occasion, names, about]);

  const go = (s: Step) => {
    setStep(s);
    setProblem("");
    scrollTo({ top: 0, behavior: "instant" });
    setTimeout(() => top.current?.focus({ preventScroll: true }));
  };
  const design = async (f: Facts, pics: string[]) => {
    const brief = briefOf(f);
    if (brief.length < 3) return setProblem("Choose an occasion or tell us a little about it first.");
    setBusy("Working on four designs");
    setProblem("");
    const seed = newSeed();
    let made: Card;
    let by = "";
    try {
      const data = await post({ prompt: brief.slice(0, 2000) });
      made = data.card;
      if (data.by !== "Built-in designer") by = data.by;
    } catch {
      // the built-in designer also runs here, so a lost connection doesn't stop anyone
      made = draftFor(brief, seed);
    }
    made = { ...withFacts(made, f), photos: pics };
    const four = directions(made, brief, seed);
    setBase({ card: made, brief, by });
    setSets(four);
    setSeen(four.map((c) => c.design));
    setBusy("");
    go("designs");
  };
  useEffect(() => {
    const id = setTimeout(() => {
      const q = new URLSearchParams(location.search);
      const t = templateById(q.get("template"));
      const text = q.get("prompt")?.slice(0, 1500);
      setDraft(!!loadDraft());
      if (t) {
        setTemplate(t);
        setFrom("template");
      } else if (text) {
        const f = { ...BLANK, about: text };
        setFacts(f);
        history.replaceState(null, "", "/create");
        void design(f, []);
      } else if (q.has("templates")) setFrom("template");
    });
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reads the address once
  }, []);

  if (step === "studio" && card) return <Studio first={card} />;

  const put = (k: keyof Facts, v: string) => setFacts((f) => ({ ...f, [k]: v }));
  const choose = (c: Card) => {
    setCard(c);
    setPast([]);
    setNote("");
    go("plan");
  };
  const more = () => {
    if (!base) return;
    const next = directions(base.card, base.brief, newSeed(), 4, seen);
    setSets(next);
    setSeen([...new Set([...seen, ...next.map((c) => c.design)])]);
    scrollTo({ top: 0, behavior: "smooth" });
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
    setCard({ ...next, photos: card.photos });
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
    if (from === "scratch") return void design(facts, photos);
    if (!template) return;
    if (template.card.rsvp && !facts.names.trim()) return setProblem("Add the names, so your card doesn't go out with ours.");
    setSets([]);
    choose(fill(template, facts, photos));
  };
  const way = (w: "scratch" | "template") => {
    setFrom(w);
    setProblem("");
  };

  const at = STEPS.findIndex(([s]) => s === step);
  const scratch = from === "scratch";
  const form = (
    <form className="brief" onSubmit={submit}>
      {scratch && (
        <fieldset>
          <legend>What&apos;s the occasion?</legend>
          <div className="chips">{OCCASIONS.map((o) => <button key={o} type="button" aria-pressed={facts.occasion === o} onClick={() => put("occasion", facts.occasion === o ? "" : o)}>{o}</button>)}</div>
        </fieldset>
      )}
      <label className="tell">
        <span>{scratch ? "Tell us about it" : "Your message (optional)"}</span>
        <textarea className="box" rows={scratch ? 4 : 3} maxLength={scratch ? 1500 : 240} value={facts.about} onChange={(e) => put("about", e.target.value)}
          placeholder={scratch ? "A small beach wedding in Goa. Barefoot, warm colours, nothing too formal. Mehendi on the 10th, pheras at sunset." : template?.card.text.message} />
      </label>
      <div className="boxes">
        {BOXES.map(([k, label, hint]) => (
          <label key={k}>
            <span>{!scratch && k === "names" ? "Names or title" : label}</span>
            <input value={facts[k]} maxLength={k === "names" ? 48 : 60} placeholder={!scratch && k === "names" ? template?.card.text.title : hint} onChange={(e) => put(k, e.target.value)} />
          </label>
        ))}
      </div>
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
      {problem && <p className="problem" role="alert">{problem}</p>}
      <button className="btn rani big" disabled={!!busy}>{busy ? `${busy}…` : scratch ? "Show me four designs" : "Make the plan"}</button>
    </form>
  );

  return (
    <div className="start">
      <header>
        <Logo />
        <ol aria-label="Progress">
          {STEPS.map(([s, name], i) => (
            <li key={s} data-done={i < at || undefined} aria-current={i === at ? "step" : undefined}>
              {i < at && !(s === "designs" && !sets.length) ? <button onClick={() => go(s)}>{name}</button> : <span>{name}</span>}
            </li>
          ))}
        </ol>
        {draft && step === "brief" ? <Link className="resume" href="/studio">Continue my last card</Link> : <i />}
      </header>
      <main>
        {step === "brief" && (
          <>
            <h1 ref={top} tabIndex={-1}>Start with <em>your idea</em></h1>
            <div className="ways" role="group" aria-label="How to start">
              <button aria-pressed={scratch} onClick={() => way("scratch")}><b>From scratch</b>Tell us the occasion. We design it four ways.</button>
              <button aria-pressed={!scratch} onClick={() => way("template")}><b>From a template</b>Pick a finished card. Put your names on it.</button>
            </div>
            {scratch ? <div className="with sketch">{form}<div className="chosen">{live && <Thumb id={`live${live.occasion}${live.text.title}${live.design}${live.world}${JSON.stringify(live.palette)}`} card={live} width={420} play="never" />}<p>{facts.occasion || about ? "A first sketch. It changes as you type." : "A sample. Yours appears here as you type."}</p></div></div> : template ? (
              <div className="with">
                <div className="chosen">
                  <Thumb key={template.id} id={template.id} card={template.card} width={360} />
                  <p><b>{template.name}</b>{template.card.occasion}</p>
                  <button className="btn line small" onClick={() => setTemplate(null)}>Choose another</button>
                </div>
                {form}
              </div>
            ) : (
              <ul className="pick">
                {TEMPLATES.map((t) => <li key={t.id}><button onClick={() => { setTemplate(t); setProblem(""); }}><Thumb id={t.id} card={t.card} width={360} /><b>{t.name}</b><span>{t.card.occasion}</span></button></li>)}
              </ul>
            )}
          </>
        )}
        {step === "designs" && base && (
          <>
            <h1 ref={top} tabIndex={-1}>{["", "One way", "Two ways", "Three ways", "Four ways"][sets.length]} to <em>do it</em></h1>
            <p className="lead">Same words, different ideas. {base.by && `Written by ${base.by}. `}Pick the one that feels right. You can still change everything in it.</p>
            <ul className="four">
              {sets.map((c) => (
                <li key={`${c.design}${c.seed}`}>
                  <button onClick={() => choose(c)}>
                    <Thumb id={`way${c.design}${c.seed}`} card={c} width={420} />
                    <b>{DESIGN_NAMES[c.design].name}</b><span>{DESIGN_NAMES[c.design].line}</span><i className="btn small">Choose this</i>
                  </button>
                </li>
              ))}
            </ul>
            <div className="row then"><button className="btn line" onClick={more}>Show four more</button><button className="btn line" onClick={() => go("brief")}>Edit the brief</button></div>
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
