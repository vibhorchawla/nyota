"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  DATES, FIRSTS, FONTS, FORMATS, FRAMES, lightCard, MAX_PHOTOS, monogramOf, MUSIC, NOTES, OPENERS, PARTICLES, restoreCard, sanitizeCard, SHOWS, TEXT_LIMITS, WORLDS,
  type Card, type Format, type Journey, type Palette, type TextKey, type World, MOMENTS, type Moment } from "@/lib/card";
import { worldPalette } from "@/lib/composer";
import { newDesign, newJourney } from "@/lib/journey";
import VenuePhotos from "./VenuePhotos";
import { MomentLoop } from "./Flight";
import { shrinkImage, shrinkSong } from "@/lib/media";
import { loadDraft, myCards, saveDraft, savePreview } from "@/lib/mine";
import { album, isPhoto, shotOf, WORLD_PHOTOS } from "@/lib/photos";
import type { Player, PlayerState } from "@/lib/player";
import { newSeed } from "@/lib/rng";
import { templateById, TEMPLATES } from "@/lib/templates";
import DesignPicker from "./DesignPicker";
import Logo from "./Logo";
import PhotoPicker from "./PhotoPicker";
import SendDialog from "./SendDialog";
import Stage from "./Stage";

type Abilities = { text: { id: string; label: string; model: string }[]; image: { id: string; label: string }[]; voice: boolean };
type Line = { who: "you" | "nyota"; text: string; by?: string; warn?: string };
export type Owner = { id: string; key: string } | null;
const TABS = ["Change", "Words", "Photos", "Reveals", "Look", "Sound"] as const;
type Tab = (typeof TABS)[number];

const LABEL: Record<TextKey, string> = {
  kicker: "Top line", title: "Names or title", subtitle: "Under the title", message: "Message", date: "Date", time: "Time", venue: "Venue", address: "Address", signoff: "Closing line", monogram: "Monogram",
};
const FIELDS: TextKey[] = ["title", "kicker", "subtitle", "message", "date", "time", "venue", "address", "signoff", "monogram"];
const HINT: Partial<Record<TextKey, string>> = { date: "12 February 2027", time: "7 pm onwards", monogram: "A&K" };
const NAMES: Record<string, string> = {
  palace: "Palace", garden: "Garden", mehfil: "Moonlit", diya: "Diyas", mandap: "Mandap", chapel: "Chapel", snow: "Snow", party: "Party", clouds: "Clouds", deco: "Art deco", skyline: "Skyline", holi: "Holi", coast: "Coast",
  doors: "Doors", envelope: "Envelope", curtain: "Curtain", ribbon: "Ribbon", bloom: "Lotus", flame: "Flame", scroll: "Scroll", mist: "Misted glass", sparkler: "Sparkler", powder: "Colour powder", balloons: "Balloons", shutter: "Camera shutter", ripple: "Water", spotlight: "Spotlight",
  lens: "Round window", lamps: "Lamps", develop: "Instant photo", hold: "Press and hold", unfold: "Folded letter", words: "Word by word",
  scratch: "Gold leaf", tear: "Calendar pages", flaps: "Departure board", cards: "Playing cards", ticket: "Ticket stub", rocket: "Firework",
  full: "Full screen", reel: "Swipe across", deck: "Card stack", string: "Pegged prints", windows: "Arched windows", note: "The note", date: "The date", shows: "The functions",
  petals: "Petals", marigold: "Marigold", confetti: "Confetti", sparks: "Sparks", hearts: "Hearts", stars: "Stars", leaves: "Leaves", bubbles: "Bubbles", none: "None",
  cusp: "Mughal", arch: "Arch", gothic: "Pointed", plate: "Plain", scallop: "Scallop",
  regal: "Regal", romance: "Romance", heritage: "Heritage", modern: "Modern", playful: "Playful", poster: "Poster",
  raag: "Flute & tabla", santoor: "Santoor", dhol: "Dhol", oud: "Oud", piano: "Piano", strings: "Strings", musicbox: "Music box", bells: "Winter bells", lounge: "Jazz lounge", pop: "Upbeat pop",
  kite: "Kite", rakhi: "Rakhi", pot: "Dahi handi", flag: "Flag", pookalam: "Flower carpet", garland: "Marigold strings", twirl: "Garba twirl", embers: "Bonfire", bananaleaf: "Banana leaf", sunrise: "Sunrise", sieve: "Moon through the sieve", palmleaf: "Palm-leaf book", drum: "Dhol", panes: "Stained glass", duster: "Blackboard", aarti: "Aarti", bell: "Temple bell", bangles: "Glass bangles", coins: "Gold coins", eyes: "Open your eyes", tiles: "Star tiles", wheel: "Chariot wheel",
};
const FACE: Record<string, string> = { regal: "Cinzel", romance: "Great Vibes", heritage: "Yeseva One", modern: "Italiana", deco: "Limelight", playful: "Fredoka", poster: "Anek Latin Variable" };
const SCENES = Object.keys(WORLDS) as World[];
const IDEAS = ["Surprise me", "Different photos", "Make it navy and gold", "Open with a wax seal"];
const WELLS: [string, keyof Palette, number?][] = [
  ["Photo tint, top", "sky", 0], ["Photo tint, middle", "sky", 1], ["Photo tint, low", "sky", 2], ["Envelope & shade", "deep"], ["Metal", "foil"],
  ["Accent 1", "bloom", 0], ["Accent 2", "bloom", 1], ["Accent 3", "bloom", 2], ["Paper", "paper"], ["Text on paper", "paperInk"], ["Text on photos", "ink"],
];

