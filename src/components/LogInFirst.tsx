"use client";
import { useEffect, useRef, useState } from "react";
import { FREE_CARDS } from "@/lib/price";
import AuthForm from "./AuthForm";

/** Where logging in from here leads: back to the finished card. */
const BACK = "/create?send=1";

/** Logging in at the moment of sending. The card has been put aside and comes back afterwards. */
export default function LogInFirst({ google, onClose }: { google: boolean; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<"signup" | "login">("signup");
  useEffect(() => { box.current?.showModal(); }, []);
  return (
    <dialog ref={box} className="send-box gate" onClose={(e) => { e.stopPropagation(); onClose(); }} aria-labelledby="first-title">
      <div className="gate-in">
        <button type="button" className="x" aria-label="Close" onClick={() => box.current?.close()}>×</button>
        <h2 id="first-title">Send your card</h2>
        <p className="gate-why">Your first {FREE_CARDS} cards are free. Your card will be here when you&apos;re back.</p>
        <div className="which" role="group" aria-label="Sign up or log in">
          {([["signup", "Sign up"], ["login", "Log in"]] as const).map(([m, name]) => <button type="button" key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{name}</button>)}
        </div>
        <AuthForm key={mode} mode={mode} next={BACK} google={google} bare />
      </div>
    </dialog>
  );
}
