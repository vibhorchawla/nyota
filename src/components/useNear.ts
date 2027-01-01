"use client";
import { useEffect, useState, type RefObject } from "react";

/** True once the element has come within `margin` of the screen. Keeps heavy drawing from competing with what is being looked at. */
export function useNear(ref: RefObject<Element | null>, margin = "30% 0px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setNear(true);
    }, { rootMargin: margin });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [ref, margin]);
  return near;
}
