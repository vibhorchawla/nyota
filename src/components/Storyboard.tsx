"use client";
import { useEffect, useRef, useState } from "react";
import { FORMATS, MOMENTS, type Card } from "@/lib/card";
import { DESIGN_NAMES } from "@/lib/directions";
import { createFilm, timelineOf, type Scene } from "@/lib/engine/film";
import { useNear } from "./useNear";

const OPENS: Record<Card["opener"], string> = {
  doors: "Guests push the doors open.", envelope: "Guests break the wax seal.", curtain: "The velvet curtain gathers up.", ribbon: "Guests untie the ribbon.", bloom: "A lotus opens under their finger.",
  flame: "They light the first lamp.", scroll: "The scroll rolls apart.", mist: "They wipe the glass clear.", sparkler: "They light a sparkler.", powder: "They throw the colour.", balloons: "They let the balloons go.",
  shutter: "The camera shutter opens.", ripple: "They touch the water.", clouds: "The clouds part.", spotlight: "The spotlights find the names.",
  kite: "The kite is let go and climbs away.", rakhi: "The rakhi comes untied.", pot: "They break the butter pot.", flag: "The flag breaks open in a shower of petals.", pookalam: "Rings of flowers turn and open.", garland: "They draw the marigold strings aside.", twirl: "A mirror-work skirt whirls open.", embers: "The fire catches and burns a way through.", bananaleaf: "A banana leaf folds open.", sunrise: "They lift the sun out of the water.", sieve: "They find the moon through the sieve.", palmleaf: "The palm leaves turn over on their cord.", drum: "They beat the dhol.", panes: "The stained glass lights up and swings open.", duster: "They wipe the blackboard.", aarti: "The lamps are circled until the light opens.", bell: "They ring the temple bell.", bangles: "The glass bangles slide apart.", coins: "Gold coins pour away.", eyes: "They open their eyes to it.", tiles: "Star tiles turn over, one after another.", wheel: "They pull the rope and the wheel rolls.",
};
const NOTE: Record<Card["journey"]["note"], string> = {
  lens: "Seen through a round window that widens.", lamps: "Read by lighting a row of lamps.", mist: "Wiped clear of misted glass.", develop: "Turned over on an instant photo.",
  hold: "Press and hold, and colour floods in.", unfold: "Unfolded from a letter.", words: "Lit word by word as they scroll.",
};
const DATE: Record<Card["journey"]["date"], string> = {
  scratch: "Scratched out of gold leaf.", balloons: "Three balloons to pop.", tear: "Calendar pages to tear off.", flaps: "A departure board lands on it.", cards: "Playing cards to turn over.",
  ticket: "A ticket stub to tear.", rocket: "A firework writes it.", petals: "Petals to brush aside.", lamps: "Lamps to light, one by one.",
};
function caption(card: Card, s: Scene): [string, string] {
  switch (s.kind) {
    case "open": return ["The opening", OPENS[card.opener]];
    case "title": return [DESIGN_NAMES[card.design].name, `${DESIGN_NAMES[card.design].line}.`];
    case "photo": return card.photos.length ? [`Your photo ${s.n! + 1}`, "It gets a moment to itself."] : ["A picture of the day", "From our library. Yours can replace it."];
    case "message": return ["Your note", NOTE[card.journey.note]];
    case "event": return [card.events[s.n!]?.name || "A function", "With its own picture, time and place."];
    case "moment": return [MOMENTS[card.moment].name, `In 3D. ${MOMENTS[card.moment].line}.`];
    case "place": return ["The venue", `Flown through in 3D, from ${card.place.length} photo${card.place.length > 1 ? "s" : ""}. Guests steer it by scrolling.`];
    case "date": return ["The date", card.text.date ? DATE[card.journey.date] : "Still to be added."];
    default: return ["The goodbye", card.rsvp ? "Your closing line, then a place to reply." : "Your closing line."];
  }
}

/** Every scene of a card as a still from the finished film. */
export default function Storyboard({ card, only }: { card: Card; only?: number }) {
  const box = useRef<HTMLOListElement>(null);
  const [drawn, setDrawn] = useState<Card | null>(null);
  const near = useNear(box);
  const scenes = timelineOf(card).scenes.slice(0, only);
  const f = FORMATS[card.format];
  const width = 300;
  useEffect(() => {
    if (!near) return;
    let live = true;
    void createFilm(card, width).then(async (film) => {
      const { scenes: all, hold } = film.timeline;
      for (const [i, s] of all.slice(0, only).entries()) {
        if (!live) return;
        const ctx = box.current?.querySelectorAll("canvas")[i]?.getContext("2d");
        if (ctx) film.draw(ctx, s.kind === "open" ? hold : s.start + s.dur * (s.kind === "moment" ? 0.55 : 0.72), 4);
        await new Promise((r) => setTimeout(r));
      }
      if (live) setDrawn(card);
    });
    return () => { live = false; };
  }, [card, only, near]);
  return (
    <ol className="frames" ref={box} aria-busy={drawn !== card}>
      {scenes.map((s, i) => {
        const [name, line] = caption(card, s);
        return <li key={i}><canvas width={width} height={Math.round((width * f.h) / f.w)} role="img" aria-label={`Scene ${i + 1}: ${name}`} /><h3>{name}</h3><p>{line}</p></li>;
      })}
    </ol>
  );
}
