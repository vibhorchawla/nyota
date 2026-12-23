import { renderMusic, type SoundCues } from "./music";
import type { Music } from "../card";

type Job = { id: number; track: Music; seconds: number; cues: SoundCues };
const scope = self as unknown as { onmessage: (e: MessageEvent<Job>) => void; postMessage: (m: unknown, t: Transferable[]) => void };
scope.onmessage = ({ data }) => {
  const { L, R } = renderMusic(data.track, data.seconds, data.cues);
  scope.postMessage({ id: data.id, L, R }, [L.buffer, R.buffer]);
};
