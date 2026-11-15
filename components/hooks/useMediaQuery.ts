"use client";

import { useEffect, useState } from "react";

/** Live media query match. False on the server and the first client render so hydration matches. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const list = window.matchMedia(query);
    const sync = () => setMatches(list.matches);
    sync();
    list.addEventListener("change", sync);
    return () => list.removeEventListener("change", sync);
  }, [query]);
  return matches;
}

export const SMALL_SCREEN_QUERY = "(max-width: 767px)";
