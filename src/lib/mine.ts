import { lightCard, type Card } from "./card";

/** Cards made in this browser. The owner key here is what lets you edit and read replies. */
export type Mine = { id: string; key: string; at: number; card: Card };
const LIST = "nyota:cards";
const DRAFT = "nyota:draft";

const read = <T,>(k: string, or: T): T => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? "") as T;
  } catch {
    return or;
  }
};
export const myCards = (): Mine[] => read<Mine[]>(LIST, []);
export function remember(m: Mine) {
  const entry = { ...m, card: lightCard(m.card) };
  localStorage.setItem(LIST, JSON.stringify([entry, ...myCards().filter((x) => x.id !== m.id)]));
}
export const forget = (id: string) => localStorage.setItem(LIST, JSON.stringify(myCards().filter((x) => x.id !== id)));
export const loadDraft = () => read<Card | null>(DRAFT, null);
function keep(at: string, card: Card) {
  try {
    localStorage.setItem(at, JSON.stringify(card));
  } catch {
    // photos and songs can exceed browser storage; keep the design at least
    try {
      localStorage.setItem(at, JSON.stringify(lightCard(card)));
    } catch {}
  }
}
export const saveDraft = (card: Card) => keep(DRAFT, card);
/** What the "Preview as guest" tab shows. */
const PREVIEW = "nyota:preview";
export const loadPreview = () => read<Card | null>(PREVIEW, null);
export const savePreview = (card: Card) => {
  localStorage.removeItem(PREVIEW);
  keep(PREVIEW, card);
};
