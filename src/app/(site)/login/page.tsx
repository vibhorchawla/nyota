import type { Metadata } from "next";
import { connection } from "next/server";
import AuthForm from "@/components/AuthForm";
import { safeNext } from "@/lib/server/accounts";
import { googleReady } from "@/lib/server/google";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };
export default async function Page({ searchParams }: PageProps<"/login">) {
  await connection();
  const q = await searchParams;
  // while building the site the button shows before its keys are in place
  return <main className="page"><AuthForm key={q.connect ? "connect" : "login"} mode={q.connect ? "connect" : "login"} next={safeNext(q.next)} google={googleReady() || process.env.NODE_ENV === "development"} error={typeof q.error === "string" ? q.error : ""} /></main>;
}
