import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Guest from "@/components/Guest";
import { getCard, getPoster } from "@/lib/server/store";

export async function generateMetadata({ params }: PageProps<"/c/[id]">): Promise<Metadata> {
  const { id } = await params;
  const p = await getCard(id);
  if (!p || p.draft) return { title: "Card not found" };
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const base = process.env.NEXT_PUBLIC_SITE_URL || `${h.get("x-forwarded-proto")?.split(",")[0] ?? "http"}://${host}`;
  const { title, date } = p.card.text;
  const description = p.card.rsvp ? ["You're invited", date].filter(Boolean).join(", ") : "A card for you. Tap to open.";
  const images = (await getPoster(id)) ? [{ url: `${base}/api/cards/${id}/poster`, width: 1200, height: 630 }] : undefined;
  return {
    title: { absolute: title }, description, robots: { index: false },
    openGraph: { title, description, images }, twitter: { card: "summary_large_image", title, description, images },
  };
}
export default async function CardPage({ params, searchParams }: PageProps<"/c/[id]">) {
  const { id } = await params;
  const { to } = await searchParams;
  const p = await getCard(id);
  if (!p || p.draft) notFound();
  return <Guest id={id} card={p.card} to={typeof to === "string" ? to.slice(0, 50) : ""} />;
}
