import { restoreCard } from "@/lib/card";
import { mayEdit } from "@/lib/server/accounts";
import { body, fail, limited } from "@/lib/server/http";
import { charging, spend } from "@/lib/server/pay";
import { getCard, removeCard, savePoster, updateCard } from "@/lib/server/store";
import { TEMPLATES } from "@/lib/templates";

type Ctx = RouteContext<"/api/cards/[id]">;

export async function GET(req: Request, ctx: Ctx) {
  const p = await getCard((await ctx.params).id);
  return p && (!p.draft || (await mayEdit(p, req))) ? Response.json({ id: p.id, card: p.card }) : fail(404, "This card doesn't exist.");
}
export async function PUT(req: Request, ctx: Ctx) {
  const p = await getCard((await ctx.params).id);
  if (!p) return fail(404, "This card doesn't exist.");
  if (!(await mayEdit(p, req))) return fail(403, "Only the person who made this card can change it.");
  if (limited(req, "publish", 40)) return fail(429, "Please wait a few minutes before updating again.");
  const b = await body(req, 8_000_000);
  if (!b?.card) return fail(413, "This card is too large to publish. Try fewer or smaller photos.");
  // a card counts when it is finished, so an upload that fails costs nothing
  if (p.draft && charging() && !(p.user && (await spend(p.user, p.id)))) return fail(402, "You've used your free cards. Pay for this one to send it.");
  await updateCard({ ...p, draft: undefined }, restoreCard(b.card, TEMPLATES[0].card));
  await savePoster(p.id, b.poster);
  return Response.json({ id: p.id });
}
export async function DELETE(req: Request, ctx: Ctx) {
  const p = await getCard((await ctx.params).id);
  if (!p) return fail(404, "This card doesn't exist.");
  if (!(await mayEdit(p, req))) return fail(403, "Only the person who made this card can delete it.");
  // clearing up after a failed upload mustn't take a card that did get through
  if (new URL(req.url).searchParams.has("unfinished") && !p.draft) return Response.json({ ok: true });
  await removeCard(p);
  return Response.json({ ok: true });
}
