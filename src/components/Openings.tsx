"use client";
import { useState } from "react";
import type { Opener } from "@/lib/card";
import { templateById } from "@/lib/templates";
import { WAYS } from "@/lib/ways";
import Thumb from "./Thumb";

/** Twenty of the ways in, as many kinds as the page can hold. */
const SETS: { opener: Opener; line: string; from: string }[] = [
  { opener: "doors", line: "They swing back and you walk through.", from: "new-keys" },
  { opener: "pot", line: "One crack, and it pours down the screen.", from: "janmashtami" },
  { opener: "bangles", line: "A wall of them slides apart.", from: "nari" },
  { opener: "embers", line: "Paper catches and burns away to the names.", from: "lohri-night" },
  { opener: "garland", line: "Draw them aside like a curtain.", from: "gudi-padwa" },
  { opener: "envelope", line: "It cracks, and the letter lifts out.", from: "vow-window" },
  { opener: "kite", line: "One tug, let go, and the sky clears.", from: "patang" },
  { opener: "sieve", line: "Find it, then lower the brass.", from: "karwa-chauth" },
  { opener: "coins", line: "The whole heap tips and pours away.", from: "dhanteras" },
  { opener: "panes", line: "The panes light up and swing wide.", from: "easter-light" },
  { opener: "twirl", line: "It spins out and flares away.", from: "garba-raat" },
  { opener: "bananaleaf", line: "It folds open along its spine.", from: "pongal-o-pongal" },
  { opener: "rakhi", line: "The knot slips and the silk falls open.", from: "raksha-bandhan" },
  { opener: "drum", line: "Three beats, and the skin bursts.", from: "bihu-rang" },
  { opener: "aarti", line: "Circle it until the light opens.", from: "durga-puja" },
  { opener: "tiles", line: "They turn over, one after another.", from: "milad" },
  { opener: "sunrise", line: "Lift the sun out of dark water.", from: "chhath" },
  { opener: "pookalam", line: "It turns ring by ring and opens.", from: "onam" },
  { opener: "powder", line: "It hangs in the air, then it's thrown.", from: "gulaal" },
  { opener: "scroll", line: "Gilt rods roll apart on the names.", from: "noor" },
];

export default function Openings() {
  const [open, setOpen] = useState<string[]>([]);
  return (
    <ul className="openings">
      {SETS.map((s) => {
        const on = open.includes(s.opener);
        const t = templateById(s.from)!;
        return (
          <li key={s.opener}>
            <button className="tilts" aria-pressed={on} aria-label={`${WAYS[s.opener]}: ${on ? "close" : "open"} it`} onClick={() => setOpen(on ? open.filter((o) => o !== s.opener) : [...open, s.opener])}>
              <Thumb id={t.id} card={t.card} width={400} play="tap" open={on} closed />
            </button>
            <h3>{WAYS[s.opener]}</h3><p>{s.line}</p>
          </li>
        );
      })}
    </ul>
  );
}
