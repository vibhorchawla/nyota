import { body, fail, limited, line } from "@/lib/server/http";
import { speak, voiceReady } from "@/lib/server/providers";

export const maxDuration = 90;

export async function POST(req: Request) {
  if (!voiceReady()) return fail(503, "Spoken messages need an ElevenLabs key and voice on the server.");
  if (limited(req, "voice", 15)) return fail(429, "Please wait a few minutes before recording more voices.");
  const text = line((await body(req, 5_000))?.text, 420);
  if (text.length < 3) return fail(400, "Write the words to be spoken first.");
  try {
    return Response.json({ audio: await speak(text) });
  } catch (e) {
    console.error("[nyota] voice failed:", (e as Error).message);
    return fail(502, "The voice service didn't answer. Please try again.");
  }
}
