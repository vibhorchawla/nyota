import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Draft from "@/components/Draft";
import Guest from "@/components/Guest";
import { templateById } from "@/lib/templates";

export async function generateMetadata({ params }: PageProps<"/demo/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: templateById(id)?.name ?? "Preview", robots: { index: false } };
}
/** A template, or the draft in this browser, exactly as a guest would meet it. */
export default async function Demo({ params }: PageProps<"/demo/[id]">) {
  const { id } = await params;
  if (id === "draft") return <Draft />;
  const t = templateById(id);
  if (!t) notFound();
  return <Guest id={t.id} card={t.card} to="" sample={{ href: `/create?template=${t.id}`, label: "Use this design" }} />;
}
