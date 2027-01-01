"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { templateById } from "@/lib/templates";
import Thumb from "./Thumb";

/** The word that changes, with the photograph that sits beside it. */
const TURNS = [["wedding", "couplehands"], ["birthday", "cake"], ["Diwali", "floating"], ["sangeet", "canopy"], ["graduation", "gradlanterns"], ["picnic", "picnic"]] as const;
const PRINTS = ["salt-air", "balloon-room", "kalyanam", "thirty-something", "rang-mahal", "hello-world"].map((id) => templateById(id)!);

export default function Hero() {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => document.hidden || setAt((n) => (n + 1) % TURNS.length), 2600);
    return () => clearInterval(id);
  }, []);
  const [word, photo] = TURNS[at];
  return (
    <section className="hero">
      <div className="pitch">
        <h1>
          <span className="sr">Invitations and cards for every occasion, as good as the day itself</span>
          <span aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized for this use */}
            For the <span className="turn" key={word}><img src={`/photos/s/${photo}.webp`} alt="" />{word}</span> <em>you&apos;ll talk about for years</em>
          </span>
        </h1>
        <p className="lead">Pick a card, add your names and a few photos of the venue. Guests open it with a tap, fly through the place in 3D and send their reply.</p>
        <div className="begin"><Link className="btn rani big" href="/create">Pick a card</Link><a className="more" href="#flight">See a venue in 3D</a></div>
      </div>
      <ul className="taped">
        {PRINTS.map((t) => <li key={t.id}><Link href={`/demo/${t.id}`} aria-label={`Open ${t.name}, a ${t.card.occasion.toLowerCase()} card`}><Thumb id={t.id} card={t.card} width={360} /></Link></li>)}
      </ul>
    </section>
  );
}
