import { mayEdit } from "@/lib/server/accounts";
import { body, fail, limited, line } from "@/lib/server/http";
import { addReply, getCard, getReplies } from "@/lib/server/store";

type Ctx = RouteContext<"/api/cards/[id]/rsvp">;

export async function POST(req: Request, ctx: Ctx) {
  const p = await getCard((await ctx.params).id);
  if (!p) return fail(404, "This card doesn't exist.");
  if (limited(req, `rsvp-${p.id}`, 8)) return fail(429, "Thanks, your reply is already with the host.");
  const b = await body(req, 5_000);
  const name = line(b?.name, 60);
  const wish = line(b?.wish, 400);
  const coming = b?.coming === "yes" || b?.coming === "no" || b?.coming === "maybe" ? b.coming : null;
  if (!name) return fail(400, "Please add your name.");
  if (p.card.rsvp && !coming) return fail(400, "Please say whether you can come.");
  if (!p.card.rsvp && !wish) return fail(400, "Please write a few words.");
  const guests = coming === "yes" || coming === "maybe" ? Math.min(20, Math.max(1, Math.round(Number(b?.guests)) || 1)) : 0;
  await addReply(p.id, { name, wish, coming: coming ?? "maybe", guests, at: Date.now() });
  return Response.json({ ok: true }, { status: 201 });
}
/** Replies hold guests' names, so only the maker can read them. */
export async function GET(req: Request, ctx: Ctx) {
  const p = await getCard((await ctx.params).id);
  if (!p) return fail(404, "This card doesn't exist.");
  if (!(await mayEdit(p, req))) return fail(403, "Only the person who made this card can read its replies.");
  return Response.json({ replies: await getReplies(p.id) }, { headers: { "Cache-Control": "no-store" } });
}
