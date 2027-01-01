"use client";
import Link from "next/link";
import { useState } from "react";
import { GROUPS, TEMPLATES, type Group } from "@/lib/templates";
import Thumb from "./Thumb";

export default function Gallery({ limit }: { limit?: number }) {
  const [group, setGroup] = useState<Group | "All">(limit ? "Weddings" : "All");
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = TEMPLATES.filter((t) => (group === "All" || t.group === group) && words.every((w) => `${t.name} ${t.tags} ${t.card.occasion}`.toLowerCase().includes(w)));
  return (
    <>
      <div className="filters">
        <div role="group" aria-label="Occasion">
          {(limit ? GROUPS : (["All", ...GROUPS] as const)).map((g) => <button key={g} aria-pressed={g === group} onClick={() => setGroup(g)}>{g}</button>)}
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
