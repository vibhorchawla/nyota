import { foreign, signUp, startSession, tidyEmail } from "@/lib/server/accounts";
import { body, fail, limited, line } from "@/lib/server/http";
import { canSave } from "@/lib/server/store";

export async function POST(req: Request) {
  if (foreign(req)) return fail(403, "Please sign up from this site.");
  if (limited(req, "signup", 10)) return fail(429, "Too many tries just now. Please wait a few minutes.");
  if (!canSave()) return fail(503, "Accounts aren't set up on this site yet.");
  const b = await body(req, 5_000);
  const name = line(b?.name, 60), email = tidyEmail(b?.email), password = typeof b?.password === "string" ? b.password : "";
  if (!name) return fail(400, "Please add your name.");
  if (!email) return fail(400, "Please check your email address.");
  if (password.length < 8) return fail(400, "Use at least 8 characters for your password.");
  if (password.length > 200) return fail(400, "That password is too long.");
  try {
    const user = await signUp(name, email, password);
    if (!user) return fail(409, "This email already has an account. Log in instead.");
    return Response.json({ ok: true }, { status: 201, headers: { "Set-Cookie": await startSession(req, user) } });
  } catch (e) {
    console.error("[nyota] sign up failed:", (e as Error).message);
    return fail(500, "Your account couldn't be made. Please try again.");
  }
}
