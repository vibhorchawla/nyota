import { available, imageProviders, voiceReady } from "@/lib/server/providers";

/** What this deployment can do. Names only; keys never leave the server. */
export async function GET() {
  return Response.json({
    text: available().map(({ id, label, model }) => ({ id, label, model })),
    image: imageProviders().map(({ id, label }) => ({ id, label })),
    voice: voiceReady(),
  }, { headers: { "Cache-Control": "no-store" } });
}
