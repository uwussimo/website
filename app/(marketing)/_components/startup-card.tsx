"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { statusLabels } from "@/lib/career";
import type { Startup } from "@/lib/content";
import { mediaUrl } from "@/lib/media-url";

/**
 * The startup's logo as an app icon: an uploaded one, else the site's
 * apple-touch-icon, else its favicon, else a letter. The image fills the rounded square, the way the App Store shows them.
 */
// logos drawn with a pale rim round the edge, enlarged a little to crop it
const RIMMED = new Set(["OQIM.app"]);

export function StartupLogo({
  startup,
  src,
  size = 48,
  className = "",
}: {
  startup: Pick<Startup, "name" | "link" | "logoId">;
  /** a logo address to use instead of the stored one */
  src?: string;
  size?: number;
  className?: string;
}) {
  const { name, link } = startup;
  const logo = src ?? (startup.logoId ? mediaUrl(startup.logoId) : null);
  // how many of the site's own icons have failed to load so far
  const [failed, setFailed] = useState(0);
  const site = link?.replace(/\/$/, "");
  const icons = site
    ? [`${site}/apple-touch-icon.png`, `${site}/favicon.ico`]
    : [];
  const iconUrl = icons[failed] ?? null;
  // move past this icon, once, however many times its failure is noticed
  const skip = () => setFailed((n) => Math.max(n, failed + 1));

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-[22.5%] ${logo ? "" : "bg-surface-strong"} shadow-[0_2px_8px_rgb(0_0_0/0.08)] ${className}`}
      style={{ width: size, height: size }}
    >
      {logo ? (
        <Image
          src={logo}
          alt={name}
          fill
          sizes={`${size}px`}
          className={`object-cover ${RIMMED.has(name) ? "scale-[1.1]" : ""}`}
        />
      ) : iconUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={iconUrl}
          src={iconUrl}
          alt={name}
          width={size}
          height={size}
          className="size-full object-cover"
          // an icon that fails before hydration never fires onError
          ref={(img) => {
            if (img?.complete && img.naturalWidth === 0) skip();
          }}
          onError={skip}
        />
      ) : (
        <span
          className="font-semibold tracking-[-0.04em]"
          style={{ fontSize: size * 0.42 }}
        >
          {name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

/** A startup as an App Store row: icon, name, one-line pitch, "View". */
export function StartupCard({ startup }: { startup: Startup }) {
  const { slug, name, description, status, founded } = startup;
  return (
    <Link
      href={`/startups/${slug}`}
      className="group flex items-center gap-4 rounded-2xl py-2"
    >
      <StartupLogo
        startup={startup}
        size={64}
        className="transition-transform group-hover:scale-[1.04]"
      />
      <div className="flex min-w-0 flex-1 items-center gap-3 self-stretch py-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[16px] font-semibold tracking-[-0.02em] lowercase">
            {name}
          </h3>
          <p className="meta truncate">{description}</p>
          <p className="meta mt-0.5 truncate text-[12px] text-foreground/40">
            {statusLabels[status] ?? status} · {founded}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-surface-strong px-4 py-1.5 text-[13px] font-semibold tracking-[-0.01em] transition-colors group-hover:bg-foreground group-hover:text-background">
          View
        </span>
      </div>
    </Link>
  );
}
