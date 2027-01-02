/** Puts someone's own facts on a template. Sample people, places and dates are taken out, never sent by mistake. */
import { monogramOf, sanitizeCard, type Card, type PlaceShot } from "./card";
import { newSeed } from "./rng";
import type { Template } from "./templates";

export type Facts = { about: string; names: string; date: string; time: string; venue: string; address: string };
const couple = (names: string) => names.trim().replace(/\s(?:&|and|weds|\+)\s/i, " & ");
type Words = Partial<Card["text"]>;
/** Cards whose headline is a greeting, so a name belongs in the closing line instead. */
const SIGNED: Record<string, string> = {
  "deep-utsav": "With love", "eid-moon": "Warm wishes", "snowed-in": "With love", "diwali-soiree": "Winner hosts next year", gulaal: "Old clothes only", "midnight-mile": "Bring your resolutions", ganpati: "Morya!", "new-keys": "Our door is open",
};
/** Cards whose sample words are about one particular person. */
const REWRITTEN: Record<string, (name: string) => Words> = {
  "little-cloud": (n) => ({ title: `Baby Shower for ${n}`, message: `Help us shower ${n} with love, advice and an unreasonable number of teddy bears.` }),
  "hello-world": (n) => ({ title: `Welcome, ${n}`, subtitle: "join us for the naming ceremony", message: "Sleeps a little, smiles a lot, and would very much like to meet you.", signoff: "With love, the new parents" }),
  "silver-thread": () => ({ kicker: "Still choosing each other", message: "Thank you for walking beside us. Please join us for an anniversary dinner and tell the old stories.", signoff: "With love" }),
  "in-loving-memory": () => ({ subtitle: "forever in our hearts", message: "Please join us in remembering a life full of kindness. Your presence and prayers will mean a great deal to us." }),
  "balloon-room": (n) => ({ title: `${n}'s Big Day`, kicker: "You're invited", subtitle: "cake, games and good company" }),
  "thirty-something": (n) => ({ title: `${n}'s Birthday`, subtitle: "good music, better company" }),
  "heart-letter": (n) => ({ title: `To ${n}` }),
  "opening-night": () => ({ subtitle: "be there when the doors open", message: "Join us for a first look, a short talk and long drinks. We'd love to have you in the room." }),
  "caps-off": (n) => ({ title: `${n} Did It!`, kicker: "Caps in the air", subtitle: "a graduation celebration", message: "The late nights paid off. Come and help us celebrate a very proud day.", signoff: "See you there" }),
  "salt-air": () => ({ message: "Bare feet and one big promise. Bring linen, sunscreen and your dancing knees." }),
  "rose-gate": () => ({ kicker: "Two rings, one yes" }),
};
const ASKS: Record<string, NonNullable<Template["ask"]>> = {
  "opening-night": { label: "What's opening?", hint: "Studio Forma Opens", needed: true },
  "heart-letter": { label: "Names", hint: "Priya" },
};

/** A template's own rules about names. One in another occasion's words brings its own, so the first design's don't apply. */
export const rules = (t: Template): Pick<Template, "sign" | "about" | "ask"> =>
  t.for ? { sign: t.sign, about: t.about, ask: t.ask } : { sign: SIGNED[t.id] ?? t.sign, about: REWRITTEN[t.id] ?? t.about, ask: ASKS[t.id] ?? t.ask };

/** What the name box is for on this template. */
export function nameFor(t: Template): { label: string; hint: string; needed: boolean } {
  const { sign, ask } = rules(t);
  if (sign) return { label: "From (optional)", hint: "The Sharma family", needed: false };
  if (ask) return { needed: false, ...ask };
  return { label: "Names", hint: t.card.text.title.includes("&") ? "Priya and Rohan" : "Priya", needed: true };
}

export function fill(t: Template, f: Facts, photos: string[], place: PlaceShot[] = []): Card {
  const name = couple(f.names);
  const { sign, about } = rules(t);
  const own: Words = sign
    ? { signoff: name ? `${t.card.rsvp ? "See you there" : sign}, ${name}` : sign }
    : { ...(name && { title: name }), ...(name || nameFor(t).needed ? about?.(name) : {}) };
  return sanitizeCard({
    ...t.card, photos, place, seed: newSeed(),
    events: t.card.events.map((e) => ({ name: e.name, when: "", where: "" })),
    text: {
      ...t.card.text, ...own, ...(!sign && name && { monogram: monogramOf(name) }),
      date: f.date.trim(), time: f.time.trim(), venue: f.venue.trim(), address: f.address.trim(), ...(f.about.trim() && { message: f.about.trim() }),
    },
  }, t.card);
}
