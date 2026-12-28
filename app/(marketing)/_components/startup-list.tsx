"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { GridViewIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import { statusLabels } from "@/lib/career";
import { statusStyles } from "@/lib/status";
import type { Startup } from "@/lib/content";
import { Reveal } from "@/components/reveal";
import { StartupCard } from "./startup-card";

// each status gets its own icon and colour, so the filter reads at a glance
const FILTERS = [
  { value: "all", icon: GridViewIcon, color: "currentColor" },
  ...["building", "active", "stealth", "discontinued", "acquired"].map(
    (value) => ({ value, ...statusStyles[value] }),
  ),
];

export function StartupList({ startups }: { startups: Startup[] }) {
  const [filter, setFilter] = useState("all");
  const shown =
    filter === "all" ? startups : startups.filter((s) => s.status === filter);

  return (
    <>
      <div className="flex flex-wrap justify-center gap-2">
        {FILTERS.map(({ value, icon, color }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full py-2 pl-3 pr-4 text-[14px] font-medium leading-none tracking-[-0.02em] transition-[background-color,color,transform] duration-200 active:scale-95",
              filter === value
                ? "bg-foreground text-background"
                : "bg-surface-strong text-foreground hover:bg-[#e8e8e8]",
            )}
          >
            <HugeiconsIcon
              icon={icon}
              className="size-4"
              strokeWidth={2}
              // the colour stays on the dark selected pill too
              color={value === "all" ? "currentColor" : color}
            />
            {value === "all" ? "All" : statusLabels[value]}
          </button>
        ))}
      </div>
      <div className="mt-12 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
        {shown.map((startup, i) => (
          <Reveal key={startup.id} delay={(i % 2) * 40}>
            <StartupCard startup={startup} />
          </Reveal>
        ))}
      </div>
      {shown.length === 0 && (
        <p className="meta py-12 text-center">no startups in this category.</p>
      )}
    </>
  );
}
