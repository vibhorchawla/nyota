"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { accountCards, logOut, me, type Me } from "@/lib/account";
import { forget, myCards, type Mine } from "@/lib/mine";
import type { Reply } from "@/lib/server/store";
import Thumb from "./Thumb";

function Replies({ m }: { m: Mine }) {
  const [list, setList] = useState<Reply[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    fetch(`/api/cards/${m.id}/rsvp`, { headers: { "x-owner-key": m.key } })
      .then(async (r) => {
        const d = await r.json();
        if (!live) return;
        if (r.ok) setList(d.replies.reverse());
        else setError(d.error);
      })
      .catch(() => live && setError("Replies couldn't be loaded. Refresh to try again."));
    return () => { live = false; };
  }, [m]);
  if (error) return <p className="problem">{error}</p>;
  if (!list) return <p className="note">Loading replies…</p>;
  if (!list.length) return <p className="note">No replies yet.</p>;
  const heads = list.filter((r) => r.coming === "yes").reduce((n, r) => n + r.guests, 0);
  const count = (k: Reply["coming"]) => list.filter((r) => r.coming === k).length;
  return (
    <>
      {m.card.rsvp && <p className="tally"><b>{heads}</b> coming, <b>{count("maybe")}</b> maybe, <b>{count("no")}</b> can&apos;t</p>}
      <ul className="replies">{list.map((r, i) => <li key={i}><b>{r.name}</b>{m.card.rsvp && <span>{r.coming === "yes" ? `Yes, ${r.guests}` : r.coming === "maybe" ? `Maybe, ${r.guests}` : "Can't come"}</span>}{r.wish && <p>{r.wish}</p>}</li>)}</ul>
    </>
  );
}

export default function MyCards() {
  const [list, setList] = useState<Mine[] | null>(null);
  const [note, setNote] = useState("");
  const [who, setWho] = useState<Me | null>(null);
  useEffect(() => {
    let live = true;
    const load = async () => {
      const user = await me();
      const kept: Mine[] | null = user ? await accountCards() : null;
      if (!live) return;
      const ids = new Set((kept ?? []).map((m) => m.id));
      setWho(user);
      setList([...(kept ?? []), ...myCards().filter((m) => !ids.has(m.id))]);
      if (user && !kept) setNote("The cards in your account couldn't be loaded. Refresh to try again.");
    };
    void load();
    return () => { live = false; };
  }, []);
  const remove = async (m: Mine) => {
    if (!confirm(`Delete “${m.card.text.title}” and its replies? The link will stop working. This can't be undone.`)) return;
    const res = await fetch(`/api/cards/${m.id}`, { method: "DELETE", headers: { "x-owner-key": m.key } }).catch(() => null);
    if (!res || (!res.ok && res.status !== 404)) return setNote("That card couldn't be deleted. Please try again.");
    forget(m.id);
    setList((l) => l && l.filter((x) => x.id !== m.id));
  };
  if (!list) return <p className="note" role="status">Loading your cards…</p>;
  const top = who ? <div className="whose"><p>Logged in as <b>{who.name}</b> <span>{who.email}</span></p><button className="btn line small" onClick={() => logOut().catch(() => setNote("You couldn't be logged out. Please try again."))}>Log out</button></div>
    : <div className="whose"><p>These cards are only on this browser. Log in to keep them and open them on any device.</p><Link className="btn rani small" href="/login">Log in</Link><Link className="btn line small" href="/signup">Sign up</Link></div>;
  if (!list.length) return <>{top}{note && <p className="problem" role="alert">{note}</p>}<div className="empty"><p>You haven&apos;t sent a card yet. Once you create a link, the card and its replies show up here.</p><p><Link className="btn rani" href="/create">Make a card</Link></p></div></>;
  return (
    <>
      {top}
      {note && <p className="problem" role="alert">{note}</p>}
      <ul className="mine">{list.map((m) => (
        <li key={m.id}>
          <Link href={`/c/${m.id}`}><Thumb id={`mine-${m.id}-${m.at}`} card={m.card} width={300} /></Link>
          <div>
            <h2>{m.card.text.title}</h2>
            <div className="row"><Link className="btn line small" href={`/studio?card=${m.id}`}>Edit or send</Link><Link className="btn line small" href={`/c/${m.id}`}>Open</Link><button className="btn line small" onClick={() => remove(m)}>Delete</button></div>
            <Replies m={m} />
          </div>
        </li>
      ))}</ul>
    </>
  );
}
