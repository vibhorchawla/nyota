import { parseDate, type Card } from "./card";

/** Minutes after midnight for "7 pm", "9:12 am", "18:30" or "noon"; null if there's no clock time. */
export function parseTime(s: string): number | null {
  if (/\bnoon\b/i.test(s)) return 720;
  const m = s.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m|p\.m)/i) ?? s.match(/\b(\d{1,2}):(\d{2})\b/);
  if (!m) return null;
  let h = +m[1];
  const half = m[3]?.[0].toLowerCase();
  if (half === "p" && h < 12) h += 12;
  if (half === "a" && h === 12) h = 0;
  return h < 24 ? h * 60 + +(m[2] ?? 0) : null;
}
export function startOf(card: Card): { date: Date; timed: boolean } | null {
  const d = parseDate(card.text.date);
  if (!d) return null;
  const min = parseTime(card.text.time);
  if (min !== null) d.setMinutes(min);
  return { date: d, timed: min !== null };
}
export const placeOf = (card: Card) => [card.text.venue, card.text.address].filter(Boolean).join(", ");
export const mapsUrl = (card: Card) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeOf(card))}`;

const pad = (n: number) => String(n).padStart(2, "0");
const day = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const esc = (s: string) => s.replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");

/** Calendar file with floating local times: 7 pm is 7 pm where the event is. */
export function calendarFile(card: Card, url: string): string | null {
  const s = startOf(card);
  if (!s) return null;
  const end = new Date(s.date);
  if (s.timed) end.setHours(end.getHours() + 3);
  else end.setDate(end.getDate() + 1);
  const at = (d: Date) => (s.timed ? `:${day(d)}T${pad(d.getHours())}${pad(d.getMinutes())}00` : `;VALUE=DATE:${day(d)}`);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Nyota//Card//EN", "BEGIN:VEVENT",
    `UID:${url.split("/").pop()}@nyota`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`,
    `DTSTART${at(s.date)}`, `DTEND${at(end)}`, `SUMMARY:${esc(`${card.text.title} (${card.occasion})`)}`,
    placeOf(card) && `LOCATION:${esc(placeOf(card))}`, `URL:${url}`, "END:VEVENT", "END:VCALENDAR",
  ].filter(Boolean).join("\r\n");
}
export function save(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}
export const fileName = (card: Card, ext: string) => `${card.text.title.normalize("NFKD").replace(/[^\p{L}\p{N}\p{M}]+/gu, "-").replace(/^-|-$/g, "").toLowerCase() || "card"}.${ext}`;
export const whatsapp = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
