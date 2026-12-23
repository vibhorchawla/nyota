"use client";
import { useState } from "react";
import type { Opener } from "@/lib/card";
import { templateById } from "@/lib/templates";
import Thumb from "./Thumb";

const SETS: { opener: Opener; name: string; line: string; from: string }[] = [
  { opener: "doors", name: "Carved doors", line: "They swing back and you walk through.", from: "new-keys" },
  { opener: "envelope", name: "Wax seal", line: "It cracks, and the letter lifts out.", from: "heart-letter" },
  { opener: "curtain", name: "Velvet curtain", line: "The jewel lets go and the cloth gathers.", from: "midnight-mile" },
  { opener: "ribbon", name: "Gilded gift", line: "The satin slips and the panels part.", from: "snowed-in" },
  { opener: "bloom", name: "Lotus", line: "A bud opens under your finger.", from: "ganpati" },
  { opener: "flame", name: "First flame", line: "One lamp catches and the dark lifts.", from: "in-loving-memory" },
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
            <button aria-pressed={on} aria-label={`${s.name}: ${on ? "close" : "open"} it`} onClick={() => setOpen(on ? open.filter((o) => o !== s.opener) : [...open, s.opener])}>
              <Thumb id={t.id} card={t.card} width={400} play="tap" open={on} closed />
            </button>
            <h3>{s.name}</h3><p>{s.line}</p>
          </li>
        );
      })}
    </ul>
  );
}
