"use client";
import type { Card } from "@/lib/card";
import { templateById } from "@/lib/templates";
import Flight from "./Flight";
import { lookOf } from "./Story";

const card: Card = { ...templateById("rang-mahal")!.card, place: [{ kind: "above", photo: "citypalace" }, { kind: "front", photo: "stepgate" }, { kind: "inside", photo: "redcarpet" }] };
/** The flight on the home page, over sample pictures. */
export default function SampleFlight() {
  return (
    <div id="flight" style={lookOf(card)}>
      <Flight card={card} intro="Scroll to fly in" ahead="150% 0px">
        <p className="fly-who">Only if you add venue photos</p>
        <h2>Fly them to your venue</h2>
        <p>Nyota reads how far away everything in each photo is, then flies through it. This sample was made from three photos.</p>
      </Flight>
    </div>
  );
}
