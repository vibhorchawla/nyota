"use client";
import { useEffect, useState } from "react";
import Finder, { FIRST } from "./Finder";

/** The search and the designs, for looking round. Each card opens as a guest would see it. */
export default function Gallery({ limit }: { limit?: number }) {
  const [find, setFind] = useState(FIRST);
  useEffect(() => {
    if (limit) return;
    // a link can carry a search: /templates?q=holi
    const id = setTimeout(() => {
      const q = new URLSearchParams(location.search).get("q")?.slice(0, 80);
      if (q) setFind({ ...FIRST, q });
    });
    return () => clearTimeout(id);
  }, [limit]);
  return <Finder find={find} onFind={setFind} limit={limit} year={!limit} />;
}
