import "server-only";
import Anthropic from "@anthropic-ai/sdk";

/**
 * Every text model Nyota can design with. A provider is available as soon as its
 * key is set; each model id can be overridden from the environment.
 */
export type ProviderId = "claude" | "openai" | "gemini" | "grok" | "mistral" | "deepseek" | "groq" | "openrouter" | "ollama";

type Provider = { id: ProviderId; label: string; key: string; model: string; base?: string };
const env = (name: string, fallback = "") => process.env[name]?.trim() || fallback;

export function providers(): Provider[] {
  return [
    { id: "claude", label: "Claude", key: env("ANTHROPIC_API_KEY"), model: env("ANTHROPIC_MODEL", "claude-opus-5-5") },
    { id: "openai", label: "OpenAI", key: env("OPENAI_API_KEY"), model: env("OPENAI_MODEL", "gpt-6.3-astra"), base: env("OPENAI_BASE_URL", "https://api.openai.com/v1") },
    { id: "gemini", label: "Gemini", key: env("GEMINI_API_KEY"), model: env("GEMINI_MODEL", "gemini-3.8-flash"), base: env("GEMINI_BASE_URL", "https://generativelanguage.googleapis.com/v1beta") },
    { id: "grok", label: "Grok", key: env("XAI_API_KEY"), model: env("XAI_MODEL", "grok-4.7"), base: env("XAI_BASE_URL", "https://api.x.ai/v1") },
    { id: "mistral", label: "Mistral", key: env("MISTRAL_API_KEY"), model: env("MISTRAL_MODEL", "mistral-large-latest"), base: env("MISTRAL_BASE_URL", "https://api.mistral.ai/v1") },
    { id: "deepseek", label: "DeepSeek", key: env("DEEPSEEK_API_KEY"), model: env("DEEPSEEK_MODEL", "deepseek-v4-pro"), base: env("DEEPSEEK_BASE_URL", "https://api.deepseek.com") },
    { id: "groq", label: "Groq", key: env("GROQ_API_KEY"), model: env("GROQ_MODEL", "openai/gpt-oss-120b"), base: env("GROQ_BASE_URL", "https://api.groq.com/openai/v1") },
    { id: "openrouter", label: "OpenRouter", key: env("OPENROUTER_API_KEY"), model: env("OPENROUTER_MODEL", "openrouter/auto"), base: env("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1") },
    // Ollama runs on your own machine and needs no key: switch it on by naming a model.
    { id: "ollama", label: "Ollama", key: env("OLLAMA_MODEL"), model: env("OLLAMA_MODEL"), base: env("OLLAMA_BASE_URL", "http://localhost:11434/v1") },
  ];
}
export const available = () => providers().filter((p) => p.key);

/** Order to try: the one asked for first, then the rest as fallbacks. */
export function route(want?: string): Provider[] {
  const on = available();
  const preferred = want && want !== "auto" ? want : env("AI_PROVIDER");
  return [...on.filter((p) => p.id === preferred), ...on.filter((p) => p.id !== preferred)];
}

const TIMEOUT = 75_000;

async function post(url: string, headers: Record<string, string>, body: unknown): Promise<unknown> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

/** Ask one provider for a JSON object matching `schema`; returns the raw text. */
export async function complete(p: Provider, system: string, user: string, schema: Record<string, unknown>): Promise<string> {
  if (p.id === "claude") {
    const client = new Anthropic({ apiKey: p.key, timeout: TIMEOUT, maxRetries: 1 });
    const message = await client.beta.messages.create({
      model: p.model,
      max_tokens: 16000,
      system,
      messages: [{ role: "user", content: user }],
      output_config: { effort: "low", format: { type: "json_schema", schema } },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
    if (message.stop_reason === "refusal") throw new Error("the model declined this request");
    if (message.stop_reason === "max_tokens") throw new Error("the reply was cut short");
    return message.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  }
  if (p.id === "gemini") {
    const data = (await post(`${p.base}/models/${p.model}:generateContent`, { "x-goog-api-key": p.key }, {
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { responseMimeType: "application/json" },
    })) as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] };
    return data.candidates?.[0]?.content?.parts?.filter((x) => !x.thought).map((x) => x.text ?? "").join("") ?? "";
  }
  const headers: Record<string, string> = p.id === "ollama" ? {} : { Authorization: `Bearer ${p.key}` };
  const data = (await post(`${p.base}/chat/completions`, headers, {
    model: p.model,
    messages: [{ role: "system", content: system }, { role: "user", content: user }],
    response_format: { type: "json_object" },
  })) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content ?? "";
}

