import { connect, dropLink, foreign, heldLink, LINK, setCookie, startSession } from "@/lib/server/accounts";
import { body, fail, limited, limitedFor } from "@/lib/server/http";

/** Joins Google to an account made earlier with the same email and a password. */
export async function POST(req: Request) {
  if (foreign(req)) return fail(403, "Please do this from this site.");
  const held = await heldLink(req);
  if (!held) return fail(410, "That took a little too long. Please continue with Google again.");
  const b = await body(req, 5_000);
  const password = b?.forgot === true ? null : typeof b?.password === "string" ? b.password.slice(0, 201) : "";
  if (password === "") return fail(400, "Please type your password.");
  if (limited(req, "login", 20) || limitedFor(`login:${held.email}`, 30)) return fail(429, "Too many tries just now. Please wait a few minutes.");
  const user = await connect(held, password);
  if (!user) return fail(401, "That password isn't right.");
  await dropLink(req);
  const headers = new Headers();
  headers.append("Set-Cookie", await startSession(req, user));
  headers.append("Set-Cookie", setCookie(req, LINK, "", 0));
  return Response.json({ next: held.next }, { headers });
}
