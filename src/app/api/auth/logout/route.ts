import { endSession, foreign, SESSION, setCookie, whoIs } from "@/lib/server/accounts";
import { fail } from "@/lib/server/http";
import { cardsOf } from "@/lib/server/store";

/** Returns the account's cards, so a shared computer can forget them too. */
export async function POST(req: Request) {
  if (foreign(req)) return fail(403, "Please log out from this site.");
  const user = await whoIs(req);
  const cards = user ? (await cardsOf(user.id)).map((p) => p.id) : [];
  await endSession(req);
  return Response.json({ cards }, { headers: { "Set-Cookie": setCookie(req, SESSION, "", 0) } });
}
