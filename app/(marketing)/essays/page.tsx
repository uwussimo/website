import type { Metadata } from "next";
import Link from "next/link";
import { getEssays } from "@/lib/content";
import { mediaUrl } from "@/lib/media-url";
import { collectionJsonLd, pageMetadata, shareArt } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = pageMetadata({
  title: "Essays on startups, product and shipping",
  description:
    "Essays by Yusuf Abdurakhimov on shipping products, building startup teams, sales, and the long road from Tashkent to the Bay Area.",
  path: "/essays",
  image: shareArt("essays", "A wall of essay doodles"),
});

export default async function Essays() {
  const essays = await getEssays();

  return (
    <main className="container-site pt-16 sm:pt-24">
      <JsonLd
        data={collectionJsonLd(
          "Essays",
          "/essays",
          essays.map((e) => [e.title, `/essays/${e.slug}`]),
        )}
      />
      <SectionHeading
        as="h1"
        tag="Writing"
        title="Things I've written."
        lede="Essays on product, startups and the long road from Tashkent."
      />
      <div className="container-narrow mt-14">
        {essays.map((essay, i) => (
          <Reveal key={essay.slug} delay={Math.min(i, 4) * 25}>
            <Link
              href={`/essays/${essay.slug}`}
              className="group -mx-3 flex items-center gap-5 rounded-2xl px-3 py-3 transition-colors duration-200 hover:bg-surface"
            >
              {essay.coverId && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`${mediaUrl(essay.coverId)}?w=480`}
                  alt=""
                  loading="lazy"
                  className="aspect-[3/2] w-36 shrink-0 object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-[1.03] sm:w-48"
                />
              )}
              <span className="min-w-0 flex-1">
                <span className="h-card block">{essay.title}</span>
                {essay.description && (
                  <span className="meta measure mt-1 block">
                    {essay.description}
                  </span>
                )}
              </span>
              <span className="meta hidden shrink-0 sm:block">
                {essay.readTime}
              </span>
            </Link>
          </Reveal>
        ))}
        {essays.length === 0 && <p className="meta">no essays yet.</p>}
      </div>
    </main>
  );
}
