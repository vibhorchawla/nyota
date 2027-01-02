"use client";
import Link from "next/link";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { Card, Opener } from "@/lib/card";
import { calendarFile, fileName, mapsUrl, placeOf, save, startOf } from "@/lib/invite";
import { loadSound } from "@/lib/audio/soundtrack";
import { setMuted, useMuted } from "@/lib/mute";
import { timelineOf } from "@/lib/engine/film";
import { album, isSolemn } from "@/lib/photos";
import type { Player, PlayerState } from "@/lib/player";
import Stage from "./Stage";
import DateReveal from "./DateReveal";
import Flight, { MomentScene } from "./Flight";
import NoteReveal from "./NoteReveal";
import Shows from "./Shows";
import SongDock from "./SongDock";
import TubePlayer from "./TubePlayer";
import { groundOf, LOOKS } from "@/lib/engine/designs";
import { Countdown, Inlay, lookOf, Photo, Prints, Scene } from "./Story";

const HOW: Record<Opener, string> = {
  doors: "Tap the seal to open the doors", envelope: "Tap the seal to open", curtain: "Tap the jewel to draw the curtain", ribbon: "Tap the jewel to untie", bloom: "Touch the lotus", flame: "Touch the flame",
  scroll: "Break the seal to unroll it", mist: "Wipe the window", sparkler: "Touch the sparkler", powder: "Throw the colour", balloons: "Let the balloons go", shutter: "Tap to open the lens", ripple: "Touch the water", clouds: "Part the clouds", spotlight: "Bring up the lights",
  kite: "Let go of the string", rakhi: "Untie the rakhi", pot: "Break the pot", flag: "Pull the cord", pookalam: "Touch the flowers", garland: "Draw the marigolds aside", twirl: "Start the garba", embers: "Light the bonfire", bananaleaf: "Open the leaf", sunrise: "Lift the sun", sieve: "Look for the moon", palmleaf: "Untie the book", drum: "Beat the drum", panes: "Let the light in", duster: "Wipe the board", aarti: "Circle the lamps", bell: "Ring the bell", bangles: "Slide the bangles apart", coins: "Tip out the gold", eyes: "Open your eyes", tiles: "Turn the tiles", wheel: "Pull the rope",
};

/** Days that belong to two people. */
const OURS = /wedding|nikah|engage|anniversary|love|valentine|roka|walima|reception|karwa|save the date|anand karaj/i;
const ORDER = { note: ["note", "date", "shows"], date: ["date", "note", "shows"], shows: ["shows", "date", "note"] } as const;

