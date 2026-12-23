"use client";
/* Five ways to lay out the functions, or the maker's own photos when there are none. */
import { useRef, useState, type CSSProperties } from "react";
import type { Card } from "@/lib/card";
import type { Shot } from "@/lib/photos";
import { groundOf, LOOKS } from "@/lib/engine/designs";
import { Inlay, Photo, Scene } from "./Story";

export type Item = { shot: Shot; name: string; lines: string[] };
const Caption = ({ it }: { it: Item }) => (it.name ? <div className="cap"><h2 style={{ "--n": Math.max(6, ...it.name.split(/\s+/).map((w) => w.length)) } as CSSProperties}>{it.name}</h2>{it.lines.map((l) => <p key={l}>{l}</p>)}</div> : null);

function Reel({ items }: { items: Item[] }) {
  const row = useRef<HTMLDivElement>(null);
  const go = (d: number) => row.current?.scrollBy({ left: d * (row.current.firstElementChild as HTMLElement).offsetWidth, behavior: "smooth" });
  return (
    <Scene className="reel">
      <Photo shot={items[0].shot} className="far" />
      <div className="strip-row" ref={row} tabIndex={0} role="group" aria-label="Swipe sideways to see each one">
        {items.map((it, i) => <article key={i}><Photo shot={it.shot} /><Caption it={it} /></article>)}
      </div>
      {items.length > 1 && <div className="turns"><button aria-label="Previous" onClick={() => go(-1)}>←</button><span>Swipe across</span><button aria-label="Next" onClick={() => go(1)}>→</button></div>}
    </Scene>
  );
}

function Deck({ items }: { items: Item[] }) {
  const [top, setTop] = useState(0);
  const [off, setOff] = useState(-1);
  const n = items.length;
  const next = () => {
    if (n < 2 || off >= 0) return;
    setOff(top);
    // the card leaves, then the pile settles
    setTimeout(() => { setTop((top + 1) % n); setOff(-1); }, 480);
  };
  return (
    <Scene className="pack">
      <Photo shot={items[top].shot} className="far" />
      <button className="pile" onClick={next} aria-label={`${items[top].name || "Photo"}, ${top + 1} of ${n}${n > 1 ? ". Show the next" : ""}`}>
        {items.map((it, i) => {
          const d = (i - top + n) % n;
          return <article key={i} data-off={off === i || undefined} style={{ "--d": d, zIndex: n - d } as CSSProperties}><Photo shot={it.shot} /><Caption it={it} /></article>;
        })}
      </button>
      {n > 1 && <p className="hint">{top + 1} of {n}. Tap the card for the next</p>}
    </Scene>
  );
}

function Cord({ items }: { items: Item[] }) {
  return (
    <Scene className="cord">
      <Photo shot={items[0].shot} className="far" />
      <div className="pegged">
        {items.map((it, i) => (
          <figure key={i} style={{ "--lean": `${[-3, 2.4, -1.6, 3, -2.4, 1.6][i % 6]}deg`, "--i": i } as CSSProperties}>
            <svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q150 46 300 4" /></svg>
            <b className="bulb" /><b className="bulb two" />
            <div className="print"><i className="peg" /><div className="inset"><Photo shot={it.shot} /></div>{it.name && <figcaption><strong>{it.name}</strong>{it.lines.map((l) => <span key={l}>{l}</span>)}</figcaption>}</div>
          </figure>
        ))}
      </div>
    </Scene>
  );
}

const ARCH: Partial<Record<Card["frame"], string>> = {
  cusp: "M0,1L0,.34Q0,.27 .07,.25Q.07,.17 .18,.155Q.2,.08 .33,.075Q.43,.065 .5,0Q.57,.065 .67,.075Q.8,.08 .82,.155Q.93,.17 .93,.25Q1,.27 1,.34L1,1Z",
  gothic: "M0,1L0,.4C0,.22 .24,.12 .5,0C.76,.12 1,.22 1,.4L1,1Z",
};
function Windows({ items, card }: { items: Item[]; card: Card }) {
  const path = ARCH[card.frame];
  return (
    <div className="windows" data-shape={path ? "path" : card.frame === "arch" ? "arch" : "plain"}>
      {path && <svg width="0" height="0" aria-hidden="true"><clipPath id="jharokha" clipPathUnits="objectBoundingBox"><path d={path} /></clipPath></svg>}
      {items.map((it, i) => (
        <Scene key={i} className={`bay${i % 2 ? " right" : ""}`}>
          <div className="gilt"><div className="view"><Photo shot={it.shot} /></div></div>
          <Caption it={it} />
        </Scene>
      ))}
    </div>
  );
}

export default function Shows({ card, items }: { card: Card; items: Item[] }) {
  switch (card.journey.shows) {
    case "reel": return <Reel items={items} />;
    case "deck": return <Deck items={items} />;
    case "string": return <Cord items={items} />;
    case "windows": return <Windows items={items} card={card} />;
    default: return items.map((it, i) => (groundOf(card) && LOOKS[card.design].inset !== "low" && it.name ? (
      <Inlay key={i} card={card} shot={it.shot} flip={i % 2 === 1}><h2>{it.name}</h2>{it.lines.map((l) => <p key={l}>{l}</p>)}</Inlay>
    ) : (
      <Scene className="event-shot" key={i}>
        <Photo shot={it.shot} />
        {it.name && <div className="caption"><h2>{it.name}</h2>{it.lines.map((l) => <p key={l}>{l}</p>)}</div>}
      </Scene>
    )));
  }
}
