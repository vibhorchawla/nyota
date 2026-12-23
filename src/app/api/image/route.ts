import { WORLDS, type World } from "@/lib/card";
import { body, fail, limited, line } from "@/lib/server/http";
import { imageProviders, paint } from "@/lib/server/providers";

export const maxDuration = 120;

export async function POST(req: Request) {
  if (!imageProviders().length) return fail(503, "AI pictures need an OpenAI or Gemini key on the server.");
  if (limited(req, "image", 10)) return fail(429, "You've made a lot of pictures. Please try again in a few minutes.");
  const b = await body(req, 10_000);
  const idea = line(b?.prompt, 600);
  const world = typeof b?.world === "string" && b.world in WORLDS ? WORLDS[b.world as World] : "";
  const colours = Array.isArray(b?.colours) ? b.colours.filter((c): c is string => /^#[0-9a-f]{6}$/i.test(String(c))).slice(0, 6) : [];
  if (!idea && !world) return fail(400, "Describe the scene you'd like.");
  const prompt = [
    "A real-looking professional photograph in tall portrait format, for the opening of an elegant invitation film.",
    `Scene: ${idea || world}.`,
    colours.length ? `Natural colours that lean towards ${colours.join(", ")}.` : "",
    "Shot on a full-frame camera with a fast lens: natural materials and textures, believable light, shallow depth of field, fine detail. Not an illustration, painting, cartoon or 3D render.",
    "Keep the middle of the picture calm and uncluttered, because lettering will be placed there.",
    "No text, no letters, no numbers, no logos, no borders, no people's faces.",
  ].filter(Boolean).join(" ");
  try {
    return Response.json(await paint(prompt));
  } catch (e) {
    console.error("[nyota] image failed:", (e as Error).message);
    return fail(502, "The image service didn't return a picture. Please try again, or change the description.");
  }
}
