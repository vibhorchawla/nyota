"use client";
import Link from "next/link";
import type { Card } from "@/lib/card";
import { templateById } from "@/lib/templates";
import Flight from "./Flight";

const card: Card = {
  ...templateById("rang-mahal")!.card,
  place: [
    { kind: "above", photo: "seaofclouds", far: [0.67, 0.3] }, { kind: "above", photo: "lakepalace", far: [0.5, 0.48] }, { kind: "front", photo: "marblearch", far: [0.485, 0.72] },
    { kind: "inside", photo: "redcorridor", far: [0.51, 0.52] }, { kind: "inside", photo: "mandaptent", far: [0.51, 0.72] }, { kind: "inside", photo: "stagewarm", far: [0.53, 0.68] },
  ],
};
/** The flight on the home page, over sample pictures. Each one is a different camera move. */
export default function SampleFlight() {
  return (
    <div id="flight">
      <Flight card={card} intro="Scroll to fly in">
        <h2>Fly them <em>to your venue</em></h2>
        <p>Add up to four photos of the place and your guests fly through them like this. This sample uses six.</p>
        <Link className="btn gold big" href="/create">Make a card</Link>
      </Flight>
    </div>
  );
}
