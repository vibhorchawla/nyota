import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./journey.css";
import "./solid.css";
import "./finder.css";
import "./sound.css";
import "./account.css";
import Gate from "@/components/Gate";
import Tilt from "@/components/Tilt";
import { googleReady } from "@/lib/server/google";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || "http://localhost:3000"),
  title: { default: "Nyota: invitations and ecards you open", template: "%s | Nyota" },
  description: "Pick a card, add your names, photos and venue, and get a film that opens at a tap and flies guests through the place in 3D. Send it as a link with RSVP or as a video.",
};
export const viewport: Viewport = { themeColor: "#8f0a4a", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}<Tilt /><Gate google={googleReady() || process.env.NODE_ENV === "development"} /></body>
    </html>
  );
}
