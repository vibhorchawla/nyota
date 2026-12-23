import Link from "next/link";
import Foil from "@/components/Foil";
import Gallery from "@/components/Gallery";
import Hero from "@/components/Hero";
import Openings from "@/components/Openings";

const FUNCTIONS = [["mehndi", "Mehendi", "10 Feb, 4 pm"], ["canopy", "Sangeet", "11 Feb, 7 pm"], ["couplehands", "Pheras", "12 Feb, 8 pm"]];

export default function Home() {
  return (
    <main>
      <Hero />
      <section className="band" id="openings">
        <div className="wrap">
          <h2>Fifteen ways in. Tap any of them.</h2>
          <Openings />
        </div>
      </section>
      <section className="band dark">
        <div className="wrap photos-band">
          <div>
            <h2>Your photos, or ours until you have them</h2>
            <p className="lead">Add up to six pictures of your own and each gets its moment. Wherever you leave a gap, Nyota fills it with a real photograph that suits: henna for the mehendi, lights for the sangeet. Swap any of them whenever you like.</p>
            <Link className="btn gold" href="/create">Make a card</Link>
          </div>
          <div className="strip">
            {FUNCTIONS.map(([id, name, when]) => (
              // eslint-disable-next-line @next/next/no-img-element -- already sized for this use
              <figure key={id}><img src={`/photos/s/${id}.webp`} alt="" loading="lazy" /><figcaption><b>{name}</b>{when}</figcaption></figure>
            ))}
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap split">
          <div>
            <h2>No two cards play the same</h2>
            <p className="lead">After the names, every design has its own path. One guest lights lamps to read your note, another turns over an instant photo. One pops balloons for the date, another waits for a departure board to land on it. Try a few here.</p>
            <p className="tries">Open a whole card as a guest: <Link href="/demo/rang-mahal">a palace wedding</Link> <Link href="/demo/gulaal">Holi</Link> <Link href="/demo/midnight-mile">New Year</Link></p>
          </div>
          <Foil />
        </div>
      </section>
      <section className="band tint">
        <div className="wrap">
          <div className="head"><h2>Start from a finished design</h2><Link className="more" href="/templates">See all templates</Link></div>
          <Gallery limit={5} />
        </div>
      </section>
      <section className="band" id="how">
        <div className="wrap split">
          <div><h2>From a sentence to a sent card</h2><p className="lead">Your guests don&apos;t need an app or an account.</p></div>
          <dl>
            <div><dt>Describe it</dt><dd>Names, date, place, mood, colours. Write it how you&apos;d tell a friend, in any language.</dd></div>
            <div><dt>Change anything</dt><dd>Ask in chat, or edit the words, colours, photographs and music yourself.</dd></div>
            <div><dt>Send a link or a video</dt><dd>The link opens at a tap, carries each guest&apos;s name and shows directions. The MP4 is ready for WhatsApp and Reels.</dd></div>
            <div><dt>Collect replies</dt><dd>Yes, no or maybe, how many are coming, and a note only you can read. Venue moved? The same link shows the new details.</dd></div>
          </dl>
        </div>
      </section>
      <section className="end">
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized for this use */}
        <img src="/photos/floating.webp" alt="" loading="lazy" />
        <h2>Who are you inviting?</h2>
        <Link className="btn gold" href="/create">Make a card</Link>
      </section>
    </main>
  );
}
