"use client";
import { useRef, useState } from "react";
import type { DateBy } from "@/lib/card";
import { shotOf } from "@/lib/photos";
import { templateById } from "@/lib/templates";
import DateReveal from "./DateReveal";
import { lookOf } from "./Story";
import { useNear } from "./useNear";

const TRY: { way: DateBy; name: string; from: string; photo: string }[] = [
  { way: "petals", name: "Petals", from: "rang-mahal", photo: "darkroses" },
  { way: "flaps", name: "Departure board", from: "salt-air", photo: "wetsand" },
  { way: "rocket", name: "Firework", from: "midnight-mile", photo: "hillcity" },
  { way: "tear", name: "Calendar", from: "vow-window", photo: "vaulted" },
  { way: "scratch", name: "Gold leaf", from: "noor", photo: "mosquedome" },
];
/** The date reveals from real cards, to try on the home page. */
export default function Foil() {
  const [at, setAt] = useState(0);
  const [done, setDone] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const near = useNear(box);
  const t = TRY[at];
  const card = templateById(t.from)!.card;
  return (
    <div>
      <div className="foil" ref={box} style={{ ...lookOf(card), backgroundImage: `linear-gradient(rgb(0 0 0 / .62), rgb(0 0 0 / .74)), url(${shotOf(t.photo).small})` }}>
        {near && <DateReveal key={at} card={{ ...card, journey: { ...card.journey, date: t.way } }} onDone={() => setDone(true)} done={done ? "Keep this day for us" : ""} />}
      </div>
      <div className="chips" role="group" aria-label="Ways to find the date">{TRY.map((x, i) => <button key={x.way} type="button" aria-pressed={i === at} onClick={() => { setAt(i); setDone(false); }}>{x.name}</button>)}</div>
    </div>
  );
}
