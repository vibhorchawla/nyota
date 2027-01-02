import { mayEdit } from "@/lib/server/accounts";
import { body, fail, limited } from "@/lib/server/http";
import { getCard, saveMedia } from "@/lib/server/store";

/** One photo or recording for a card, sent by the person who made it. */
export async function POST(req: Request, ctx: RouteContext<"/api/cards/[id]/media">) {
  if (limited(req, "media", 150)) return fail(429, "That's a lot of uploads at once. Please wait a few minutes.");
  const p = await getCard((await ctx.params).id);
  if (!p) return fail(404, "This card doesn't exist.");
  if (!(await mayEdit(p, req))) return fail(403, "Only the person who made this card can add to it.");
  const b = await body(req, 1_700_000);
  if (!b) return fail(413, "One of the files is too large. Try a smaller photo or a shorter song.");
  try {
    const url = await saveMedia(p.id, b.data);
    return url ? Response.json({ url }, { status: 201 }) : fail(400, "That file isn't a picture or a recording we can use.");
  } catch (e) {
    console.error("[nyota] upload failed:", (e as Error).message);
    return fail(500, "One of the files couldn't be saved on the server. Please try again.");
  }
}
