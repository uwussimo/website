"use client";

import { useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { VolumeHighIcon, VolumeOffIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

/** A startup's film as a banner: plays muted on a loop, sound on a toggle. */
export function VideoBanner({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    video.muted = !muted;
    if (video.paused) void video.play();
    setMuted(!muted);
  };

  return (
    <div className="relative mt-8 overflow-hidden rounded-3xl bg-foreground">
      <video
        ref={ref}
        src={src}
        aria-label={label}
        className="aspect-[16/8] w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      />
      {/* a soft fade at the bottom so the button sits on something calm */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
      />
      <button
        type="button"
        onClick={toggle}
        aria-pressed={!muted}
        aria-label={muted ? "Turn sound on" : "Turn sound off"}
        className={cn(
          "absolute bottom-4 right-4 flex size-10 items-center justify-center rounded-full backdrop-blur-md transition-[background-color,transform] duration-200 active:scale-90",
          muted
            ? "bg-white/20 text-white hover:bg-white/30"
            : "bg-white text-foreground hover:bg-white/90",
        )}
      >
        <HugeiconsIcon
          icon={muted ? VolumeOffIcon : VolumeHighIcon}
          className="size-[18px]"
        />
      </button>
    </div>
  );
}
