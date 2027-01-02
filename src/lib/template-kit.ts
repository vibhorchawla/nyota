import { monogramOf, type Card, type CardEvent, type DateBy, type First, type Moment, type Note, type Palette, type Show } from "./card";
import type { PhotoId } from "./photos";
import { soundsOfDesign } from "./sounds";

export const GROUPS = ["Weddings", "Festivals", "Pujas", "Special days", "Family", "Birthdays", "Work & parties"] as const;
export type Group = (typeof GROUPS)[number];
export type Words = Partial<Card["text"]>;

export type Template = {
  id: string;
  name: string;
  group: Group;
  /** Words the built-in designer and the search box match on. */
  tags: string;
  card: Card;
  /** The headline is a greeting, so a name belongs in the closing line, after this. */
  sign?: string;
  /** Sample words that are about one particular person, written again for someone else. */
  about?: (name: string) => Words;
  /** What the name box asks for, when it isn't simply names. */
  ask?: { label: string; hint: string; needed?: boolean };
  /** Set when the card speaks for another occasion than the one it was designed for. */
  for?: string;
};

type Look = Pick<Card, "world" | "opener" | "design" | "particle" | "frame" | "font"> & { moment: Moment; journey: [Note, DateBy, Show, First]; cover: PhotoId };

export function pal(sky: [string, string, string], deep: string, foil: string, bloom: [string, string, string], leaf: string, paper: string, paperInk: string, ink: string): Palette {
  return { sky, deep, foil, bloom, leaf, paper, paperInk, ink };
}
export const ev = (name: string, when: string, where: string): CardEvent => ({ name, when, where });
export function make(id: string, name: string, group: Group, occasion: string, tags: string, look: Look, palette: Palette, words: Words & { title: string }, events: CardEvent[] = [], rsvp = true, own: Pick<Template, "sign" | "about" | "ask"> = {}): Template {
  const { journey: [note, date, shows, first], cover, moment, ...rest } = look;
  const sounds = soundsOfDesign(id);
  if (!sounds) throw new Error(`${id} has no music. Give it a line in sounds.ts.`);
  const text: Card["text"] = {
    kicker: "", subtitle: "", message: "", date: "", time: "", venue: "", address: "", signoff: "", monogram: monogramOf(words.title), ...words,
  };
  return { id, name, group, tags, ...own, card: { v: 1, template: id, occasion, format: "9:16", ...rest, music: sounds.music, ...(sounds.song && { tube: sounds.song }), journey: { note, date, shows, first }, moment, seed: [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7), palette, text, events, rsvp, photos: [], place: [], backdrop: cover } };
}
