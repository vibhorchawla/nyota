import type { Metadata } from "next";
import Link from "next/link";
import { MAIL } from "@/lib/contact";

export const metadata: Metadata = { title: "Contact", description: "How to reach Nyota." };

export default function Page() {
  return (
    <main className="page">
      <div className="wrap prose">
        <h1>Contact</h1>
        <p className="lead">Questions about a card, a payment or your account.</p>
        <p>Write to <a href={`mailto:${MAIL}`}>{MAIL}</a>. If it&apos;s about a payment, tell us the date you paid and the email address you log in with. Please don&apos;t send card numbers, UPI PINs or passwords.</p>
        <p>You may find your answer in <Link href="/refunds">Refunds and delivery</Link>, <Link href="/pricing">Pricing</Link> or <Link href="/privacy">Privacy</Link>.</p>
      </div>
    </main>
  );
}
