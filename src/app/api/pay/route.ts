import { whoIs } from "@/lib/server/accounts";
import { googleReady } from "@/lib/server/google";
import { limited } from "@/lib/server/http";
import { cardsLeft, catchUp, charging } from "@/lib/server/pay";

/** What sending the next card takes. `on` is false when the site takes no payments. */
export async function GET(req: Request) {
  if (!charging()) return Response.json({ on: false });
  const user = await whoIs(req);
  if (!user) return Response.json({ on: true, user: false, left: 0, google: googleReady() });
  let left = await cardsLeft(user.id);
  if (!left && !limited(req, "pay-check", 40) && (await catchUp(user.id))) left = await cardsLeft(user.id);
  return Response.json({ on: true, user: true, left, google: googleReady() });
}
