"use client";
import { useEffect } from "react";

/** Cards turn towards the pointer, with the light moving across them. One listener for the whole page. */
export default function Tilt() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let on: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>(".stand, .tilts") : null;
      if (on && on !== el) for (const p of ["--ry", "--rx", "--gx"]) on.style.removeProperty(p);
      on = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      el.style.setProperty("--ry", `${(x - 0.5) * 26}deg`);
      el.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
      el.style.setProperty("--gx", `${x * 100}%`);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);
  return null;
}