/** A template keeps its cover; the pictures inside are drawn afresh for each new card. */
const fresh = (id = TEMPLATES[0].id): Card => ({ ...structuredClone(templateById(id)!.card), seed: newSeed(), place: [] });
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
/** A designer returns words and choices, never media: put back what the maker added. */
function keepMedia(made: Card, was: Card, asked: string): Card {
  const drop = (what: string) => new RegExp(`\\b(remove|delete|drop|no|without)\\s+(the\\s+|my\\s+|any\\s+|all\\s+)*(${what})\\b`, "i").test(asked);
  const same = made.world === was.world && made.seed === was.seed;
  const events = made.events.map((e, i) => {
    const old = was.events.find((o) => o.name.toLowerCase() === e.name.toLowerCase()) ?? (made.events.length === was.events.length ? was.events[i] : undefined);
    return { ...e, ...(old?.photo && { photo: old.photo }) };
  });
  const cover = was.backdrop && !isPhoto(was.backdrop) ? was.backdrop : made.backdrop ?? (same ? was.backdrop : undefined);
  return { ...made, events, photos: drop("photos?|pictures?") ? [] : was.photos, place: drop("venue (photos?|pictures?|flight)|flight") ? [] : was.place, voice: drop("voice|narration") ? undefined : was.voice, song: drop("songs?") ? undefined : was.song, backdrop: cover };
}
/** Show our own wording for network failures and the server's wording for everything else. */
const explain = (e: unknown, or: string) => (e instanceof Error && e.message && !/fetch|JSON|network/i.test(e.message) ? e.message : or);

function Chips<T extends string>({ set, value, onPick, label, face }: { set: Record<T, string>; value: T; onPick: (v: T) => void; label: string; face?: boolean }) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="chips">
        {(Object.keys(set) as T[]).map((k) => (
          <button key={k} type="button" title={set[k]} aria-pressed={k === value} onClick={() => onPick(k)} style={face ? { fontFamily: `"${FACE[k]}"`, fontSize: k === "romance" ? "1.35rem" : "1.08rem" } : undefined}>{NAMES[k]}</button>
        ))}
      </div>
    </fieldset>
  );
}

