import Link from "next/link";
import Hero from "@/components/Hero";
import SampleFlight from "@/components/SampleFlight";

/** One thing to do here: make a card. */
export default function Home() {
  return (
    <main>
      <Hero />
      <SampleFlight />
      <section className="end">
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized for this use */}
        <img src="/photos/floating.webp" alt="" loading="lazy" />
        <h2>Who are <em>you inviting?</em></h2>
        <Link className="btn gold big" href="/create">Make a card</Link>
      </section>
    </main>
  );
}
