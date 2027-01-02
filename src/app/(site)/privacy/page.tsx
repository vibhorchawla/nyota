import type { Metadata } from "next";
import { MAIL } from "@/lib/contact";

export const metadata: Metadata = { title: "Privacy", description: "What Nyota keeps, why, and how to have it deleted." };

/** Google asks for this page before it lets everyone log in. Keep it true: change it when what the site stores changes. */
export default function Privacy() {
  return (
    <main className="page">
      <div className="wrap prose">
        <h1>Privacy</h1>
        <p className="lead">What Nyota keeps, why, and how to have it deleted. Last updated 2 January 2027.</p>
        <h2>If you make a card</h2>
        <p>We store the card you publish: its words, dates, places, photos, music and voice recordings. Anyone who has the card&apos;s link can open it, so share the link only with people you want to see it. Until you publish, your draft stays in your browser.</p>
        <h2>If you have an account</h2>
        <p>We store your name, your email address and the list of cards you&apos;ve made. If you use a password, we store only a scrambled form of it that can&apos;t be read back.</p>
        <p>If you continue with Google, Google sends us your name, your email address and an account number that lets us recognise you next time. We use these only to log you in and keep your cards together. We can&apos;t see your Google password, and we don&apos;t ask for your Gmail, contacts or files.</p>
        <h2>If you pay for a card</h2>
        <p>Razorpay takes the payment. We send it your name and email address to fill in its form, and it collects your phone number and your card, UPI or bank details itself. Those payment details never reach us. We keep the order number, the amount and which account paid, so your card stays unlocked and we can help with refunds.</p>
        <h2>If you reply to a card</h2>
        <p>We store the name, answer, number of guests and message you send. Only the person who made the card can read replies on the site.</p>
        <h2>Cookies and your browser</h2>
        <p>We use one cookie to keep you logged in for up to 30 days, and short-lived ones while you log in with Google. Your browser also remembers your drafts and the cards you made on it. We don&apos;t use advertising or tracking cookies.</p>
        <h2>Who else is involved</h2>
        <p>The site runs on Vercel and its data is stored in an Upstash database. Payments go through Razorpay, under its own privacy policy. If a card has a film song, it plays from YouTube, which receives your internet address and follows Google&apos;s own privacy policy. We use internet addresses for a short time to stop misuse. We don&apos;t sell your information or use it for advertising.</p>
        <h2>Deleting your information</h2>
        <p>Deleting a card in My cards also deletes its photos, recordings and replies. To have your account deleted, or to ask anything about your information, write to <a href={`mailto:${MAIL}`}>{MAIL}</a> from the email address you signed up with. Cards and accounts are otherwise kept until you delete them.</p>
      </div>
    </main>
  );
}