/** `first` is a card approved a moment ago; without it the address or the saved draft decides. */
export default function Studio({ first }: { first?: Card }) {
  const [card, setCard] = useState<Card | null>(null);
  const [owner, setOwner] = useState<Owner>(null);
  const [can, setCan] = useState<Abilities>({ text: [], image: [], voice: false });
  const [provider, setProvider] = useState("auto");
  const [tab, setTab] = useState<Tab>("Change");
  const [lines, setLines] = useState<Line[]>([]);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const [sound, setSound] = useState(false);
  const [sending, setSending] = useState(false);
  const [scene, setScene] = useState("");
  /** Which picture is being chosen: the cover, or a function by number. */
  const [picking, setPicking] = useState<"cover" | number | null>(null);
  const [spoken, setSpoken] = useState("");
  const [recorder, setRecorder] = useState<MediaRecorder | null>(null);
  const [st, setSt] = useState<PlayerState | null>(null);
  const [past, setPast] = useState<Card[]>([]);
  const player = useRef<Player | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const stamp = useRef(0);
  const started = useRef(false);

  /** Every hand edit goes through here so it can be undone. Fast typing counts as one step. */
  const set = (patch: Partial<Card>) => {
    if (!card) return;
    const now = Date.now();
    if (now - stamp.current > 900) setPast((p) => [...p.slice(-29), card]);
    stamp.current = now;
    setCard({ ...card, ...patch });
  };

  const ask = useCallback(async (text: string, current: Card, who = "auto") => {
    setBusy("Changing your card");
    setProblem("");
    setLines((l) => [...l, { who: "you", text }]);
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text, card: lightCard(current), provider: who }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const made = keepMedia(data.card, current, text);
      setPast((p) => [...p.slice(-29), current]);
      stamp.current = 0;
      setCard(made);
      setLines((l) => [...l, { who: "nyota", text: data.note || "Here's your card.", by: data.by, warn: data.failed }]);
    } catch (e) {
      setLines((l) => [...l, { who: "nyota", text: explain(e, "We couldn't reach the server. Check your connection and try again.") }]);
    } finally {
      setBusy("");
    }
  }, []);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const q = new URLSearchParams(location.search);
    fetch("/api/providers").then((r) => r.json()).then(setCan).catch(() => {});
    const boot = async () => {
      if (first) {
        setCard(first);
        setLines([{ who: "nyota", text: "Here's your card, made from the plan. Ask for any change, or edit it by hand in the other tabs." }]);
        return;
      }
      const id = q.get("card");
      const mine = id ? myCards().find((m) => m.id === id) : undefined;
      if (mine) {
        const res = await fetch(`/api/cards/${mine.id}`).catch(() => null);
        setCard(res?.ok ? (await res.json()).card : mine.card);
        setOwner({ id: mine.id, key: mine.key });
        setTab("Words");
        return;
      }
      const t = templateById(q.get("template"));
      history.replaceState(null, "", t ? `/studio?template=${t.id}` : "/studio");
      if (t) {
        setCard(fresh(t.id));
        setTab("Words");
      } else {
        const draft = loadDraft();
        // every card begins as a template
        if (!draft) return location.replace("/create");
        setCard(restoreCard(draft, fresh()));
        setLines([{ who: "nyota", text: "Welcome back. This is the card you were working on." }]);
      }
    };
    void boot();
  }, [first]);

  useEffect(() => {
    if (!card || owner) return;
    const id = setTimeout(() => saveDraft(card), 500);
    return () => clearTimeout(id);
  }, [card, owner]);
  useEffect(() => {
    log.current?.scrollTo({ top: 1e6 });
  }, [lines, busy]);

  /** Slow jobs: photos, songs, AI pictures, voices. */
  const task = async (label: string, run: () => Promise<Partial<Card>>) => {
    if (!card) return;
    setBusy(label);
    setProblem("");
    try {
      const patch = await run();
      setPast((p) => [...p.slice(-29), card]);
      setCard((c) => c && { ...c, ...patch });
    } catch (e) {
      setProblem(explain(e, "That didn't work. Please try again."));
    } finally {
      setBusy("");
    }
  };
  const post = async (url: string, body: unknown) => {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  };
  const record = async () => {
    if (recorder) return recorder.stop();
    setProblem("");
    try {
      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(mic);
      const parts: Blob[] = [];
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = () => {
        mic.getTracks().forEach((t) => t.stop());
        setRecorder(null);
        void task("Saving your voice", async () => ({ voice: await shrinkSong(new Blob(parts)) }));
      };
      player.current?.pause();
      rec.start();
      setTimeout(() => rec.state === "recording" && rec.stop(), 30_000);
      setRecorder(rec);
    } catch {
      setProblem("The microphone isn't available. Allow it in your browser and try again.");
    }
  };

  if (!card) return <main className="studio-wait"><Logo /><p role="status">{busy ? `${busy}…` : "Opening the studio…"}</p></main>;

  const text = (key: TextKey, value: string) => {
    const t = { ...card.text, [key]: value };
    // the monogram follows the names until someone sets their own
    if (key === "title" && card.text.monogram === monogramOf(card.text.title)) t.monogram = monogramOf(value);
    set({ text: t });
  };
  const tint = (key: keyof Palette, value: string, i?: number) => {
    const p = structuredClone(card.palette);
    if (i === undefined) (p[key] as string) = value;
    else (p[key] as string[])[i] = value;
    set({ palette: sanitizeCard({ palette: p }, card).palette });
  };
  const send = () => {
    const say = prompt.trim();
    if (say.length < 2) return;
    setPrompt("");
    void ask(say, card, provider);
  };
  const files = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = [...(e.target.files ?? [])];
    e.target.value = "";
    return list;
  };

  const changes = (
    <div className="chat">
      <div className="log" ref={log} aria-live="polite">
        {!lines.length && <div className="hello"><h2>What should change?</h2><p>Ask for it in your own words, or edit everything by hand in the other tabs.</p></div>}
        {lines.map((l, i) => <div key={i} className={l.who}><p>{l.text}</p>{l.by && <small>{l.warn ? `${l.warn} ` : ""}Designed by {l.by === "Built-in designer" ? "the built-in designer" : l.by}</small>}</div>)}
        {busy && <div className="nyota"><p>{busy}…</p></div>}
      </div>
      <div className="ideas">{IDEAS.map((t) => <button key={t} type="button" disabled={!!busy} onClick={() => ask(t, card, provider)}>{t}</button>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); send(); }}>
        <label className="sr" htmlFor="say">Your request</label>
        <textarea id="say" className="box" rows={3} maxLength={2000} placeholder="e.g. Change the venue to Taj Lawns and use piano music" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
        <div className="row">
          <button className="btn rani small" disabled={!!busy || prompt.trim().length < 2}>Change this card</button>
        </div>
        {can.text.length > 0 ? (
          <label className="who"><span>Designer</span>
            <select value={provider} onChange={(e) => setProvider(e.target.value)}>
              <option value="auto">Automatic</option>
              {can.text.map((p) => <option key={p.id} value={p.id}>{p.label} ({p.model})</option>)}
              <option value="builtin">Built-in designer</option>
            </select>
          </label>
        ) : <p className="note">No AI model is connected, so the built-in designer is reading your requests. Add a key on the server to use Claude, OpenAI, Gemini and others.</p>}
      </form>
    </div>
  );

  const words = (
    <div className="fields">
      {FIELDS.map((key) => (
        <label key={key} className={key === "message" || key === "subtitle" ? "wide" : ""}>
          <span>{LABEL[key]}</span>
          {key === "message" || key === "subtitle"
            ? <textarea className="box" rows={key === "message" ? 3 : 2} maxLength={TEXT_LIMITS[key]} value={card.text[key]} onChange={(e) => text(key, e.target.value)} />
            : <input value={card.text[key]} maxLength={TEXT_LIMITS[key]} placeholder={HINT[key]} onChange={(e) => text(key, e.target.value)} />}
        </label>
      ))}
      <fieldset className="wide">
        <legend>Functions</legend>
        {card.events.map((e, i) => (
          <div className="event" key={i}>
            {(["name", "when", "where"] as const).map((k) => (
              <input key={k} aria-label={`Function ${i + 1}: ${k}`} placeholder={{ name: "Sangeet", when: "11 Feb, 7 pm", where: "Durbar hall" }[k]} maxLength={k === "name" ? 36 : 48} value={e[k]}
                onChange={(x) => set({ events: card.events.map((o, j) => (j === i ? { ...o, [k]: x.target.value } : o)) })} />
            ))}
            <button type="button" aria-label={`Remove ${e.name || "function"}`} onClick={() => set({ events: card.events.filter((_, j) => j !== i) })}>Remove</button>
          </div>
        ))}
        {card.events.length < 5 && <button type="button" className="btn line small" onClick={() => set({ events: [...card.events, { name: "New function", when: "", where: "" }] })}>Add a function</button>}
      </fieldset>
      <label className="check wide"><input type="checkbox" checked={card.rsvp} onChange={(e) => set({ rsvp: e.target.checked })} /><span>Collect RSVPs on the shared link</span></label>
    </div>
  );

  const reopen = (patch: Partial<Card>) => {
    set(patch);
    player.current?.seek(0);
    player.current?.play();
  };
  const step = <K extends keyof Journey>(key: K, value: Journey[K]) => set({ journey: { ...card.journey, [key]: value } });
  const guest = (
    <div className="look">
      <div className="row dice">
        <button type="button" className="btn rani small" onClick={() => { const s = newSeed(); reopen({ ...newJourney(card, s, {}, card.opener), design: newDesign(card, s, card.design) }); }}>Surprise me</button>
        <p className="note">Draws a new design, opening and reveals that suit the occasion.</p>
      </div>
      <Chips label="They open it by" set={OPENERS} value={card.opener} onPick={(opener) => reopen({ opener })} />
      <fieldset>
        <legend>The 3D moment after the names</legend>
        <div className="chips">
          {(Object.keys(MOMENTS) as Moment[]).map((m) => <button key={m} type="button" title={MOMENTS[m].line} aria-pressed={m === card.moment} onClick={() => set({ moment: m })}>{MOMENTS[m].name}</button>)}
        </div>
        {card.moment !== "none" && <figure className="comes"><MomentLoop key={card.moment} card={card} /><figcaption>{MOMENTS[card.moment].line}.</figcaption></figure>}
      </fieldset>
      <Chips label="They reach the note through" set={NOTES} value={card.journey.note} onPick={(v) => step("note", v)} />
      <Chips label="They find the date with" set={DATES} value={card.journey.date} onPick={(v) => step("date", v)} />
      <Chips label={card.events.length ? "Functions are shown as" : "Your photos are shown as"} set={SHOWS} value={card.journey.shows} onPick={(v) => step("shows", v)} />
      <Chips label="First after the names" set={FIRSTS} value={card.journey.first} onPick={(v) => step("first", v)} />
      <p className="note">The preview here plays the opening. Use Preview as guest to try the rest by hand.</p>
    </div>
  );

  const still = (patch: Partial<Card>) => {
    set(patch);
    player.current?.pause();
    if (player.current?.timeline) player.current.seek(player.current.timeline.poster);
  };
  const look = (
    <div className="look">
      <DesignPicker card={card} onPick={(design) => still({ design })} />
      <fieldset>
        <legend>Scene</legend>
        <div className="scenes">
          {SCENES.map((w) => (
            <button key={w} type="button" title={WORLDS[w]} aria-pressed={w === card.world} onClick={() => set({ world: w, palette: worldPalette(w), backdrop: undefined })}>
              {/* eslint-disable-next-line @next/next/no-img-element -- already sized for this use */}
              <img src={shotOf(WORLD_PHOTOS[w][0]).small} alt="" loading="lazy" /><span>{NAMES[w]}</span>
            </button>
          ))}
        </div>
        <p className="note">A scene sets the photographs and colours. Change single pictures in Photos.</p>
      </fieldset>
      <fieldset>
        <legend>Colours</legend>
        <div className="dots">
          {[...TEMPLATES.filter((t) => t.id === card.template), ...TEMPLATES.slice(0, 24).filter((t) => t.id !== card.template)].map(({ id, name, card: { palette: p } }) => (
            <button key={id} type="button" title={name} aria-label={`${name} colours`} onClick={() => set({ palette: p })}
              style={{ background: `linear-gradient(135deg, ${p.sky[0]} 0 34%, ${p.sky[1]} 34% 58%, ${p.foil} 58% 74%, ${p.bloom[0]} 74%)` }} />
          ))}
        </div>
        <details>
          <summary>Mix your own</summary>
          <div className="wells">
            {WELLS.map(([name, key, i]) => <label key={name}><input type="color" value={i === undefined ? (card.palette[key] as string) : card.palette[key][i]} onChange={(e) => tint(key, e.target.value, i)} /><span>{name}</span></label>)}
          </div>
          <p className="note">Text colours are nudged when needed so they stay readable.</p>
        </details>
      </fieldset>
      <Chips label="Lettering" set={FONTS} value={card.font} onPick={(font) => set({ font })} face />
      <Chips label="In the air" set={PARTICLES} value={card.particle} onPick={(particle) => set({ particle })} />
      <Chips label="Frame for your photos" set={FRAMES} value={card.frame} onPick={(frame) => set({ frame })} />
    </div>
  );

  const pics = album(card);
  const own = [...new Set([...card.photos, card.backdrop, ...card.events.map((e) => e.photo)].filter((p): p is string => !!p && !isPhoto(p)))];
  const place = (at: "cover" | number, ref: string | undefined): Partial<Card> =>
    at === "cover" ? { backdrop: ref } : { events: card.events.map((e, i) => (i === at ? { ...e, photo: ref } : e)) };
  const slot = (at: "cover" | number, name: string) => {
    const shot = at === "cover" ? pics.hero : pics.events[at];
    return (
      <button key={at} type="button" className="slot" onClick={() => setPicking(at)} aria-label={`Change the picture for ${name}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- small library copies and data URLs */}
        <img src={shot.small} alt="" style={{ objectPosition: `${shot.sx * 100}% ${shot.fy * 100}%` }} /><b>{name}</b><span>{shot.own ? "Yours" : "Library"}</span>
      </button>
    );
  };
  const pictures = (
    <div className="look">
      <fieldset>
        <legend>Your venue in 3D (optional)</legend>
        <VenuePhotos card={card} place={card.place} onChange={(place) => set({ place })} />
      </fieldset>
      <fieldset>
        <legend>Your photos</legend>
        <div className="photos">
          {card.photos.map((p, i) => (
            <figure key={i}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a data URL from this device */}
              <img src={p} alt={`Photo ${i + 1}`} />
              <button type="button" onClick={() => set({ photos: card.photos.filter((_, j) => j !== i) })}>Remove</button>
            </figure>
          ))}
          {card.photos.length < MAX_PHOTOS && (
            <label className="drop">
              <input type="file" accept="image/*" multiple disabled={!!busy} onChange={(e) => {
                const list = files(e).slice(0, MAX_PHOTOS - card.photos.length);
                if (list.length) void task("Adding your photos", async () => ({ photos: [...card.photos, ...(await Promise.all(list.map((f) => shrinkImage(f))))] }));
              }} />
              <span>Add photos</span>
            </label>
          )}
        </div>
        <p className="note">{card.photos.length ? "Each one gets its own framed moment after the names." : `Add up to ${MAX_PHOTOS}. Until you do, library photographs of other people's celebrations stand in.`}</p>
      </fieldset>
      <fieldset>
        <legend>Pictures behind the words</legend>
        <div className="slots">{slot("cover", "Names")}{card.events.map((e, i) => slot(i, e.name || `Function ${i + 1}`))}</div>
        <div className="row dice">
          <button type="button" className="btn line small" onClick={() => set({ seed: newSeed(), ...(!card.backdrop || isPhoto(card.backdrop) ? { backdrop: undefined } : {}) })}>Shuffle library photos</button>
          <p className="note">Or tap one to use your own or pick another. Your own photos stay put.</p>
        </div>
      </fieldset>
      <fieldset>
        <legend>Picture made by AI</legend>
        {can.image.length ? (
          <div className="stackit">
            <textarea className="box" rows={2} maxLength={600} aria-label="Describe a picture" placeholder="A lakeside pavilion at dusk with floating lamps" value={scene} onChange={(e) => setScene(e.target.value)} />
            <button type="button" className="btn line small" disabled={!!busy} onClick={() => task("Making your picture", async () => {
              const { image } = await post("/api/image", { prompt: scene, world: card.world, colours: [...card.palette.sky, card.palette.foil, card.palette.bloom[0]] });
              return { backdrop: await shrinkImage(await (await fetch(image)).blob()) };
            })}>Make it with {can.image[0].label}</button>
          </div>
        ) : <p className="note">Connect an OpenAI or Gemini key on the server to make a one-off photograph from a description.</p>}
      </fieldset>
    </div>
  );

  const media = (
    <div className="look">
      <Chips label="Music" set={MUSIC} value={card.music} onPick={(music) => { set({ music, song: undefined }); if (!st?.playing) player.current?.play(); }} />
      {!sound && <p className="note">The preview plays silently. Use the sound button under it to hear the music.</p>}
      <fieldset>
        <legend>Your own song</legend>
        <div className="row">
          <label className="btn line small">
            <input className="sr" type="file" accept="audio/*" disabled={!!busy} onChange={(e) => {
              const [f] = files(e);
              if (f) void task("Adding your song", async () => ({ song: await shrinkSong(f) }));
            }} />{card.song ? "Change song" : "Upload a song"}
          </label>
          {card.song && <button type="button" className="btn line small" onClick={() => set({ song: undefined })}>Remove song</button>}
        </div>
        <p className="note">The first minute is used. Please choose music you have the right to share.</p>
      </fieldset>
      <fieldset>
        <legend>Spoken message</legend>
        <div className="row">
          <button type="button" className="btn line small" disabled={!!busy} onClick={record}>{recorder ? "Stop recording" : "Record your voice"}</button>
          {card.voice && <button type="button" className="btn line small" onClick={() => set({ voice: undefined })}>Remove voice</button>}
        </div>
        {can.voice ? (
          <div className="stackit">
            <textarea className="box" rows={2} maxLength={420} aria-label="Words to be spoken" placeholder="Or type the words for an AI voice to speak" value={spoken} onChange={(e) => setSpoken(e.target.value)} />
            <button type="button" className="btn line small" disabled={!!busy || spoken.trim().length < 3} onClick={() => task("Recording the voice", async () => ({ voice: (await post("/api/voice", { text: spoken })).audio }))}>Speak it with ElevenLabs</button>
          </div>
        ) : <p className="note">Connect an ElevenLabs key on the server to have typed words spoken for you.</p>}
      </fieldset>
    </div>
  );

  const size = FORMATS[card.format];
  return (
    <main className="studio">
      <header>
        <Logo />
        <div className="sizes" role="group" aria-label="Card size">
          {(Object.keys(FORMATS) as Format[]).map((f) => <button key={f} title={FORMATS[f].use} aria-pressed={f === card.format} onClick={() => set({ format: f })}>{FORMATS[f].label}</button>)}
        </div>
        <button className="undo" disabled={!past.length} onClick={() => { setCard(past[past.length - 1]); setPast(past.slice(0, -1)); stamp.current = 0; }}>Undo</button>
        <button className="undo" onClick={() => { player.current?.pause(); savePreview(card); window.open("/demo/draft", "_blank"); }}>Preview<span> as guest</span></button>
        <button className="btn gold small" onClick={() => { player.current?.pause(); setSending(true); }}>{owner ? "Update & send" : "Save & send"}</button>
      </header>

      <section className="view" aria-label="Preview" style={{ background: `radial-gradient(circle at 50% 40%, ${card.palette.sky[1]}, ${card.palette.deep})` }}>
        <div className="screen">
          <div className="frame" data-busy={busy || undefined} style={{ "--ratio": size.w / size.h } as React.CSSProperties}>
            <Stage ref={player} card={card} sound={sound} loop onState={setSt} label={`Preview of ${card.text.title}`} />
            {busy && <p className="busy" role="status">{busy}…</p>}
          </div>
        </div>
        <div className="transport">
          <button onClick={() => (st?.playing ? player.current?.pause() : player.current?.play())}>{st?.playing ? "Pause" : "Play"}</button>
          <input type="range" aria-label="Position in the card" min={0} max={st?.duration || 1} step={0.05} value={st?.t ?? 0} onChange={(e) => player.current?.seek(+e.target.value)} />
          <span>{clock(st?.t ?? 0)} / {clock(st?.duration ?? 0)}</span>
          <button aria-pressed={sound} onClick={() => setSound(!sound)}>{sound ? "Sound on" : "Sound off"}</button>
        </div>
      </section>

      <section className="panel" aria-label="Edit">
        <div className="tabs" role="tablist">
          {TABS.map((t) => <button key={t} role="tab" id={`tab-${t[0]}`} aria-controls="pane" aria-selected={t === tab} onClick={() => setTab(t)}>{t}</button>)}
        </div>
        <div className="pane" id="pane" role="tabpanel" aria-labelledby={`tab-${tab[0]}`}>
          {problem && <p className="problem" role="alert">{problem}</p>}
          {tab === "Change" ? changes : tab === "Words" ? words : tab === "Photos" ? pictures : tab === "Reveals" ? guest : tab === "Look" ? look : media}
        </div>
        <p className="elsewhere"><Link href="/create">Start from another template</Link></p>
      </section>
      {picking !== null && <PhotoPicker title={picking === "cover" ? "Behind the names" : `Picture for ${card.events[picking]?.name}`} card={card} own={own}
        value={picking === "cover" ? card.backdrop : card.events[picking]?.photo} onClose={() => setPicking(null)}
        onPick={(ref) => set(place(picking, ref))} onFile={(f) => void task("Adding your photo", async () => place(picking, await shrinkImage(f)))} />}
      {sending && <SendDialog card={card} owner={owner} onOwner={setOwner} onClose={() => setSending(false)} />}
    </main>
  );
}
