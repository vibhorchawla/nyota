import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { design } from "@/lib/server/designer";
import { paint, speak } from "@/lib/server/providers";
import { compose } from "@/lib/composer";

/** A stand-in for every vendor. It checks our requests; it proves nothing about their live services. */
let server: Server;
let root = "";
type Hit = { url: string; headers: Record<string, unknown>; body: Record<string, unknown> };
let hits: Hit[] = [];
let broken = new Set<string>();
const reply = JSON.stringify({ note: "Done.", card: { ...compose("wedding of Priya and Rohan").card, world: "coast", photos: ["data:image/png;base64,AAAA"] } });

beforeAll(async () => {
  server = createServer((req, res) => {
    let raw = "";
    req.on("data", (d) => (raw += d));
    req.on("end", () => {
      const url = req.url ?? "";
      hits.push({ url, headers: req.headers, body: JSON.parse(raw || "{}") });
      if ([...broken].some((b) => url.startsWith(b))) return void res.writeHead(500).end("down");
      const send = (o: unknown) => res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(o));
      if (url.includes("/v1/messages")) send({ id: "m", type: "message", role: "assistant", model: "x", stop_reason: "end_turn", usage: {}, content: [{ type: "thinking", thinking: "" }, { type: "text", text: reply }] });
      else if (url.includes(":generateContent")) send({ candidates: [{ content: { parts: [{ text: "hm", thought: true }, { text: "```json\n" + reply + "\n```" }] } }] });
      else if (url.includes("/chat/completions")) send({ choices: [{ message: { content: reply } }] });
      else if (url.includes("/images/generations")) send({ data: [{ b64_json: "QUJD" }] });
      else if (url.includes("/interactions")) send({ steps: [{ type: "model_output", content: [{ type: "image", data: "REVG", mime_type: "image/png" }] }] });
      else res.writeHead(200, { "Content-Type": "audio/mpeg" }).end("mp3");
    });
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  root = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => void server.close());
beforeEach(() => {
  hits = [];
  broken = new Set();
  vi.unstubAllEnvs();
  vi.spyOn(console, "error").mockImplementation(() => {});
  for (const k of ["ANTHROPIC", "OPENAI", "GEMINI", "XAI", "MISTRAL", "DEEPSEEK", "GROQ", "OPENROUTER", "ELEVENLABS"]) {
    vi.stubEnv(`${k}_API_KEY`, "");
    vi.stubEnv(`${k}_BASE_URL`, `${root}/${k.toLowerCase()}`);
  }
  vi.stubEnv("OLLAMA_MODEL", "");
  vi.stubEnv("OLLAMA_BASE_URL", `${root}/ollama`);
});

it.each([
  ["claude", "ANTHROPIC_API_KEY", "authorization"], ["openai", "OPENAI_API_KEY", "authorization"], ["gemini", "GEMINI_API_KEY", "x-goog-api-key"],
  ["grok", "XAI_API_KEY", "authorization"], ["mistral", "MISTRAL_API_KEY", "authorization"], ["deepseek", "DEEPSEEK_API_KEY", "authorization"],
  ["groq", "GROQ_API_KEY", "authorization"], ["openrouter", "OPENROUTER_API_KEY", "authorization"], ["ollama", "OLLAMA_MODEL", ""],
])("designs with %s", async (id, env, header) => {
  vi.stubEnv(env, "test-value");
  const r = await design("make it a beach wedding", compose("wedding of Priya and Rohan").card, id);
  expect(r).toMatchObject({ note: "Done.", card: { world: "coast", photos: [], text: { title: "Priya & Rohan" } } });
  expect(r.by).not.toBe("Built-in designer");
  if (header) expect(String(hits[0].headers[header])).toContain("test-value");
  if (id === "claude") {
    expect(hits[0].headers["anthropic-beta"]).toContain("server-side-fallback");
    expect(hits[0].body).toMatchObject({ fallbacks: "default", output_config: { format: { type: "json_schema" } } });
    expect(hits[0].body).not.toHaveProperty("temperature");
  }
});
it("moves to the next provider, then to the built-in designer", async () => {
  vi.stubEnv("OPENAI_API_KEY", "a");
  vi.stubEnv("MISTRAL_API_KEY", "b");
  broken = new Set(["/openai"]);
  expect(await design("make it navy and gold", compose("eid card").card, "openai")).toMatchObject({ by: "Mistral", failed: "OpenAI could not answer." });
  broken.add("/mistral");
  expect(await design("make it navy and gold", compose("eid card").card, "openai")).toMatchObject({ by: "Built-in designer", card: { occasion: "Eid" } });
});
it("keeps uploads when a model edits a card, and never sends them out", async () => {
  vi.stubEnv("OPENAI_API_KEY", "a");
  const card = { ...compose("wedding of Priya and Rohan").card, photos: ["data:image/jpeg;base64,TUlORQ=="], song: "data:audio/mpeg;base64,U09ORw==" };
  const r = await design("beach please", card, "openai");
  expect([r.card.photos, r.card.song]).toEqual([card.photos, card.song]);
  expect(JSON.stringify(hits[0].body)).not.toMatch(/TUlORQ|U09ORw/);
});
it("paints and speaks", async () => {
  vi.stubEnv("GEMINI_API_KEY", "g");
  expect(await paint("a lake")).toEqual({ image: "data:image/png;base64,REVG", by: "Gemini" });
  vi.stubEnv("OPENAI_API_KEY", "o");
  expect((await paint("a lake")).image).toBe("data:image/jpeg;base64,QUJD");
  vi.stubEnv("ELEVENLABS_API_KEY", "e");
  vi.stubEnv("ELEVENLABS_VOICE_ID", "v");
  expect(await speak("hello")).toBe("data:audio/mpeg;base64,bXAz");
});
