"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { restoreCard, type Card } from "@/lib/card";
import { loadPreview } from "@/lib/mine";
import { TEMPLATES } from "@/lib/templates";
import Guest from "./Guest";
import Logo from "./Logo";

export default function Draft() {
  const router = useRouter();
  const [card, setCard] = useState<Card | null | undefined>();
  useEffect(() => {
    const id = setTimeout(() => {
      const d = loadPreview();
      setCard(d && restoreCard(d, TEMPLATES[0].card));
    });
    return () => clearTimeout(id);
  }, []);
  if (card) return <Guest id="draft" card={card} to="" sample={{ label: "Close preview", onClick: () => { window.close(); setTimeout(() => router.push("/studio"), 200); } }} />;
  return <main className="studio-wait"><Logo /><p>{card === undefined ? "Opening your card…" : <>There&apos;s no card to preview in this browser. <Link href="/create">Pick a template</Link></>}</p></main>;
}
