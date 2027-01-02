import type { Metadata } from "next";
import Link from "next/link";
import { CARD_RUPEES, FREE_CARDS } from "@/lib/price";

export const metadata: Metadata = { title: "Pricing", description: `Your first ${FREE_CARDS} cards are free. After that, each card is ₹${CARD_RUPEES}.` };

const IN = ["Every template and opening", "Your photos, song and voice message", "3D venue flight from your photos", "Replies from your guests", "The video to download", "Free changes after sending"];
const ASKED: [string, string][] = [
  ["Do I pay every month?", `No. You pay ₹${CARD_RUPEES} once for each card, only when you send it.`],
  ["Is it ₹70 for each guest?".replace("70", String(CARD_RUPEES)), "No. One card can go to as many guests as you like, each with their own name on the cover."],
  ["What can I do without paying?", `Make and watch any card. You need an account to send one, and your first ${FREE_CARDS} are free.`],
  ["How can I pay?", "With UPI, a debit or credit card, or net banking, through Razorpay."],
];

export default function Pricing() {
  return (
    <main className="page">
      <div className="wrap pricing">
        <h1>Your first {FREE_CARDS === 2 ? "two" : FREE_CARDS} cards are <em>free</em></h1>
        <p className="lead">After that, pay once for each card you send. Free and paid cards are exactly the same.</p>
        <div className="prices">
          <section><h2>First {FREE_CARDS} cards</h2><p className="price">₹0</p><p>One set for each account. Nothing to pay.</p><Link className="btn line big" href="/create">Make a card</Link></section>
          <section className="paid"><h2>Every card after</h2><p className="price">₹{CARD_RUPEES}<small> a card</small></p><p>Paid once, when you send it.</p><Link className="btn gold big" href="/create">Make a card</Link></section>
        </div>
        <h2>In every card</h2>
        <ul className="ticks">{IN.map((x) => <li key={x}>{x}</li>)}</ul>
        <h2>Questions</h2>
        <dl>{ASKED.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
        <p className="lead">See <Link href="/refunds">Refunds and delivery</Link>, or <Link href="/contact">write to us</Link>.</p>
      </div>
    </main>
  );
}
