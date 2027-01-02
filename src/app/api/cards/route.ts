import { restoreCard } from "@/lib/card";
import { whoIs } from "@/lib/server/accounts";
import { body, fail, limited } from "@/lib/server/http";
import { cardsLeft, charging, spend } from "@/lib/server/pay";
import { canSave, createCard, getCard, removeCard, savePoster } from "@/lib/server/store";
import { TEMPLATES } from "@/lib/templates";

const PAY = "You've used your free cards. Pay for this one to send it.";

/** `more` says photos or recordings follow: the card stays closed until the update that finishes it. */
export async function POST(req: Request) {
  if (limited(req, "publish", 20)) return fail(429, "You've published several cards just now. Please wait a few minutes.");
  if (!canSave()) return fail(503, "Saving isn't set up on this site yet. The owner needs to connect a database.");
  const b = await body(req, 10_000_000);
  if (!b?.card) return fail(b ? 400 : 413, b ? "There's no card to publish." : "This card is too large to publish. Try fewer or smaller photos.");
  const user = await whoIs(req);
  const paying = charging();
  if (paying && !user) return fail(401, "Log in to send your card. Your first two are free.");
  if (paying && !(await cardsLeft(user!.id))) return fail(402, PAY);
  try {
    const made = await createCard(restoreCard(b.card, TEMPLATES[0].card), user?.id, b.more === true);
    if (paying && b.more !== true && !(await spend(user!.id, made.id))) {
      const p = await getCard(made.id);
      if (p) await removeCard(p);
      return fail(402, PAY);
    }
    await savePoster(made.id, b.poster);
    return Response.json(made, { status: 201 });
  } catch (e) {
    console.error("[nyota] publish failed:", (e as Error).message);
    return fail(500, "The card couldn't be saved on the server.");
  }
}
