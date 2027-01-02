import type { Metadata } from "next";
import { MAIL } from "@/lib/contact";
import { CARD_RUPEES, FREE_CARDS } from "@/lib/price";

export const metadata: Metadata = { title: "Refunds and delivery", description: "How cards are delivered, and when you get your money back." };

export default function Page() {
  return (
    <main className="page">
      <div className="wrap prose">
        <h1>Refunds and delivery</h1>
        <p className="lead">How cards are delivered, and when you get your money back. Last updated 2 January 2027.</p>
        <h2>Delivery</h2>
        <p>Cards are digital, so nothing is posted to you. Your link is ready as soon as the payment goes through and your photos have uploaded, usually within a minute. You can download the video on the same page.</p>
        <h2>When we refund</h2>
        <p>Write to us within 7 days of paying and we&apos;ll return the full ₹{CARD_RUPEES} if:</p>
        <ul>
          <li>you paid but your card or its link didn&apos;t work, and we couldn&apos;t fix it</li>
          <li>you were charged twice, or paid by mistake and haven&apos;t sent a card with it</li>
        </ul>
        <p>Once a card has been made and works, we can&apos;t refund it because you changed your mind. You can still change its words, photos and design free. Your first {FREE_CARDS} cards cost nothing, so you can try everything before paying.</p>
        <h2>If a payment fails</h2>
        <p>If money left your account but your card wasn&apos;t unlocked, open the card again and press the button: we check for the payment first, so you won&apos;t be charged twice. A payment that never reached us is returned by your bank or Razorpay.</p>
        <h2>How to ask</h2>
        <p>Write to <a href={`mailto:${MAIL}`}>{MAIL}</a> from the email address you signed up with, and tell us the date you paid. Approved refunds go back to the card, UPI or bank you paid from, usually in 5 to 7 working days.</p>
      </div>
    </main>
  );
}
