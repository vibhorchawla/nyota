import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./journey.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || "http://localhost:3000"),
  title: { default: "Nyota: invitations and ecards you open", template: "%s | Nyota" },
  description: "Describe your occasion and get a film of real photographs that opens at a tap, with your names, photos and music. Send it as a link with RSVP or as a video.",
};
export const viewport: Viewport = { themeColor: "#8f0a4a", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
