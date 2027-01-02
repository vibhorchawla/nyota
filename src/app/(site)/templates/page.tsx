import type { Metadata } from "next";
import Gallery from "@/components/Gallery";
export const metadata: Metadata = { title: "Templates", description: "Animated invitation and greeting cards for every Indian festival, weddings, pujas, family days, birthdays and work events." };
export default function Templates() {
  return (
    <main className="page"><div className="wrap">
      <h1>Templates</h1>
      <p className="lead">Search your festival or programme, and see any card the way a guest would before you use it. The names, dates and photographs are samples you replace.</p>
      <Gallery />
    </div></main>
  );
}
