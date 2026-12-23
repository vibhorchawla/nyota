import type { Metadata } from "next";
import Gallery from "@/components/Gallery";
export const metadata: Metadata = { title: "Templates", description: "Animated card designs for weddings, festivals, family days, birthdays and work events." };
export default function Templates() {
  return (
    <main className="page"><div className="wrap">
      <h1>Templates</h1>
      <p className="lead">Click one to open it the way a guest would. The names, dates and photographs are samples you replace.</p>
      <Gallery />
    </div></main>
  );
}
