"use client";
import { useState } from "react";
import { templateById } from "@/lib/templates";
import { lookOf, Scratch } from "./Story";

const card = templateById("rang-mahal")!.card;
/** The date reveal from a real card, to try on the home page. */
export default function Foil() {
  const [done, setDone] = useState(false);
  return <div className="foil" style={lookOf(card)}><Scratch card={card} onDone={() => setDone(true)} />{done && <p role="status">That&apos;s how your guests find out.</p>}</div>;
}
