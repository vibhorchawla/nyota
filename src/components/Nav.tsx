"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { me, type Me } from "@/lib/account";
import Logo from "./Logo";

const LINKS = [["/templates", "Templates"], ["/#how", "How it works"], ["/#openings", "Openings"], ["/my", "My cards"]] as const;

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState<Me | null>();
  useEffect(() => { let live = true; void me().then((m) => live && setWho(m)); return () => { live = false; }; }, []);
  return (
    <header className="nav" data-open={open || undefined}>
      <Logo />
      <nav id="menu" aria-label="Main">
        {LINKS.map(([href, name]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>{name}</Link>)}
        {who === null && <span className="enter"><Link href="/login" aria-current={path === "/login" ? "page" : undefined} onClick={() => setOpen(false)}>Log in</Link><Link className="join" href="/signup" aria-current={path === "/signup" ? "page" : undefined} onClick={() => setOpen(false)}>Sign up</Link></span>}
        {who && <span className="enter"><Link href="/my" title={who.email} onClick={() => setOpen(false)}><i aria-hidden="true">{[...who.name][0]?.toUpperCase()}</i>{who.name.split(" ")[0]}</Link></span>}
      </nav>
      <Link className="btn gold small" href="/create">Make a card</Link>
      <button className="burger" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}><i /><i /></button>
    </header>
  );
}
