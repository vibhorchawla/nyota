import { fail, limited, line } from "@/lib/server/http";
import { tubeId } from "@/lib/sounds";

/** Names the song behind a YouTube link, and says so early if its owner doesn't let it play on other sites. */
export async function GET(req: Request) {
  const id = tubeId(new URL(req.url).searchParams.get("link") ?? "");
  if (!id) return fail(400, "That isn't a link to a YouTube video. Copy it from the Share button on YouTube.");
  if (limited(req, "song", 40)) return fail(429, "Please wait a few minutes before adding more songs.");
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, { signal: AbortSignal.timeout(8000) });
    if (res.status === 401 || res.status === 403) return fail(422, "The owner of this song doesn't allow it on other sites. Please pick another upload of it.");
    if (!res.ok) return fail(404, "YouTube doesn't have that video. Please check the link.");
    const { title, author_name } = (await res.json()) as { title?: string; author_name?: string };
    // "Song | Film | Singer | Label" is how labels name things; the song comes first
    const name = String(title ?? "").split(/\s*\|\s*/)[0].replace(/\s*[-–—([]*\s*\b(official|full|lyrical|4k|8k|hd)\b[\w\s/]*\b(video|audio|song)\b.*$/i, "");
    return Response.json({ id, title: line(name, 80) || "Our song", from: line(author_name, 60) });
  } catch {
    return fail(502, "YouTube didn't answer. Please try again.");
  }
}
