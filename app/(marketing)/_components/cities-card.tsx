"use client";

import { useEffect, useState } from "react";
import { DotText } from "@/components/dot-text";
import { FLIGHT_MS, Globe } from "@/components/globe";

type City = { name: string; latitude: number; longitude: number };

const STOP_MS = 3800;

/** A film with nothing to press: the globe flies from city to city, and each name is printed in dots as it lands. */
export function CitiesCard({ cities }: { cities: City[] }) {
  const [active, setActive] = useState(0);
  const [locations] = useState<[number, number][]>(() =>
    cities.map((c) => [c.latitude, c.longitude]),
  );

  useEffect(() => {
    if (cities.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(
      () => setActive((i) => (i + 1) % cities.length),
      STOP_MS,
    );
    return () => clearInterval(id);
  }, [cities.length]);

  if (!cities.length) return null;
  return (
    <div className="flex flex-col items-center text-center">
      <h2 className="text-[22px] font-semibold tracking-[-0.03em]">
        Cities so far
      </h2>
      <div className="pointer-events-none relative w-full max-w-[460px]">
        <Globe
          locations={locations}
          focus={active}
          className="aspect-square w-full [mask-image:radial-gradient(closest-side,#000_70%,transparent)]"
        />
        {/* the camera always lands with the city in the middle */}
        <span
          key={active}
          aria-hidden
          className="absolute left-1/2 top-1/2 motion-reduce:hidden"
        >
          {[0, 260].map((late) => (
            <span
              key={late}
              className="absolute -left-12 -top-12 size-24 animate-land rounded-full border-2 border-[#0a84ff] opacity-0"
              style={{ animationDelay: `${FLIGHT_MS + late}ms` }}
            />
          ))}
        </span>
      </div>
      <DotText
        text={cities[active].name}
        delay={350}
        className="pointer-events-none -mt-4 h-[72px] w-full sm:h-[104px] motion-reduce:hidden"
      />
      {/* for screen readers, and for anyone who has motion turned off */}
      <p className="sr-only motion-reduce:not-sr-only">
        {cities.map((c) => c.name).join(", ")}
      </p>
    </div>
  );
}
