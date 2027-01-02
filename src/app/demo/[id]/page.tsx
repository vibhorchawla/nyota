import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Draft from "@/components/Draft";
import Guest from "@/components/Guest";
import { dressed, festivalById } from "@/lib/festivals";
import { templateById } from "@/lib/templates";

/** `?for=onam` shows a design in the words of a day it wasn't made for. */
async function asked({ params, searchParams }: PageProps<"/demo/[id]">) {
  const [{ id }, { for: day }] = await Promise.all([params, searchParams]);
  const t = templateById(id);
  return t && dressed(t, festivalById(typeof day === "string" ? day : undefined));
}

export async function generateMetadata(props: PageProps<"/demo/[id]">): Promise<Metadata> {
  return { title: (await asked(props))?.card.occasion ?? "Preview", robots: { index: false } };
}
/** A template (`?see=1` inside the preview, which has buttons of its own), or the draft in this browser, exactly as a guest would meet it. */
export default async function Demo(props: PageProps<"/demo/[id]">) {
  if ((await props.params).id === "draft") return <Draft />;
  const t = await asked(props);
  if (!t) notFound();
  return <Guest id={t.id} card={t.card} to="" sample={(await props.searchParams).see ? {} : { href: `/create?template=${t.id}${t.for ? `&for=${t.for}` : ""}`, label: "Use this design" }} />;
}