/** Tolerates code fences or a sentence around the object. */
export function parseJson(text: string): unknown {
  const from = text.indexOf("{");
  const to = text.lastIndexOf("}");
  if (from < 0 || to <= from) throw new Error("no JSON in the reply");
  return JSON.parse(text.slice(from, to + 1));
}

/* ---------- pictures and voices ---------- */

export function imageProviders() {
  return [
    { id: "openai", label: "OpenAI", key: env("OPENAI_API_KEY"), model: env("OPENAI_IMAGE_MODEL", "gpt-image-2.5-sunburst") },
    { id: "gemini", label: "Gemini", key: env("GEMINI_API_KEY"), model: env("GEMINI_IMAGE_MODEL", "gemini-nano-banana-3") },
  ].filter((p) => p.key);
}

/** Paint a portrait scene. Returns a data URL. */
export async function paint(prompt: string): Promise<{ image: string; by: string }> {
  const errors: string[] = [];
  for (const p of imageProviders()) {
    try {
      if (p.id === "openai") {
        const base = env("OPENAI_BASE_URL", "https://api.openai.com/v1");
        const data = (await post(`${base}/images/generations`, { Authorization: `Bearer ${p.key}` }, {
          model: p.model, prompt, size: "1024x1536", quality: "medium", output_format: "jpeg", output_compression: 82,
        })) as { data?: { b64_json?: string }[] };
        const b64 = data.data?.[0]?.b64_json;
        if (b64) return { image: `data:image/jpeg;base64,${b64}`, by: p.label };
      } else {
        const base = env("GEMINI_BASE_URL", "https://generativelanguage.googleapis.com/v1beta");
        const data = (await post(`${base}/interactions`, { "x-goog-api-key": p.key, "Api-Revision": "2026-05-20" }, {
          model: p.model,
          input: [{ type: "text", text: prompt }],
          response_format: { type: "image", aspect_ratio: "9:16" },
        })) as { steps?: { type: string; content?: { type: string; data?: string; mime_type?: string }[] }[] };
        const im = data.steps?.filter((s) => s.type === "model_output").flatMap((s) => s.content ?? []).find((c) => c.type === "image");
        if (im?.data) return { image: `data:${im.mime_type ?? "image/png"};base64,${im.data}`, by: p.label };
      }
      errors.push(`${p.label}: empty reply`);
    } catch (e) {
      errors.push(`${p.label}: ${(e as Error).message}`);
    }
  }
  throw new Error(errors.join(" | ") || "no image provider is set up");
}

export const voiceReady = () => !!env("ELEVENLABS_API_KEY") && !!env("ELEVENLABS_VOICE_ID");
export async function speak(text: string): Promise<string> {
  const base = env("ELEVENLABS_BASE_URL", "https://api.elevenlabs.io/v1");
  const res = await fetch(`${base}/text-to-speech/${env("ELEVENLABS_VOICE_ID")}?output_format=mp3_44100_64`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "xi-api-key": env("ELEVENLABS_API_KEY") },
    body: JSON.stringify({ text, model_id: env("ELEVENLABS_MODEL", "eleven_multilingual_v2") }),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`);
  return `data:audio/mpeg;base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
}