/** What someone sees when they open a card. `sample` shows the same thing without storing a reply; without a label it is being looked at inside another page. */
export default function Guest({ id, card, to, sample }: { id: string; card: Card; to: string; sample?: { label?: string; href?: string; onClick?: () => void } }) {
  const player = useRef<Player | null>(null);
  const front = useRef<HTMLElement>(null);
  const [st, setSt] = useState<PlayerState | null>(null);
  // the music starts with the tap that opens the card, and steps aside for a song on YouTube
  const muted = useMuted();
  const [song, setSong] = useState(false);
  const musical = card.music !== "none" || !!card.song || !!card.voice;
  const sound = musical && !muted;
  // a film song's main line leads the opening: the card waits for it, and takes its time from it
  const [asked, setAsked] = useState(false);
  const [over, setOver] = useState(false);
  /** The card was drawn with room for the player below it, and keeps that shape. */
  const [hadRoom, setHadRoom] = useState(false);
  const docked = !!card.tube?.opens && !card.song && !muted && !over;
  const lead = useMemo(() => { const tl = timelineOf(card); return tl.scenes[1].start - tl.hold; }, [card]);
  const [dated, setDated] = useState(false);
  const [name, setName] = useState(to);
  const [coming, setComing] = useState<"yes" | "no" | "maybe" | "">("");
  const [guests, setGuests] = useState(1);
  const [wish, setWish] = useState("");
  const [state, setState] = useState<"" | "sending" | "sent">("");
  const [error, setError] = useState("");
  const t = card.text;
  const pics = useMemo(() => album(card), [card]);
  const opened = !!st && !st.waiting;
  const roomy = useRef(docked);
  useEffect(() => {
    if (opened || roomy.current === docked) return;
    roomy.current = docked;
    void player.current?.refit();
    if (!docked && asked) player.current?.open();
  }, [docked, opened, asked]);
  const place = placeOf(card);
  const inside = !!sample && !sample.label;
  const primed = !!st?.ready;
  useEffect(() => { if (inside && primed) parent.postMessage("nyota:ready", location.origin); }, [inside, primed]);
  useEffect(() => { if (primed && sound) loadSound(card).catch(() => {}); }, [primed, sound, card]);
  useEffect(() => {
    document.documentElement.classList.toggle("sealed", !opened);
    return () => document.documentElement.classList.remove("sealed");
  }, [opened]);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => player.current?.setShown(e.isIntersecting));
    io.observe(front.current!);
    return () => io.disconnect();
  }, []);

  const reply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (card.rsvp && !coming) return setError("Please say whether you can come.");
    setError("");
    if (sample) return setState("sent");
    setState("sending");
    try {
      const res = await fetch(`/api/cards/${id}/rsvp`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, coming, guests, wish }) });
      if (!res.ok) throw new Error((await res.json()).error);
      setState("sent");
    } catch (x) {
      setState("");
      setError(x instanceof Error && !/fetch|JSON|network/i.test(x.message) ? x.message : "Your reply didn't go through. Please try again.");
    }
  };
  const calendar = () => {
    const ics = calendarFile(card, location.origin + location.pathname);
    if (ics) save(new Blob([ics], { type: "text/calendar" }), fileName(card, "ics"));
  };
  const ground = groundOf(card);
  const inlaid = !!ground && LOOKS[card.design].inset !== "low";
  // fireworks and lamps need the dark, so on a pale card they keep the photograph
  const dim = !!ground && !ground.dark && ["rocket", "lamps"].includes(card.journey.date);
  const own = pics.moments.filter((m) => m.own);
  const parts = {
    note: t.message && <NoteReveal card={card} shot={pics.message} />,
    date: t.date && (
      <Scene className={`date${dim ? " dim" : ""}`}>
        {(!ground || dim) && <Photo shot={pics.date} />}
        <div className="mid">
          <DateReveal card={card} onDone={() => setDated(true)} done={isSolemn(card) ? "Please join us on this day" : "Keep this day for us"} />
          <div className="after" data-on={dated || undefined}>
            {t.time && <p className="time">{t.time}</p>}
            {!isSolemn(card) && <Countdown card={card} />}
            {startOf(card) && <button className="plain" onClick={calendar}>Add to calendar</button>}
          </div>
        </div>
      </Scene>
    ),
    shows: <>
      {card.events.length > 0 && <Shows card={card} items={card.events.map((e, i) => ({ shot: pics.events[i], name: e.name, lines: [e.when, e.where].filter(Boolean) }))} />}
      {own.length > 0 && (card.events.length || own.length < 2 || card.journey.shows === "full"
        ? <Scene className="album" style={ground ? undefined : { backgroundImage: `url(${own[0].src})` }}><Prints shots={own} />{own.length > 1 && <p>Tap the photo for the next one</p>}</Scene>
        : <Shows card={card} items={own.map((shot) => ({ shot, name: "", lines: [] }))} />)}
    </>,
  };
  const where = <><h2>{t.venue || "The venue"}</h2>{t.address && <p>{t.address}</p>}<a className="plain" href={mapsUrl(card)} target="_blank" rel="noreferrer">Get directions</a></>;
  return (
    <main className="guest" style={lookOf(card)} data-ground={ground?.kind} data-tone={ground ? (ground.dark ? "dark" : "light") : undefined}>
      <section className="front" ref={front} data-dock={docked || hadRoom || undefined}>
        <Stage ref={player} card={card} width="fill" front gate sound={sound && !song} onState={setSt}
          label={`${card.occasion} card: ${[t.title, t.subtitle, t.message, t.date, t.time, place].filter(Boolean).join(". ")}`} />
        {!opened && <button className="tap" disabled={!st?.ready || asked} onClick={() => {
          if (!docked) return player.current?.open();
          player.current?.unlock();
          setAsked(true);
        }}><span>{to && !asked && <small>For {to}</small>}{asked ? "Starting your song" : st?.ready ? HOW[card.opener] : "Getting your card ready"}</span></button>}
        {st?.ended && <a className="cue" href="#story" onClick={inside ? (e) => { e.preventDefault(); document.getElementById("story")!.scrollIntoView(); } : undefined}>Scroll to read on<i /></a>}
      </section>
      {docked && primed && <SongDock tube={card.tube!} lead={lead} go={asked || opened} onPlay={setSong} onGone={() => setOver(true)}
        onStart={(at) => { setHadRoom(true); player.current?.open(at); }} />}
      {(musical || card.tube) && <button className="hush" aria-pressed={!muted} aria-label={muted ? "Turn sound on" : "Turn sound off"} onClick={() => setMuted(!muted)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z" fill="currentColor" />{!muted ? <path d="M15 9a4 4 0 0 1 0 6M17.500 6.500a8 8 0 0 1 0 11" /> : <path d="m15.500 9.500 5 5m0-5-5 5" />}</svg>
      </button>}
      {sample?.label && (sample.href ? <Link className="use" href={sample.href}>{sample.label}</Link> : <button className="use" onClick={sample.onClick}>{sample.label}</button>)}

      {opened && <div className="story" id="story">
        <MomentScene card={card} />
        {ORDER[card.journey.first].map((k, i) => <Fragment key={k}>{parts[k]}{i === 0 && card.tube && <Scene className="song">
          <Photo shot={pics.moments[0] ?? pics.close} />
          <div className="sleeve">
            <p>{OURS.test(card.occasion) ? "Our song" : "A song for today"}</p>
            <h2>{card.tube.title}</h2>
            {card.tube.from && card.tube.from !== card.tube.title && <p className="from">{card.tube.from}</p>}
            <TubePlayer tube={card.tube} shot={pics.moments[0] ?? pics.close} muted={muted} onPlay={(on) => { setSong(on); if (on) setOver(true); }} />
          </div>
        </Scene>}</Fragment>)}
        {card.place.length > 0 ? <Flight card={card} intro="Come and see the place">
          <p className="fly-who">{t.title}</p>{t.venue ? where : <h2>We&apos;ll see you here</h2>}{t.date && <p className="fly-when">{[t.date, t.time].filter(Boolean).join(", ")}</p>}
        </Flight> : place && (inlaid ? <Inlay card={card} shot={pics.venue} flip={card.events.length % 2 === 1}>{where}</Inlay> : <Scene className="event-shot venue">
          <Photo shot={pics.venue} />
          <div className="caption">{where}</div>
        </Scene>)}

        <Scene className="reply">
          {!ground && <Photo shot={own.length || !pics.moments[0] ? pics.close : pics.moments[0]} />}
          <div className="letter">
            {state === "sent" ? <p className="thanks" role="status">{sample ? "This is a sample card, so nothing was sent. On your own card, this reply would reach you." : `Thank you, ${name}. Your note is on its way.`}</p> : (
              <form onSubmit={reply}>
                <h2>{card.rsvp ? "Will you come?" : "Write back"}</h2>
                {card.rsvp && <div className="yes" role="group" aria-label="Will you come?">{([["yes", "Yes"], ["maybe", "Maybe"], ["no", "Can't"]] as const).map(([k, v]) => <button type="button" key={k} aria-pressed={coming === k} onClick={() => setComing(k)}>{v}</button>)}</div>}
                <label>Your name<input required maxLength={60} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>
                {(coming === "yes" || coming === "maybe") && <label>How many of you?<input type="number" min={1} max={20} value={guests || ""} onChange={(e) => setGuests(+e.target.value)} /></label>}
                <label>{card.rsvp ? "A note (optional)" : "Your message"}<textarea className="box" rows={3} maxLength={400} required={!card.rsvp} value={wish} onChange={(e) => setWish(e.target.value)} /></label>
                {error && <p className="problem" role="alert">{error}</p>}
                <button className="btn send-it" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send reply"}</button>
                <p className="note">Only the person who made this card can read it.</p>
              </form>
            )}
          </div>
          <div className="bye">{t.signoff && <p>{t.signoff}</p>}<h2>{t.title}</h2>{inside ? <span>Made with Nyota</span> : <Link href="/">Made with Nyota</Link>}</div>
        </Scene>
      </div>}
    </main>
  );
}
