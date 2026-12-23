"use client";
import { useMemo } from "react";
import { DESIGNS, type Card, type Design } from "@/lib/card";
import { DESIGN_NAMES } from "@/lib/directions";
import { designsFor } from "@/lib/journey";
import Thumb from "./Thumb";

const ALL = Object.keys(DESIGNS) as Design[];

/** The maker's own card on each material, drawn by the real engine. */
export default function DesignPicker({ card, onPick }: { card: Card; onPick: (d: Design) => void }) {
  const { text, palette, world, seed, backdrop, font, occasion, photos } = card;
  const mark = JSON.stringify([text.title, text.kicker, text.subtitle, text.date, text.monogram, palette, world, seed, backdrop?.slice(-40), font, occasion, photos[0]?.slice(-40)]);
  const cards = useMemo(
    () => Object.fromEntries(ALL.map((d) => [d, { ...card, format: "9:16", design: d }])) as Record<Design, Card>,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `mark` is everything a still depends on
    [mark],
  );
  const suits = designsFor(card);
  const near = ALL.filter((d) => d === card.design || suits.includes(d));
  const tile = (d: Design) => (
    <button key={d} type="button" title={DESIGN_NAMES[d].line} aria-pressed={d === card.design} onClick={() => onPick(d)}>
      <Thumb id={`${d}${mark}`} card={cards[d]} width={200} play="never" /><span>{DESIGN_NAMES[d].name}</span>
    </button>
  );
  return (
    <fieldset className="mats">
      <legend>What the names are written on</legend>
      <div>{near.map(tile)}</div>
      <details><summary>Show every design</summary><div>{ALL.filter((d) => !near.includes(d)).map(tile)}</div></details>
    </fieldset>
  );
}
