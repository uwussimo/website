import { notFound } from "next/navigation";
import Link from "next/link";
import { mediaUrl } from "@/lib/media-url";
import { SITE_NAME, SITE_URL, absoluteUrl, isoDate } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import type { Metadata } from "next";
import { getEssay, getEssays, getSimilarEssays } from "@/lib/content";
import { EssayCard } from "../../_components/essay-card";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const essays = await getEssays();
  return essays.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getEssay(slug);
  if (!post) return { title: "Essay not found" };
  const url = `/essays/${post.slug}`;
  const image = post.coverId
    ? {
        url: `${mediaUrl(post.coverId)}?w=1280&fm=jpg`,
        width: 1280,
        height: 853,
        alt: post.title,
      }
    : undefined;
  return {
    title: post.title,
    description: post.description ?? undefined,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      url,
      title: post.title,
      description: post.description ?? undefined,
      publishedTime: isoDate(post.date).toISOString(),
      authors: [SITE_URL],
      images: image ? [image] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description ?? undefined,
      images: image ? [image.url] : undefined,
    },
  };
}

export default async function Essay({ params }: Props) {
  const { slug } = await params;
  const post = await getEssay(slug);
  if (!post) notFound();
  const similar = await getSimilarEssays(slug);

  const words = post.content.split(/\s+/).filter(Boolean).length;

  return (
    <main className="container-site pt-12 sm:pt-20">
      <JsonLd
        data={{
          "@type": "BlogPosting",
          headline: post.title,
          description: post.description ?? undefined,
          datePublished: isoDate(post.date).toISOString(),
          url: absoluteUrl(`/essays/${post.slug}`),
          mainEntityOfPage: absoluteUrl(`/essays/${post.slug}`),
          image: post.coverId
            ? absoluteUrl(`${mediaUrl(post.coverId)}?w=1280&fm=jpg`)
            : undefined,
          wordCount: words,
          inLanguage: "en",
          author: { "@id": `${SITE_URL}/#person` },
          publisher: { "@id": `${SITE_URL}/#person` },
        }}
      />
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            {
              "@type": "ListItem",
              position: 2,
              name: "Essays",
              item: absoluteUrl("/essays"),
            },
            {
              "@type": "ListItem",
              position: 3,
              name: post.title,
              item: absoluteUrl(`/essays/${post.slug}`),
            },
          ],
        }}
      />
      <article className="container-narrow">
        <header className="mb-8 flex flex-col items-center text-center">
          <Link
            href="/essays"
            className="meta mb-8 inline-flex items-center gap-1 rounded-full bg-surface-strong px-3 py-1.5 transition-colors hover:text-foreground"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
            All essays
          </Link>
          <h1 className="h-section text-balance">{post.title}</h1>
          <p className="meta mt-5">
            <time dateTime={post.date}>{post.date}</time> · {post.readTime} read
          </p>
        </header>
        {post.coverId && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`${mediaUrl(post.coverId)}?w=1280&fm=jpg`}
            alt=""
            className="mb-10 aspect-[3/2] w-full object-contain mix-blend-multiply"
          />
        )}
        <div className="essay-body">
          <ReactMarkdown rehypePlugins={[rehypeRaw]}>
            {post.content}
          </ReactMarkdown>
        </div>
      </article>

      {/* telegram's instant view reads this section by its id */}
      {similar.length > 0 && (
        <section id="similar-essays" className="mt-20">
          <h2 className="text-center text-[22px] font-semibold tracking-[-0.03em]">
            Similar essays
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-3">
            {similar.map((essay) => (
              <div key={essay.slug} className="max-sm:last:hidden">
                <EssayCard essay={essay} />
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
