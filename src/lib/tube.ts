/** Talking to YouTube's own player, which is the only thing that ever plays a film song. */
export const TUBE = "https://www.youtube-nocookie.com";
export const PLAYING = 1, PAUSED = 2, BUFFERING = 3, OVER = 0;
/** How long a main line plays as a card opens, in seconds. */
export const LINE = 40;

const say = (to: HTMLIFrameElement | null, m: object) => to?.contentWindow?.postMessage(JSON.stringify({ id: 1, channel: "widget", ...m }), TUBE);
export const listen = (it: HTMLIFrameElement | null) => say(it, { event: "listening" });
export const tell = (it: HTMLIFrameElement | null, func: "playVideo" | "pauseVideo" | "seekTo", ...args: unknown[]) => say(it, { event: "command", func, args });
export const tubeSrc = (id: string, start: number, autoplay: boolean) =>
  `${TUBE}/embed/${id}?${autoplay ? "autoplay=1&" : ""}playsinline=1&rel=0&enablejsapi=1${start > 0 ? `&start=${Math.floor(start)}` : ""}&origin=${encodeURIComponent(location.origin)}`;
export const ALLOW = "autoplay; encrypted-media; picture-in-picture; fullscreen";

export type Heard = { state?: number; time?: number; error?: boolean };
/** What the player just said, or null if the message came from anyone else. */
export function heard(e: MessageEvent, it: HTMLIFrameElement | null): Heard | null {
  if (e.origin !== TUBE || !it || e.source !== it.contentWindow) return null;
  try {
    const d = JSON.parse(e.data) as { event?: string; info?: unknown };
    if (d.event === "onError") return { error: true };
    if (d.event === "onStateChange") return { state: d.info as number };
    if (d.event !== "infoDelivery") return null;
    const i = (d.info ?? {}) as { playerState?: number; currentTime?: number };
    return { state: i.playerState, time: i.currentTime };
  } catch {
    return null;
  }
}
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
