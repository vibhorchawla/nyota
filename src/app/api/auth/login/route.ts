import { foreign, logIn, startSession, tidyEmail } from "@/lib/server/accounts";
import { body, fail, limited, limitedFor } from "@/lib/server/http";

export async function POST(req: Request) {
  if (foreign(req)) return fail(403, "Please log in from this site.");
  const b = await body(req, 5_000);
  const email = tidyEmail(b?.email), password = typeof b?.password === "string" ? b.password.slice(0, 201) : "";
  if (!email || !password) return fail(400, "Please fill in your email and password.");
  // per visitor, and per account so many visitors can't share out the guessing
  if (limited(req, "login", 20) || limitedFor(`login:${email}`, 30)) return fail(429, "Too many tries just now. Please wait a few minutes.");
  try {
    const user = await logIn(email, password);
    if (!user) return fail(401, "That email and password don't match. If you signed up with Google, use that instead.");
    return Response.json({ ok: true }, { headers: { "Set-Cookie": await startSession(req, user) } });
  } catch (e) {
    console.error("[nyota] log in failed:", (e as Error).message);
    return fail(500, "You couldn't be logged in. Please try again.");
  }
}
