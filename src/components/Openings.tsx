"use client";
import { useState } from "react";
import type { Opener } from "@/lib/card";
import { templateById } from "@/lib/templates";
import Thumb from "./Thumb";

const SETS: { opener: Opener; name: string; line: string; from: string }[] = [
  { opener: "doors", name: "Carved doors", line: "They swing back and you walk through.", from: "new-keys" },
  { opener: "powder", name: "A fistful of colour", line: "It hangs in the air, then it's thrown.", from: "gulaal" },
  { opener: "scroll", name: "Sealed scroll", line: "Gilt rods roll apart on the names.", from: "noor" },
  { opener: "shutter", name: "Camera shutter", line: "Nine steel blades turn and open.", from: "caps-off" },
  { opener: "bloom", name: "Lotus", line: "A bud opens under your finger.", from: "kalyanam" },
  { opener: "balloons", name: "A wall of balloons", line: "Let go, and up they all drift.", from: "balloon-room" },
  { opener: "clouds", name: "Banks of cloud", line: "They part, and there's the moon.", from: "eid-moon" },
  { opener: "envelope", name: "Wax seal", line: "It cracks, and the letter lifts out.", from: "vow-window" },
  { opener: "sparkler", name: "Sparkler", line: "The sparks fill the whole screen.", from: "diwali-soiree" },
  { opener: "ripple", name: "Still water", line: "One touch, and rings spread to a sunset.", from: "salt-air" },
  { opener: "curtain", name: "Velvet curtain", line: "The jewel lets go and the cloth gathers.", from: "velvet-hour" },
  { opener: "mist", name: "Misted window", line: "A hand wipes the glass clear.", from: "snowed-in" },
  { opener: "ribbon", name: "Gilded gift", line: "The satin slips and the panels part.", from: "rose-gate" },
  { opener: "spotlight", name: "Spotlights", line: "Two beams search, then find their mark.", from: "opening-night" },
  { opener: "flame", name: "First flame", line: "One lamp catches and the dark lifts.", from: "deep-utsav" },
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
            <button className="tilts" aria-pressed={on} aria-label={`${s.name}: ${on ? "close" : "open"} it`} onClick={() => setOpen(on ? open.filter((o) => o !== s.opener) : [...open, s.opener])}>
              <Thumb id={t.id} card={t.card} width={400} play="tap" open={on} closed />
            </button>
            <h3>{s.name}</h3><p>{s.line}</p>
          </li>
        );
      })}
    </ul>
  );
}
