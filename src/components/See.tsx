"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { MOMENTS } from "@/lib/card";
import type { Template } from "@/lib/templates";
import { WAYS } from "@/lib/ways";
import Thumb from "./Thumb";

type Props = {
  /** The designs it was opened from, to step through. */
  list: Template[]; at: number; onMove: (at: number) => void;
  onUse: (t: Template) => void; onClose: () => void;
};

/** A design opened and scrolled as a guest would, before anyone decides on it. The search stays as it was underneath. */
export default function See({ list, at, onMove, onUse, onClose }: Props) {
  const t = list[at];
  const key = `${t.id} ${t.for ?? ""}`;
  const box = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const then = useRef<(() => void) | null>(null);
  // which design has finished getting ready; until then its picture stands in
  const [ready, setReady] = useState("");
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });

  // the phone's own back button closes this, and doesn't lose the search
  const back = useCallback((after?: () => void) => { then.current = after ?? null; history.back(); }, []);
  useEffect(() => {
    const el = box.current!;
    el.showModal();
    // the page underneath hasn't moved, so the browser needn't put it back, least of all after a design is chosen
    history.scrollRestoration = "manual";
    if (!history.state?.seeing) history.pushState({ seeing: true }, "");
    const gone = () => {
      el.close();
      close.current();
      then.current?.();
      setTimeout(() => { history.scrollRestoration = "auto"; }, 300);
    };
    addEventListener("popstate", gone);
    document.documentElement.classList.add("seeing");
    return () => { removeEventListener("popstate", gone); document.documentElement.classList.remove("seeing"); };
  }, []);
  useEffect(() => {
    const hear = (e: MessageEvent) => { if (e.source === frame.current?.contentWindow && e.data === "nyota:ready") setReady(key); };
    addEventListener("message", hear);
    // shown anyway if the card never says so
    const id = setTimeout(() => setReady(key), 9000);
    return () => { removeEventListener("message", hear); clearTimeout(id); };
  }, [key]);

  const step = (d: number, name: string) => <button className="see-step" disabled={!list[at + d]} aria-label={`${name} design`} onClick={() => onMove(at + d)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d < 0 ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"} /></svg></button>;
  return (
    <dialog ref={box} className="see" aria-labelledby="see-name" onCancel={(e) => { e.preventDefault(); back(); }}>
      <div className="see-phone">
        <div className="see-screen">
          {ready !== key && <><Thumb key={`p ${key}`} id={t.id} card={t.card} width={360} play="never" /><p>Getting the card ready</p></>}
          <iframe ref={frame} key={key} title={`${t.card.occasion} card, as a guest sees it`} data-ready={ready === key || undefined}
            src={`/demo/${t.id}?see=1${t.for ? `&for=${t.for}` : ""}`}
            onLoad={(e) => e.currentTarget.contentWindow?.addEventListener("keydown", (k) => { if (k.key === "Escape") back(); })} />
        </div>
      </div>
      <button className="see-back" onClick={() => back()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>Back to designs</button>
      <div className="see-words">
        <h2 id="see-name">{t.card.occasion}</h2>
        <ol>
          <li><b>Tap it open</b><span>{WAYS[t.card.opener]}</span></li>
          <li><b>Scroll down</b><span>{t.card.moment === "none" ? "The note and the date, one by one" : `${MOMENTS[t.card.moment].name} in 3D, then the note and the date`}</span></li>
          <li><b>Make it yours</b><span>Your names, dates and photos replace the samples</span></li>
        </ol>
        <div className="see-do">
          {list.length > 1 && step(-1, "Previous")}
          <button className="btn gold big" onClick={() => back(() => onUse(t))}>Use this design</button>
          {list.length > 1 && step(1, "Next")}
        </div>
        {list.length > 1 && <p role="status">Design {at + 1} of {list.length}</p>}
      </div>
    </dialog>
  );
}
