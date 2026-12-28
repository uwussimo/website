import Link from "next/link";
import type { EssayMeta } from "@/lib/content";
import { mediaUrl } from "@/lib/media-url";

/** An essay as a vertical card: the doodle on top, then title, line, time. */
export function EssayCard({ essay }: { essay: EssayMeta }) {
  return (
    <Link
      href={`/essays/${essay.slug}`}
      className="group flex flex-col rounded-3xl p-2 transition-[background-color,transform] duration-200 hover:bg-surface active:scale-[0.98]"
    >
      <span className="block overflow-hidden rounded-2xl bg-surface">
        {essay.coverId ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`${mediaUrl(essay.coverId)}?w=480`}
            alt=""
            loading="lazy"
            className="aspect-[3/2] w-full object-contain mix-blend-multiply transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.04]"
          />
        ) : (
          <span className="block aspect-[3/2]" />
        )}
      </span>
      <span className="px-1 pb-1 pt-3">
        <span className="line-clamp-2 text-[16px] font-semibold leading-snug tracking-[-0.02em]">
          {essay.title}
        </span>
        {essay.description && (
          <span className="meta mt-1 line-clamp-2 first-letter:uppercase">
            {essay.description}
          </span>
        )}
        <span className="meta mt-2 block text-foreground/40">
          {essay.readTime} read
        </span>
      </span>
    </Link>
  );
}
