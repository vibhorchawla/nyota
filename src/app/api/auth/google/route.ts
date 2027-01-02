import { originOf, safeNext, setCookie } from "@/lib/server/accounts";
import { FLOW, googleReady, leave, packTrip } from "@/lib/server/google";
import { canSave } from "@/lib/server/store";

export async function GET(req: Request) {
  const origin = originOf(req);
  if (!googleReady() || !canSave()) return new Response(null, { status: 303, headers: { Location: `${origin}/login?error=google-off` } });
  const { url, trip } = leave(origin, safeNext(new URL(req.url).searchParams.get("next")));
  return new Response(null, { status: 303, headers: { Location: url, "Set-Cookie": setCookie(req, FLOW, packTrip(trip), 600, "/api/auth"), "Cache-Control": "no-store" } });
}
