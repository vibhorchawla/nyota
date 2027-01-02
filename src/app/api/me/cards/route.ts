import { lightCard } from "@/lib/card";
import { foreign, whoIs } from "@/lib/server/accounts";
import { body, fail, limited } from "@/lib/server/http";
import { cardsOf, claimCard } from "@/lib/server/store";

const shown = async (user: string) => Response.json({ cards: (await cardsOf(user)).map((p) => ({ id: p.id, at: p.at, card: lightCard(p.card) })) }, { headers: { "Cache-Control": "no-store" } });

export async function GET(req: Request) {
  const u = await whoIs(req);
  return u ? shown(u.id) : fail(401, "Please log in.");
}
/** Brings in the cards this browser made before its maker logged in. */
export async function POST(req: Request) {
  const u = foreign(req) ? null : await whoIs(req);
  if (!u) return fail(401, "Please log in.");
  if (limited(req, "claim", 30)) return fail(429, "Please wait a few minutes.");
  const b = await body(req, 50_000);
  for (const c of Array.isArray(b?.cards) ? b.cards.slice(0, 100) : []) if (typeof c?.id === "string" && typeof c?.key === "string") await claimCard(c.id, c.key, u.id);
  return shown(u.id);
}
