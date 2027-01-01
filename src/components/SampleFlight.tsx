"use client";
import { templateById } from "@/lib/templates";
import Flight from "./Flight";
import { lookOf } from "./Story";

const { card } = templateById("rang-mahal")!;
/** The flight on the home page, over sample pictures. */
export default function SampleFlight() {
  return (
    <div id="flight" style={lookOf(card)}>
      <Flight card={card} intro="Scroll to fly in">
        <p className="fly-who">Made from three photos</p>
        <h2>Fly them to your venue</h2>
        <p>Add a view from far away, the entrance and the hall. Nyota gives them depth and turns them into one drone-style shot. These are sample places.</p>
      </Flight>
    </div>
  );
}
