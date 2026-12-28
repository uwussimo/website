"use client";

import { useCallback, useEffect, useState } from "react";
import { Globe } from "@/components/globe";
import { cn } from "@/lib/utils";

type City = { name: string; latitude: number; longitude: number };

const STOP_MS = 2600;
// how long the tour waits after someone drags the globe or picks a city
const PAUSE_MS = 6000;

/** The globe flies a route through every city in turn; tap a city or drag the globe to take over. */
export function CitiesCard({ cities }: { cities: City[] }) {
  const [active, setActive] = useState(0);
  const [locations] = useState<[number, number][]>(() =>
    cities.map((c) => [c.latitude, c.longitude]),
  );

  // bumped on every interaction, which restarts the tour after a pause
  const [held, setHeld] = useState(0);
  const hold = useCallback(() => setHeld((n) => n + 1), []);

  useEffect(() => {
    if (cities.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const wait = setTimeout(
      () => {
        id = setInterval(
          () => setActive((i) => (i + 1) % cities.length),
          STOP_MS,
        );
      },
      held ? PAUSE_MS : STOP_MS,
    );
    return () => {
      clearTimeout(wait);
      clearInterval(id);
    };
  }, [cities.length, held]);

  return (
    <div className="flex flex-col items-center text-center">
      <Globe
        locations={locations}
        focus={active}
        onInteract={hold}
        className="aspect-square w-full max-w-[360px]"
      />
      <h2 className="mt-6 text-[22px] font-semibold tracking-[-0.03em]">
        Cities so far
      </h2>
      <div className="mt-4 flex flex-wrap justify-center gap-1.5">
        {cities.map((c, i) => (
          <button
            key={c.name}
            type="button"
            onClick={() => {
              setActive(i);
              hold();
            }}
            aria-pressed={i === active}
            className={cn(
              "rounded-full px-3 py-1.5 text-[14px] font-medium tracking-[-0.01em] transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(0.2,0,0,1)] active:scale-95",
              i === active
                ? "bg-[#0a84ff] text-white"
                : "bg-surface-strong text-foreground/60 hover:text-foreground",
            )}
          >
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}
