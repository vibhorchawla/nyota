"use client";
import { useEffect, useRef } from "react";
import type { Card } from "@/lib/card";
import SendPanel from "./SendPanel";
import type { Owner } from "./Studio";

export default function SendDialog({ card, owner, onOwner, onClose }: { card: Card; owner: Owner; onOwner: (o: Owner) => void; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { box.current?.showModal(); }, []);
  return (
    <dialog ref={box} className="send-box" onClose={onClose} aria-labelledby="send-title">
      <button className="x" aria-label="Close" onClick={() => box.current?.close()}>×</button>
      <h2 id="send-title">Send your card</h2>
      <SendPanel card={card} owner={owner} onOwner={onOwner} />
    </dialog>
  );
}
