"use client";
import { useMemo, useState } from "react";
import { PLACE_KINDS, type Card, type PlaceKind, type PlaceShot } from "@/lib/card";
import { PLACE_ORDER } from "@/lib/engine/flight";
import { loadImage } from "@/lib/engine/photo";
import { readDepth } from "@/lib/engine/depth";
import { farOf, nearOf } from "@/lib/engine/space";
import { shrinkImage } from "@/lib/media";
import { shotOf } from "@/lib/photos";
import { FlightLoop } from "./Flight";

/** Labelled places for pictures of the venue, with the flight they make playing beside them. */
export default function VenuePhotos({ card, place, onChange }: { card: Card; place: PlaceShot[]; onChange: (p: PlaceShot[]) => void }) {
  const [busy, setBusy] = useState<PlaceKind | null>(null);
  const [problem, setProblem] = useState("");
  const { palette, seed, text } = card;
  const look = JSON.stringify(palette);
  // rebuilt only when the pictures or colours change, not on every letter typed
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `look` stands for the palette
  const shown = useMemo(() => ({ ...card, place }), [place, look, seed, text.venue]);
  const put = (s: PlaceShot) => onChange([...place.filter((x) => x.kind !== s.kind), s]);
  const add = async (kind: PlaceKind, file: File) => {
    setBusy(kind);
    setProblem("");
    try {
      const photo = await shrinkImage(file);
      const im = await loadImage(photo);
      const depth = im && (await readDepth(im));
      const map = depth && (await loadImage(depth));
      put({ kind, photo, ...(im && { far: farOf(kind, im, map ? nearOf(map) : null) }), ...(depth && { depth }) });
    } catch (e) {
      setProblem(e instanceof Error ? e.message : "That picture couldn't be opened. Please try another.");
    }
    setBusy(null);
  };
  return (
    <div className="venue-set">
      <p className="note">Add one to four clear, wide photos of the place. We turn them into a drone-style flight that guests steer by scrolling. Use photos you took or have permission to use.</p>
      <ul>
        {PLACE_ORDER.map((kind) => {
          const s = place.find((x) => x.kind === kind);
          const { name, hint } = PLACE_KINDS[kind];
          const aim = (x: number, y: number) => s && put({ ...s, far: [Math.round(Math.min(0.95, Math.max(0.05, x)) * 100) / 100, Math.round(Math.min(0.95, Math.max(0.05, y)) * 100) / 100] });
          const [fx, fy] = s?.far ?? [0.5, 0.5];
          return (
            <li key={kind}>
              {s ? (
                <div className="aim">
                  <button type="button" aria-label={`${name}: where the camera heads. Arrow keys move it.`}
                    onClick={(e) => { if (!e.detail) return; const r = e.currentTarget.getBoundingClientRect(); aim((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }}
                    onKeyDown={(e) => { const d = { ArrowLeft: [-0.03, 0], ArrowRight: [0.03, 0], ArrowUp: [0, -0.03], ArrowDown: [0, 0.03] }[e.key]; if (d) { e.preventDefault(); aim(fx + d[0], fy + d[1]); } }}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- a picture from this device */}
                    <img src={shotOf(s.photo).src} alt="" />
                    <i style={{ left: `${fx * 100}%`, top: `${fy * 100}%` }} />
                  </button>
                </div>
              ) : (
                <label className="drop">
                  <input type="file" accept="image/*" disabled={!!busy} aria-label={`Add a photo: ${name}`} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void add(kind, f); }} />
                  <span>{busy === kind ? "Reading depth…" : "Add photo"}</span>
                </label>
              )}
              <div><b>{name}</b><span>{s ? "The dot is where the camera heads. Tap the furthest point to move it." : hint}</span>
                {s && <button type="button" className="btn line small" onClick={() => onChange(place.filter((x) => x.kind !== kind))}>Remove</button>}</div>
            </li>
          );
        })}
      </ul>
      {place.length > 0 && <figure><FlightLoop card={shown} /><figcaption>Your flight</figcaption></figure>}
      {problem && <p className="problem" role="alert">{problem}</p>}
    </div>
  );
}
