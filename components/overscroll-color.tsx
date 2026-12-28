"use client";

import { useEffect, useRef } from "react";

/**
 * Marks a dark part at the top or the end of a page. While it is in view,
 * the browser's bounce past the edge shows that colour instead of white;
 * with `track`, so does the strip behind the scrollbar.
 */
export function OverscrollColor({
  color,
  track = false,
}: {
  color: string;
  track?: boolean;
}) {
  const mark = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mark.current) return;
    const { style } = document.documentElement;
    let on = false;
    const set = (next: boolean) => {
      // leave the page alone unless this mark is the one that changed it
      if (next === on) return;
      on = next;
      style.backgroundColor = on ? color : "";
      if (track) style.setProperty("--scroll-track", on ? color : "");
    };
    const observer = new IntersectionObserver(
      ([entry]) => set(entry.isIntersecting),
      { rootMargin: "0px 0px 200px" },
    );
    observer.observe(mark.current);
    return () => {
      observer.disconnect();
      set(false);
    };
  }, [color, track]);

  return <div ref={mark} aria-hidden />;
}
