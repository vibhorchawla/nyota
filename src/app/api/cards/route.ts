import { restoreCard } from "@/lib/card";
import { whoIs } from "@/lib/server/accounts";
import { body, fail, limited } from "@/lib/server/http";
import { canSave, createCard, savePoster } from "@/lib/server/store";
import { TEMPLATES } from "@/lib/templates";

export async function POST(req: Request) {
  if (limited(req, "publish", 20)) return fail(429, "You've published several cards just now. Please wait a few minutes.");
  if (!canSave()) return fail(503, "Saving isn't set up on this site yet. The owner needs to connect a database.");
  const b = await body(req, 10_000_000);
  if (!b?.card) return fail(b ? 400 : 413, b ? "There's no card to publish." : "This card is too large to publish. Try fewer or smaller photos.");
  try {
    const made = await createCard(restoreCard(b.card, TEMPLATES[0].card), (await whoIs(req))?.id);
    await savePoster(made.id, b.poster);
    return Response.json(made, { status: 201 });
  } catch (e) {
    console.error("[nyota] publish failed:", (e as Error).message);
    return fail(500, "The card couldn't be saved on the server.");
  }
}
