import { restoreCard } from "@/lib/card";
import { design } from "@/lib/server/designer";
import { body, fail, limited } from "@/lib/server/http";
import { TEMPLATES } from "@/lib/templates";

export const maxDuration = 240;

export async function POST(req: Request) {
  if (limited(req, "generate", 40)) return fail(429, "That's a lot of designs at once. Please try again in a few minutes.");
  const b = await body(req, 60_000);
  const prompt = typeof b?.prompt === "string" ? b.prompt.trim().slice(0, 2000) : "";
  if (prompt.length < 2) return fail(400, "Tell us what to change.");
  if (!b?.card) return fail(400, "Pick a template first, then ask for changes to it.");
  const current = restoreCard(b.card, TEMPLATES[0].card);
  return Response.json(await design(prompt, current, typeof b.provider === "string" ? b.provider : undefined));
}
