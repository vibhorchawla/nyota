import type { Metadata } from "next";
import Start from "@/components/Start";
export const metadata: Metadata = { title: "Make a card", description: "Pick a template, add your names, photos and venue, approve the plan and send it." };
export default function Create() {
  return <Start />;
}
