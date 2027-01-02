"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MAKE, me } from "@/lib/account";
import AuthForm from "./AuthForm";

const SKIP = "nyota:guest";

/**
 * Asks people to log in or sign up when they choose to make a card. It listens for every link to /create,
 * so each button stays an ordinary link. Going on without an account is remembered until the tab is closed.
 */
export default function Gate({ google }: { google: boolean }) {
  const router = useRouter();
  const box = useRef<HTMLDialogElement>(null);
  const [next, setNext] = useState("");
  const [mode, setMode] = useState<"signup" | "login">("signup");

  useEffect(() => {
    const skipped = () => { try { return !!sessionStorage.getItem(SKIP); } catch { return false; } };
    const ask = async (href: string) => {
      if (skipped() || (await me())) return router.push(href);
      setMode("signup");
      setNext(href);
    };
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target || a.origin !== location.origin || a.pathname !== "/create" || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || skipped()) return;
      e.preventDefault();
      e.stopPropagation();
      void ask(a.pathname + a.search);
    };
    const hear = (e: Event) => void ask((e as CustomEvent<string>).detail);
    document.addEventListener("click", click, true);
    addEventListener(MAKE, hear);
    return () => { document.removeEventListener("click", click, true); removeEventListener(MAKE, hear); };
  }, [router]);
  useEffect(() => { if (next) box.current?.showModal(); }, [next]);

  if (!next) return null;
  const skip = () => {
    try { sessionStorage.setItem(SKIP, "1"); } catch { /* asked again next time */ }
    setNext("");
    router.push(next);
  };
  return (
    <dialog ref={box} className="send-box gate" onClose={() => setNext("")} aria-labelledby="gate-title" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="gate-in">
        <button className="x" aria-label="Close" onClick={() => box.current?.close()}>×</button>
        <h2 id="gate-title">Make your card</h2>
        <p className="gate-why">Open your cards and replies on any device.</p>
        <div className="which" role="group" aria-label="Sign up or log in">
          {([["signup", "Sign up"], ["login", "Log in"]] as const).map(([m, name]) => <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{name}</button>)}
        </div>
        <AuthForm key={mode} mode={mode} next={next} google={google} bare />
        <button className="gate-skip" onClick={skip}>Continue without an account</button>
      </div>
    </dialog>
  );
}
