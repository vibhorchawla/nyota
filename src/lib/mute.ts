import { useSyncExternalStore } from "react";

/** Cards play when they are opened. Someone who turned the sound off once is not sung to again on this device. */
const KEY = "nyota:muted";
const ears = new Set<() => void>();
let muted: boolean | undefined;

function read(): boolean {
  if (muted === undefined) {
    try {
      muted = localStorage.getItem(KEY) === "1";
    } catch {
      muted = false;
    }
  }
  return muted;
}
export function setMuted(on: boolean) {
  muted = on;
  try {
    if (on) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {}
  ears.forEach((f) => f());
}
export const useMuted = () => useSyncExternalStore((f) => {
  ears.add(f);
  return () => ears.delete(f);
}, read, () => false);
