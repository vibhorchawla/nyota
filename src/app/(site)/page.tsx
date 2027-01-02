import Link from "next/link";
import Foil from "@/components/Foil";
import Gallery from "@/components/Gallery";
import Hero from "@/components/Hero";
import Openings from "@/components/Openings";
import SampleFlight from "@/components/SampleFlight";
import Steps from "@/components/Steps";

const FUNCTIONS = [["mehndi", "Mehendi", "10 Feb, 4 pm"], ["canopy", "Sangeet", "11 Feb, 7 pm"], ["couplehands", "Pheras", "12 Feb, 8 pm"]];

export default function Home() {
  return (
    <main>
      <Hero />
      <SampleFlight />
      <section className="first-pick">
        <Gallery limit={10} behind="peacockrangoli" head={<>
          <div className="head">
            <div><h2>Pick a card. <em>Make it yours.</em></h2><p className="lead">Search any festival or family day, or start with what&apos;s coming up.</p></div>
            <Link className="more" href="/templates">See all templates</Link>
          </div>
        </>} />
      </section>
      <section className="band" id="how">
        <div className="wrap">
          <h2>From template <em>to invitation</em></h2>
          <Steps />
        </div>
      </section>
      <section className="band" id="openings">
        <div className="wrap">
          <h2>Thirty-seven ways in. <em>Tap a few.</em></h2>
          <Openings />
        </div>
      </section>
      <section className="band dark">
        <div className="wrap photos-band">
          <div>
            <h2>Your photos, <em>or ours for now</em></h2>
            <p className="lead">Add up to six of your own and each gets its moment. Wherever you leave a gap, Nyota picks a real photograph that fits: henna for the mehendi, a beach for the beach venue, a coffee for the café. Swap any of them.</p>
          </div>
          <div className="strip">
            {FUNCTIONS.map(([id, name, when]) => (
              // eslint-disable-next-line @next/next/no-img-element -- already sized for this use
              <figure key={id} className="tilts"><img src={`/photos/s/${id}.webp`} alt="" loading="lazy" /><figcaption><b>{name}</b>{when}</figcaption></figure>
            ))}
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap split">
          <div>
            <h2>The date is <em>theirs to find</em></h2>
            <p className="lead">Scratch it, pop it, tear it off the calendar. Every card hides its date and its note in a different way. Try a few here.</p>
          </div>
          <Foil />
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <ul className="claims">
            <li>No app for your guests</li>
            <li>No account to make one</li>
            <li>Their name on every link</li>
            <li>Replies only you can read</li>
            <li>Venue moved? Same link, new details</li>
          </ul>
        </div>
      </section>
      <section className="end">
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized for this use */}
        <img src="/photos/floating.webp" alt="" loading="lazy" />
        <h2>Who are <em>you inviting?</em></h2>
        <Link className="btn gold big" href="/create">Make a card</Link>
      </section>
    </main>
  );
}
