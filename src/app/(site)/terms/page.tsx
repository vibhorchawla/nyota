import type { Metadata } from "next";
import Link from "next/link";
import { MAIL } from "@/lib/contact";
import { CARD_RUPEES, FREE_CARDS } from "@/lib/price";

export const metadata: Metadata = { title: "Terms", description: "The rules for using Nyota, in plain words." };

export default function Page() {
  return (
    <main className="page">
      <div className="wrap prose">
        <h1>Terms</h1>
        <p className="lead">The rules for using Nyota, in plain words. Last updated 2 January 2027.</p>
        <h2>What you get</h2>
        <p>Nyota lets you make a digital card and send it as a link or a video. Each account can send {FREE_CARDS} cards free. Every card after that costs ₹{CARD_RUPEES}, paid once. See <Link href="/pricing">Pricing</Link>.</p>
        <h2>Your account</h2>
        <p>Keep your password to yourself, and give an email address that is really yours. The free cards are for each person, so please don&apos;t open several accounts to get more.</p>
        <h2>What you put in a card</h2>
        <p>Your words and photos stay yours. You let us store them and show them to people who open the card, and nothing else. Use only photos, recordings and songs you have the right to use, and ask the people in your photos first.</p>
        <p>Don&apos;t use Nyota to cheat, threaten or harass anyone, to pretend to be someone else, or to share anything unlawful. We may remove a card that does, and close the account.</p>
        <h2>Keeping cards online</h2>
        <p>We work to keep every card open, but no website can promise it will never stop for a while. Download the video if you want a copy of your own. Songs from YouTube may stop playing if their owner removes them.</p>
        <h2>Payments</h2>
        <p>Payments are in Indian rupees through Razorpay. How we give money back is on <Link href="/refunds">Refunds and delivery</Link>.</p>
        <h2>Questions</h2>
        <p>These terms follow the laws of India. Write to <a href={`mailto:${MAIL}`}>{MAIL}</a> about anything here.</p>
      </div>
    </main>
  );
}
