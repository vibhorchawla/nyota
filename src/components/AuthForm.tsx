"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";

const SAY: Record<string, string> = {
  "google-off": "Google login isn't set up on this site yet. Please use your email.",
  "google-no": "You didn't finish with Google. Try again, or use your email.",
  google: "Google couldn't log you in. Please try again.",
};
const G = () => <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z" /><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z" /><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z" /><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z" /></svg>;

/** `bare` leaves out the heading and the links between pages, for the popup, which has its own. Log in, sign up, or join Google to an account that has a password. */
export default function AuthForm({ mode, next, google, error = "", bare }: { mode: "login" | "signup" | "connect"; next: string; google: boolean; error?: string; bare?: boolean }) {
  const [problem, setProblem] = useState(Object.hasOwn(SAY, error) ? SAY[error] : "");
  const [busy, setBusy] = useState(false);
  const [seen, setSeen] = useState(false);
  const isNew = mode === "signup";
  const q = next === "/my" ? "" : `?next=${encodeURIComponent(next)}`;
  const send = async (data: object) => {
    setBusy(true);
    setProblem("");
    try {
      const res = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      location.assign(mode === "connect" ? d.next : next);
    } catch (e) {
      setProblem(e instanceof Error && !/fetch|JSON|network/i.test(e.message) ? e.message : "We couldn't reach the site. Check your connection and try again.");
      setBusy(false);
    }
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void send(Object.fromEntries(new FormData(e.currentTarget)));
  };
  return (
    <div className={bare ? "auth bare" : "auth"}>
      {bare ? null : mode === "connect" ? <><h1>Connect <em>Google</em></h1><p>Your Google email already has an account here. Type its password once, and you can use either way from now on.</p></>
        : <><h1>{isNew ? <>Sign <em>up</em></> : <>Log <em>in</em></>}</h1><p>Keep your cards and replies, and open them on any device.</p></>}
      {problem && <p className="problem" role="alert">{problem}</p>}
      {google && mode !== "connect" && <><a className="btn line google" href={`/api/auth/google${q}`}><G />Continue with Google</a><p className="or"><span>or use your email</span></p></>}
      <form onSubmit={submit}>
        {isNew && <label>Your name<input name="name" type="text" autoComplete="name" required maxLength={60} /></label>}
        {mode !== "connect" && <label>Email<input name="email" type="email" autoComplete="email" required maxLength={200} /></label>}
        <label>Password<span className="secret"><input name="password" type={seen ? "text" : "password"} autoComplete={isNew ? "new-password" : "current-password"} required minLength={isNew ? 8 : undefined} maxLength={200} aria-describedby={isNew ? "pw" : undefined} /><button type="button" aria-pressed={seen} aria-label="Show password" onClick={() => setSeen(!seen)}>{seen ? "Hide" : "Show"}</button></span>{isNew && <small id="pw">At least 8 characters</small>}</label>
        <button className="btn rani big" disabled={busy}>{busy ? "One moment…" : mode === "connect" ? "Connect and log in" : isNew ? "Sign up" : "Log in"}</button>
      </form>
      {bare ? null : mode === "connect" ? <p className="swap">Don&apos;t know the password? <button type="button" disabled={busy} onClick={() => send({ forgot: true })}>Use only Google from now on</button></p>
        : isNew ? <p className="swap">Already have an account? <Link href={`/login${q}`}>Log in</Link></p> : <p className="swap">New here? <Link href={`/signup${q}`}>Sign up</Link></p>}
      <p className="agree"><Link href="/privacy">How we use your information</Link></p>
    </div>
  );
}
