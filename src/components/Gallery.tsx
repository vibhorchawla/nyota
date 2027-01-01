"use client";
import Link from "next/link";
import { useState } from "react";
import { GROUPS, TEMPLATES, type Group } from "@/lib/templates";
import Thumb from "./Thumb";

/** A few from every occasion, so the first page shows the range. */
const MIXED = TEMPLATES.map((t) => ({ t, n: TEMPLATES.filter((x) => x.group === t.group).indexOf(t) })).sort((a, b) => a.n - b.n || GROUPS.indexOf(a.t.group) - GROUPS.indexOf(b.t.group)).map((x) => x.t);

export default function Gallery({ limit }: { limit?: number }) {
  const [group, setGroup] = useState<Group | "All">("All");
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = (limit ? MIXED : TEMPLATES).filter((t) => (group === "All" || t.group === group) && words.every((w) => `${t.name} ${t.tags} ${t.card.occasion}`.toLowerCase().includes(w)));
  return (
    <>
      <div className="filters">
        <div role="group" aria-label="Occasion">
          {(["All", ...GROUPS] as const).map((g) => <button key={g} aria-pressed={g === group} onClick={() => setGroup(g)}>{g}</button>)}
        </div>
        {!limit && <input type="search" aria-label="Search templates" placeholder="Search, e.g. nikah" value={q} onChange={(e) => setQ(e.target.value)} />}
      </div>
      <ul className="grid">
        {list.slice(0, limit).map((t) => (
          <li key={t.id}>
            <Link className="stand" href={`/demo/${t.id}`} aria-label={`Open ${t.name}`}><Thumb id={t.id} card={t.card} width={360} /><i /></Link>
            <div><p><b>{t.name}</b><span>{t.card.occasion}</span></p><Link href={`/create?template=${t.id}`} aria-label={`Use ${t.name}`}>Use it</Link></div>
          </li>
        ))}
      </ul>
      {!list.length && <p className="empty">No template matches that. Try another word, or <button className="btn line small" onClick={() => { setQ(""); setGroup("All"); }}>see them all</button>.</p>}
    </>
  );
}
