import { cookie, holdLink, originOf, safeNext, setCookie, startSession, withGoogle } from "@/lib/server/accounts";
import { arrive, FLOW, unpackTrip } from "@/lib/server/google";

/** Where Google sends people back to. */
export async function GET(req: Request) {
  const origin = originOf(req), q = new URL(req.url).searchParams;
  const go = (to: string, ...cookies: string[]) => {
    const headers = new Headers({ Location: origin + to, "Cache-Control": "no-store" });
    for (const c of [setCookie(req, FLOW, "", 0, "/api/auth"), ...cookies]) headers.append("Set-Cookie", c);
    return new Response(null, { status: 303, headers });
  };
  const trip = unpackTrip(cookie(req, FLOW)), code = q.get("code");
  if (q.get("error") === "access_denied") return go("/login?error=google-no");
  // the state ties this answer to the visitor who asked
  if (!trip || !code || q.get("state") !== trip.state) return go("/login?error=google");
  try {
    const g = await arrive(origin, code, trip);
    if (!g) return go("/login?error=google");
    const next = safeNext(trip.next), user = await withGoogle(g);
    if (user === "ask") return go("/login?connect=1", await holdLink(req, g, next));
    return user ? go(next, await startSession(req, user)) : go("/login?error=google");
  } catch (e) {
    console.error("[nyota] google failed:", (e as Error).message);
    return go("/login?error=google");
  }
}
