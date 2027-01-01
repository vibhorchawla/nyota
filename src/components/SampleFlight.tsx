"use client";
import Link from "next/link";
import type { Card } from "@/lib/card";
import { templateById } from "@/lib/templates";
import Flight from "./Flight";

const card: Card = { ...templateById("rang-mahal")!.card, place: [{ kind: "above", photo: "citypalace" }, { kind: "front", photo: "stepgate" }, { kind: "inside", photo: "redcarpet" }] };
/** The flight on the home page, over sample pictures. It carries on from the opening: same studio, same lettering. */
export default function SampleFlight() {
  return (
    <div id="flight">
      <Flight card={card} intro="Scroll to fly in">
        <h2>Fly them <em>to your venue</em></h2>
        <p>Add photos of the place and your guests fly through them like this. This sample was made from three photos.</p>
        <Link className="btn gold big" href="/create">Make a card</Link>
      </Flight>
    </div>
  );
}
