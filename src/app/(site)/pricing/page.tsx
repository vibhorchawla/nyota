/* eslint-disable @next/next/no-img-element -- these are already small, ready-sized files */
import type { Metadata } from "next";
import Link from "next/link";
import { shotOf } from "@/lib/photos";
import { CARD_RUPEES, FREE_CARDS } from "@/lib/price";

export const metadata: Metadata = { title: "Pricing", description: `Your first ${FREE_CARDS} cards are free. After that, each card is ₹${CARD_RUPEES}.` };

/** Real cards, as their makers see them: the middle one stands in front. */
const CARDS = ["diwali-soiree", "shubh-lagna", "gulaal"];
const SHOWN: [string, string, string][] = [
  ["mandapsky", "Fly through the venue", "Add photos of the place and guests travel through it in 3D."],
  ["ringhands", "Your photos", "Or real photographs we pick to suit your day."],
  ["guitar", "Your song and voice", "Add a song, record a message, or keep our tune."],
];
const ALSO = ["Every template and opening", "Replies from your guests", "The video to download", "Free changes after sending"];
const ASKED: [string, string][] = [
  ["Do I pay every month?", `No. You pay ₹${CARD_RUPEES} once for each card, only when you send it.`],
  ["Is it ₹70 for each guest?".replace("70", String(CARD_RUPEES)), "No. One card can go to as many guests as you like, each with their own name on the cover."],
  ["What can I do without paying?", `Make and watch any card. You need an account to send one, and your first ${FREE_CARDS} are free.`],
  ["How can I pay?", "With UPI, a debit or credit card, or net banking, through Razorpay."],
];

export default function Pricing() {
  return (
    <main className="page pricing">
      <section className="tariff">
        <div className="tariff-photo" aria-hidden="true"><img src={shotOf("lakepalace").src} alt="" /></div>
        <div className="wrap">
          <div className="tariff-say">
            <h1>Your first {FREE_CARDS === 2 ? "two" : FREE_CARDS} cards are <em>free</em></h1>
            <p className="lead">After that, pay once for each card you send. Free and paid cards are exactly the same.</p>
          </div>
          <div className="fan" aria-hidden="true">{CARDS.map((x) => <img key={x} src={`/stills/${x}.webp`} alt="" />)}</div>
        </div>
      </section>
      <div className="wrap">
        <div className="prices">
          <section><h2>First {FREE_CARDS} cards</h2><p className="price">₹0</p><p>For every account, with nothing to pay.</p><Link className="btn rani big" href="/create">Make a card</Link></section>
          <section className="paid"><h2>Every card after</h2><p className="price">₹{CARD_RUPEES}<small>a card</small></p><p>Paid once, when you send it. Share it with as many guests as you like.</p><p className="ways">UPI, cards or net banking</p></section>
        </div>
        <h2 className="part">In every card</h2>
        <div className="shown">{SHOWN.map(([ref, name, what]) => { const p = shotOf(ref); return <figure key={ref}><img src={p.src} alt="" loading="lazy" style={{ objectPosition: `${p.fx * 100}% ${p.fy * 100}%` }} /><figcaption><b>{name}</b>{what}</figcaption></figure>; })}</div>
        <ul className="ticks">{ALSO.map((x) => <li key={x}>{x}</li>)}</ul>
        <div className="asked-of">
          <h2 className="part">Questions</h2>
          <dl>{ASKED.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
          <p>More in <Link href="/refunds">Refunds and delivery</Link>, or <Link href="/contact">write to us</Link>.</p>
        </div>
      </div>
    </main>
  );
}
