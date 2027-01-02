"use client";
import Link from "next/link";
import { Fragment, useDeferredValue, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { MAKE } from "@/lib/account";
import { MOMENTS } from "@/lib/card";
import { bestOf, comingUp, designsOf, FESTIVALS_INDEX, festivalById, longDate, shortDate, type Festival } from "@/lib/festivals";
import { search, type Hit } from "@/lib/search";
import { GROUPS, TEMPLATES, type Group, type Template } from "@/lib/templates";
import { WAYS } from "@/lib/ways";
import See from "./See";
import Thumb from "./Thumb";

/** What someone is looking at, kept by the page so it's all still there when they come back. */
export type Find = { q: string; group: Group | "All"; shown: number };
const PAGE = 20;
export const FIRST: Find = { q: "", group: "All", shown: PAGE };

/** A few from every occasion first, so the page shows the range. */
const MIXED = TEMPLATES.map((t) => ({ t, n: TEMPLATES.filter((x) => x.group === t.group).indexOf(t) })).sort((a, b) => a.n - b.n || GROUPS.indexOf(a.t.group) - GROUPS.indexOf(b.t.group)).map((x) => x.t);
const ASKED = ["wedding", "engagement", "mehendi", "housewarming", "naming-ceremony", "birthday", "satyanarayan-katha", "baby-shower", "shop-opening"].map((id) => festivalById(id)!);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const YEAR = MONTHS.map((name, i) => ({ name, days: FESTIVALS_INDEX.filter((x) => x.on && +x.on.slice(0, 2) === i + 1).sort((a, b) => a.on!.localeCompare(b.on!)) }));

/** Today, once we're on someone's own device. */
const today = () => new Date().toDateString();
const useToday = () => useSyncExternalStore(() => () => {}, today, () => "");

type Item = { t: Template; x?: Festival; name: string; line: string };
const makeIt = (t: Template) => `/create?template=${t.id}${t.for ? `&for=${t.for}` : ""}`;

type Props = {
  find: Find; onFind: (f: Find) => void;
  /** Choose a design here. Without it, choosing one leads to the page where cards are made. */
  onUse?: (t: Template) => void;
  /** Show only this many until someone searches. */
  limit?: number;
  year?: boolean;
};

/** Search for a day by any of its names, and the designs for it. */
export default function Finder({ find, onFind, onUse, limit, year }: Props) {
  const { q, group, shown } = find;
  const box = useRef<HTMLDivElement>(null);
  const typed = useDeferredValue(q);
  const now = useToday();
  const [seen, setSeen] = useState<{ list: Template[]; at: number } | null>(null);
  const soon = useMemo(() => (now ? comingUp(new Date(now), 9) : []), [now]);
  const [all, setAll] = useState(false);
  const found = useMemo(() => {
    if (!typed.trim()) return null;
    const { hits, close, lead } = search(typed);
    const top = lead ? hits[0] : undefined;
    const items = (hits: Hit[]): Item[] => hits.flatMap((h) => (h.day ? bestOf(h.day) : h.cards).map((t) => ({ t, x: h.day, name: h.day?.name ?? t.card.occasion, line: h.day?.on ? shortDate(h.day.on) : WAYS[t.card.opener] })));
    return {
      close, day: top?.day,
      main: top?.day ? designsOf(top.day).map((t): Item => ({ t, x: top.day, name: WAYS[t.card.opener], line: t.card.moment === "none" ? t.card.occasion : `then ${MOMENTS[t.card.moment].name.toLowerCase()} in 3D` })) : [],
      more: items(top ? hits.slice(1) : hits),
    };
  }, [typed]);

  const look = (q: string) => {
    onFind({ ...find, q, shown: PAGE });
    // picked from lower down, the answer is up by the box
    if ((box.current?.getBoundingClientRect().top ?? 0) < 0) box.current?.scrollIntoView({ block: "start" });
  };
  const browse = (limit ? MIXED : group === "All" ? MIXED : TEMPLATES).filter((t) => group === "All" || t.group === group);
  const cards = (list: Item[]) => (
    <ul className="grid">
      {list.map(({ t, name, line }, i) => {
        const see = () => setSeen({ list: list.map((x) => x.t), at: i });
        const which = `${t.card.occasion} design: ${WAYS[t.card.opener]}`;
        return (
          <li key={`${t.id} ${t.for ?? ""} ${name}`}>
            <Link className="stand" prefetch={false} tabIndex={-1} aria-hidden="true" href={`/demo/${t.id}${t.for ? `?for=${t.for}` : ""}`}
              onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); see(); }}><Thumb id={t.id} card={t.card} width={360} /><i /></Link>
            <p><b>{name}</b><span>{line}</span></p>
            <div className="do">
              <button className="btn gold small" aria-label={`See the ${which}`} onClick={see}>See it</button>
              {onUse ? <button className="btn line small" aria-label={`Use this ${which}`} onClick={() => onUse(t)}>Use it</button> : <Link className="btn line small" href={makeIt(t)} aria-label={`Use this ${which}`}>Use it</Link>}
            </div>
          </li>
        );
      })}
    </ul>
  );
  const more = (n: number) => n > shown && <p className="more-row"><button className="btn line" onClick={() => onFind({ ...find, shown: shown + PAGE })}>Show more</button></p>;
  const asked = <div className="chips asked" role="group" aria-label="Often searched">{ASKED.map((x) => <button key={x.id} onClick={() => look(x.name)}>{x.name}</button>)}</div>;
  const day = found?.day;
  const total = found ? found.main.length + found.more.length : 0;

  return (
    <div className="finder">
      <div ref={box} className="seek">
        <form role="search" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
          <input type="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={80} aria-label="Search festivals and programmes" placeholder="Try Holi or griha pravesh" value={q} onChange={(e) => onFind({ ...find, q: e.target.value, shown: PAGE })} />
          {q && <button type="button" aria-label="Clear the search" onClick={() => look("")}>×</button>}
        </form>
      </div>
      <p className="sr" role="status">{found ? (total ? `${total} designs for ${typed}` : `Nothing found for ${typed}`) : ""}</p>

      {!found && (
        <>
          {soon.length > 0 && (
            <div className="leaves" role="group" aria-label="Coming up">
              {soon.map((x) => <button key={x.id} onClick={() => look(x.name)}><i aria-hidden="true"><b>{MONTHS[+x.on!.slice(0, 2) - 1].slice(0, 3)}</b>{+x.on!.slice(3)}</i><span>{x.name}</span><span className="sr">, {shortDate(x.on!)}</span></button>)}
            </div>
          )}
          {asked}
          <div className="chips kinds" role="group" aria-label="Kind of card">
            {(["All", ...GROUPS] as const).map((g) => <button key={g} aria-pressed={g === group} onClick={() => onFind({ q: "", group: g, shown: PAGE })}>{g}</button>)}
          </div>
          {cards(browse.slice(0, limit ?? shown).map((t) => ({ t, name: t.card.occasion, line: WAYS[t.card.opener] })))}
          {!limit && more(browse.length)}
        </>
      )}

      {found && (
        <div className="found" data-stale={typed !== q || undefined}>
          {day && (
            <>
              <div className="found-day"><h2>{day.name}</h2><p>{[day.on && longDate(day.on), day.where, `${found.main.length} ${found.main.length === 1 ? "design" : "designs"}`].filter(Boolean).map((s, i) => <Fragment key={i}><span>{s}</span> </Fragment>)}</p></div>
              {cards(found.main)}
            </>
          )}
          {found.close && <p className="empty">We don&apos;t know “{typed.trim().slice(0, 40)}” yet.{found.more.length ? " These come closest." : ""} Try another spelling, a month or a state, or <button className="btn line small" onClick={() => look("")}>see every design</button></p>}
          {found.close && !found.more.length && asked}
          {found.more.length > 0 && (
            <>
              {!found.close && <h3>{day ? "You might also like" : `Cards for “${typed.trim().slice(0, 40)}”`}</h3>}
              {cards(found.more.slice(0, shown))}
              {more(found.more.length)}
            </>
          )}
        </div>
      )}

      {year && (
        <details className="extra year" open={all} onToggle={(e) => setAll(e.currentTarget.open)}>
          <summary><b>Every festival of 2027, month by month</b><span>Days set by the moon can fall a day earlier or later where you live.</span></summary>
          <div>{YEAR.map((m) => <section key={m.name}><h3>{m.name}</h3><ul>{m.days.map((x) => <li key={x.id}><button onClick={() => look(x.name)}><i>{+x.on!.slice(3)}</i>{x.name}</button></li>)}</ul></section>)}</div>
        </details>
      )}
      {seen && <See {...seen} onMove={(at) => setSeen({ ...seen, at })} onClose={() => setSeen(null)} onUse={onUse ?? ((t) => dispatchEvent(new CustomEvent(MAKE, { detail: makeIt(t) })))} />}
    </div>
  );
}
