import type { Metadata } from "next";
import MyCards from "@/components/MyCards";
export const metadata: Metadata = { title: "My cards", robots: { index: false } };
export default function My() {
  return <main className="page"><div className="wrap"><h1>My cards</h1><p className="lead">Cards you&apos;ve sent from this browser. Clearing its site data removes your access to them.</p><MyCards /></div></main>;
}
