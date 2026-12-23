import { fail } from "@/lib/server/http";
import { getMedia } from "@/lib/server/store";

export async function GET(_: Request, ctx: RouteContext<"/api/cards/[id]/media/[file]">) {
  const { id, file } = await ctx.params;
  const m = await getMedia(id, file);
  if (!m) return fail(404, "This file doesn't exist.");
  // the name is made from the contents, so it never changes; browsers keep it, shared caches don't
  return new Response(m.bytes, { headers: { "Content-Type": m.type, "Cache-Control": "private, max-age=604800, immutable", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox" } });
}
