import "server-only";

const hits = new Map<string, number[]>();

/** Small sliding-window limit per visitor, so an open deployment can't drain your AI credit. */
export function limited(req: Request, bucket: string, max: number, windowMs = 600_000): boolean {
  return limitedFor(`${bucket}:${req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local"}`, max, windowMs);
}
/** The same for anything with a name. */
export function limitedFor(key: string, max: number, windowMs = 600_000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) return true;
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > windowMs) hits.delete(k);
  return false;
}

export const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Read a JSON body with a hard size cap. */
export async function body(req: Request, maxBytes: number): Promise<Record<string, unknown> | null> {
  if (Number(req.headers.get("content-length") ?? 0) > maxBytes) return null;
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try {
    const v = JSON.parse(text);
    return v && typeof v === "object" && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}
export const line = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, max) : "";
