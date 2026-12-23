"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { templateById } from "@/lib/templates";
import Thumb from "./Thumb";

const TRY = [
  ["Emerald wedding", "Wedding invitation for Priya and Rohan, 14 February 2027 at Taj Lawns, Hyderabad. Emerald and gold, palace doors."],
  ["Fifth birthday", "Myra is turning 5 on 20 March, 4 pm at Jumping Jacks. Balloons and lots of confetti."],
  ["Diwali wishes", "Happy Diwali from the Sharma family. Deep purple, diyas, santoor music."],
];
/** The word that changes, with the photograph that sits beside it. */
const TURNS = [["wedding", "couplehands"], ["birthday", "cake"], ["Diwali", "floating"], ["sangeet", "canopy"], ["graduation", "gradlanterns"], ["picnic", "picnic"]] as const;
const PRINTS = ["salt-air", "balloon-room", "kalyanam", "thirty-something", "rang-mahal", "hello-world"].map((id) => templateById(id)!);

export default function Hero() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => document.hidden || setAt((n) => (n + 1) % TURNS.length), 2600);
    return () => clearInterval(id);
  }, []);
  const go = () => router.push(prompt.trim() ? `/create?prompt=${encodeURIComponent(prompt.trim())}` : "/create");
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
        <p className="lead">Tell us about the day. Get a card made of real photographs and real materials that opens at a tap, plays like a film and collects the replies.</p>
        <form className="ask" onSubmit={(e) => { e.preventDefault(); go(); }}>
          <label className="sr" htmlFor="ask">Describe your card</label>
          <textarea id="ask" rows={2} maxLength={1500} value={prompt} onChange={(e) => setPrompt(e.target.value)}
            placeholder="Who is it for, what's the occasion, when and where?"
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(); } }} />
          <button className="btn rani">Make my card</button>
        </form>
        <div className="tries">{TRY.map(([name, text]) => <button key={name} type="button" onClick={() => setPrompt(text)}>{name}</button>)}<Link href="/create?templates">or pick a template</Link></div>
      </div>
      <ul className="taped">
        {PRINTS.map((t) => <li key={t.id}><Link href={`/demo/${t.id}`} aria-label={`Open ${t.name}, a ${t.card.occasion.toLowerCase()} card`}><Thumb id={t.id} card={t.card} width={360} /></Link></li>)}
      </ul>
    </section>
  );
}
