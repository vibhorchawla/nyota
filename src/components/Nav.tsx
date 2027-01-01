"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Logo from "./Logo";

const LINKS = [["/templates", "Templates"], ["/my", "My cards"]] as const;

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  // the first page has one thing to press, and it isn't up here
  if (path === "/") return <header className="nav" data-home><Logo /></header>;
  return (
    <header className="nav" data-open={open || undefined}>
      <Logo />
      <nav id="menu" aria-label="Main">
        {LINKS.map(([href, name]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>{name}</Link>)}
      </nav>
      <Link className="btn gold small" href="/create">Make a card</Link>
      <button className="burger" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}><i /><i /></button>
    </header>
  );
}
