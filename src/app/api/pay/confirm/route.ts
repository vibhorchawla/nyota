import { foreign, whoIs } from "@/lib/server/accounts";
import { body, fail, limited, line } from "@/lib/server/http";
import { charging, confirmOrder } from "@/lib/server/pay";

const LATER = "Your bank is still confirming the payment. Wait a minute, then press the button again. You won't be charged twice.";

export async function POST(req: Request) {
  if (foreign(req)) return fail(403, "Please pay from Nyota itself.");
  const user = charging() ? await whoIs(req) : null;
  if (!user) return fail(401, "Please log in first.");
  if (limited(req, "pay", 40)) return fail(429, "Please wait a few minutes, then try again.");
  const b = await body(req, 4000);
  try {
    const ok = await confirmOrder(user.id, line(b?.order, 60), line(b?.payment, 60), line(b?.signature, 200));
    if (ok === null) return fail(400, "That payment couldn't be checked. If money left your account, write to us and we'll sort it out.");
    return ok ? Response.json({ paid: true }) : fail(409, LATER);
  } catch (e) {
    console.error("[nyota] confirm failed:", (e as Error).message);
    return fail(502, LATER);
  }
}
