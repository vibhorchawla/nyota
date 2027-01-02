import { whoIs } from "@/lib/server/accounts";

export async function GET(req: Request) {
  const u = await whoIs(req).catch(() => null);
  return Response.json({ user: u && { name: u.name, email: u.email } }, { headers: { "Cache-Control": "no-store" } });
}
