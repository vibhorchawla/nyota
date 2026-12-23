"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Card, Opener } from "@/lib/card";
import { calendarFile, fileName, mapsUrl, placeOf, save, startOf } from "@/lib/invite";
import { album } from "@/lib/photos";
import type { Player, PlayerState } from "@/lib/player";
import Stage from "./Stage";
import { Countdown, Lens, lookOf, Photo, Prints, Scene, Scratch } from "./Story";

const HOW: Record<Opener, string> = {
  doors: "Tap the seal to open the doors", envelope: "Tap the seal to open", curtain: "Tap the jewel to draw the curtain", ribbon: "Tap the jewel to untie", bloom: "Touch the lotus", flame: "Touch the flame",
};

/** What someone sees when they open a card. `sample` shows the same thing without storing a reply. */
export default function Guest({ id, card, to, sample }: { id: string; card: Card; to: string; sample?: { label: string; href?: string; onClick?: () => void } }) {
  const player = useRef<Player | null>(null);
  const front = useRef<HTMLElement>(null);
  const [st, setSt] = useState<PlayerState | null>(null);
  const [sound, setSound] = useState(true);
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
  const place = placeOf(card);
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
  const own = pics.moments.filter((m) => m.own);
  return (
    <main className="guest" style={lookOf(card)}>
      <section className="front" ref={front}>
        <Stage ref={player} card={card} width="fill" front gate sound={sound} onState={setSt}
          label={`${card.occasion} card: ${[t.title, t.subtitle, t.message, t.date, t.time, place].filter(Boolean).join(". ")}`} />
        {!opened && <button className="tap" disabled={!st?.ready} onClick={() => player.current?.open()}><span>{to && <small>For {to}</small>}{st?.ready ? HOW[card.opener] : "Getting your card ready"}</span></button>}
        {st?.ended && <a className="cue" href="#story">Scroll to read on<i /></a>}
      </section>
      <button className="hush" aria-pressed={sound} aria-label={sound ? "Turn sound off" : "Turn sound on"} onClick={() => setSound(!sound)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z" fill="currentColor" />{sound ? <path d="M15 9a4 4 0 0 1 0 6M17.500 6.500a8 8 0 0 1 0 11" /> : <path d="m15.500 9.500 5 5m0-5-5 5" />}</svg>
      </button>
      {sample && (sample.href ? <Link className="use" href={sample.href}>{sample.label}</Link> : <button className="use" onClick={sample.onClick}>{sample.label}</button>)}

      {opened && <div className="story" id="story">
        {t.message && <Lens shot={pics.message}><p>{t.message}</p></Lens>}

        {t.date && <Scene className="date">
          <Photo shot={pics.date} />
          <div className="mid">
            <h2>{dated ? "Keep this day for us" : "Rub the gold to find the date"}</h2>
            <Scratch card={card} onDone={() => setDated(true)} />
            <div className="after" data-on={dated || undefined}>
              {t.time && <p className="time">{t.time}</p>}
              <Countdown card={card} />
              {startOf(card) && <button className="plain" onClick={calendar}>Add to calendar</button>}
            </div>
          </div>
        </Scene>}

        {card.events.map((e, i) => (
          <Scene className="event-shot" key={i}>
            <Photo shot={pics.events[i]} />
            <div className="caption"><h2>{e.name}</h2>{e.when && <p>{e.when}</p>}{e.where && <p>{e.where}</p>}</div>
          </Scene>
        ))}

        {own.length > 0 && <Scene className="album" style={{ backgroundImage: `url(${own[0].src})` }}><Prints shots={own} />{own.length > 1 && <p>Tap the photo for the next one</p>}</Scene>}

        {place && <Scene className="event-shot venue">
          <Photo shot={pics.venue} />
          <div className="caption"><h2>{t.venue || "The venue"}</h2>{t.address && <p>{t.address}</p>}
            <a className="plain" href={mapsUrl(card)} target="_blank" rel="noreferrer">Get directions</a></div>
        </Scene>}

        <Scene className="reply">
          <Photo shot={own.length || !pics.moments[0] ? pics.close : pics.moments[0]} />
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
          <div className="bye">{t.signoff && <p>{t.signoff}</p>}<h2>{t.title}</h2><Link href="/">Made with Nyota</Link></div>
        </Scene>
      </div>}
    </main>
  );
}
