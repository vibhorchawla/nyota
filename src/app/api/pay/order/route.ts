import { foreign, whoIs } from "@/lib/server/accounts";
import { fail, limited } from "@/lib/server/http";
import { cardsLeft, catchUp, charging, payKey, startOrder } from "@/lib/server/pay";

export async function POST(req: Request) {
  if (foreign(req)) return fail(403, "Please pay from Nyota itself.");
  if (!charging()) return fail(503, "Payments aren't set up on this site yet.");
  const user = await whoIs(req);
  if (!user) return fail(401, "Please log in first.");
  if (limited(req, "pay", 20)) return fail(429, "That's several tries just now. Please wait a few minutes.");
  // someone with a card left, or whose last payment has come through, mustn't be charged again
  await catchUp(user.id);
  if (await cardsLeft(user.id)) return Response.json({ paid: true });
  try {
    const o = await startOrder(user);
    return Response.json({ paid: false, order: o.id, amount: o.amount, key: payKey(), name: user.name, email: user.email });
  } catch (e) {
    console.error("[nyota] order failed:", (e as Error).message);
    return fail(502, "The payment couldn't be started. You haven't been charged. Please try again.");
  }
}
