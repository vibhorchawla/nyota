import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { GoogleId } from "./accounts";

/** Logging in with Google: OpenID Connect's code flow, with a state, a nonce and PKCE. */
const keys = () => ({ id: process.env.GOOGLE_CLIENT_ID?.trim() ?? "", secret: process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "" });
export const googleReady = () => !!(keys().id && keys().secret);
export const backTo = (origin: string) => `${origin}/api/auth/google/callback`;
export type Trip = { state: string; nonce: string; proof: string; next: string };
export const FLOW = "nyota_google";

export function leave(origin: string, next: string): { url: string; trip: Trip } {
  const r = () => randomBytes(32).toString("base64url");
  const trip: Trip = { state: r(), nonce: r(), proof: r(), next };
  const q = new URLSearchParams({
    client_id: keys().id, redirect_uri: backTo(origin), response_type: "code", scope: "openid email profile", state: trip.state, nonce: trip.nonce,
    code_challenge: createHash("sha256").update(trip.proof).digest("base64url"), code_challenge_method: "S256", prompt: "select_account",
  });
  return { url: `https://accounts.google.com/o/oauth2/v2/auth?${q}`, trip };
}
export const packTrip = (t: Trip) => Buffer.from(JSON.stringify(t)).toString("base64url");
export function unpackTrip(v: string): Trip | null {
  try {
    const t = JSON.parse(Buffer.from(v, "base64url").toString("utf8"));
    return ["state", "nonce", "proof", "next"].every((k) => typeof t?.[k] === "string" && t[k]) ? t : null;
  } catch {
    return null;
  }
}
/** Swaps the code for who it is. The answer comes straight from Google over TLS, so its claims are checked and its signature needn't be. */
export async function arrive(origin: string, code: string, trip: Trip): Promise<GoogleId | null> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", cache: "no-store",
    body: new URLSearchParams({ code, client_id: keys().id, client_secret: keys().secret, redirect_uri: backTo(origin), grant_type: "authorization_code", code_verifier: trip.proof }),
  });
  if (!res.ok) throw new Error(`google ${res.status}`);
  const { id_token } = (await res.json()) as { id_token?: string };
  const c = JSON.parse(Buffer.from(id_token?.split(".")[1] ?? "", "base64url").toString("utf8") || "{}");
  const good = c.aud === keys().id && ["https://accounts.google.com", "accounts.google.com"].includes(c.iss) && c.exp * 1000 > Date.now() && c.nonce === trip.nonce && c.email_verified === true && c.sub && c.email;
  return good ? { sub: String(c.sub), email: String(c.email).toLowerCase(), name: String(c.given_name || c.name || c.email.split("@")[0]).slice(0, 60) } : null;
}
