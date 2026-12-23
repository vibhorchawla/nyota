import { fail } from "@/lib/server/http";
import { getPoster } from "@/lib/server/store";

export async function GET(_: Request, ctx: RouteContext<"/api/cards/[id]/poster">) {
  const jpg = await getPoster((await ctx.params).id);
  return jpg ? new Response(jpg, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=300" } }) : fail(404, "No picture for this card.");
}
