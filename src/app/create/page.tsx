import type { Metadata } from "next";
import Start from "@/components/Start";
export const metadata: Metadata = { title: "Make a card", description: "Tell us the occasion, choose from four designs, approve the plan and send it." };
export default function Create() {
  return <Start />;
}
