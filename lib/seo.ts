import type { Metadata } from "next";
import { parsePress } from "./press";
import type { Settings } from "./settings";
import { avatarSrc, socialLinks } from "./site";

/** The public address of the site, for canonical links, feeds and sitemaps. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://usufdev.com"
).replace(/\/$/, "");

export const SITE_NAME = "usufdev";
export const AUTHOR = "Yusuf Abdurakhimov";
export const FULL_NAME = "Mukhammadyusuf Abdurakhimov";
export const PERSON = { "@id": `${SITE_URL}/#person` };

export const absoluteUrl = (path: string) =>
  path.startsWith("http") ? path : `${SITE_URL}${path}`;

/** Essay dates are YYYY-MM-DD; feeds and structured data want full dates. */
export const isoDate = (date: string) => new Date(`${date}T00:00:00Z`);

// google shows about 60 characters of a title; past that the name is
// dropped so the part people search for isn't cut off
const fullTitle = (title: string) =>
  title.includes(AUTHOR) || `${title} · ${AUTHOR}`.length > 62
    ? title
    : `${title} · ${AUTHOR}`;

/** A drawn picture from /og; raise the version when the drawings change. */
export const shareArt = (name: string, alt: string) => ({
  url: `/og/${name}?v=2`,
  width: 1200,
  height: 630,
  alt,
});

/**
 * Everything a page tells search engines and link previews about itself.
 * Every page needs its own: next merges metadata shallowly, so a page that
 * sets openGraph loses the layout's image and site name.
 */
export const pageMetadata = ({
  title,
  description,
  path,
  image = shareArt("site", AUTHOR),
  openGraph,
}: {
  title: string;
  description: string;
  path: string;
  image?: { url: string; width: number; height: number; alt: string };
  openGraph?: Metadata["openGraph"];
}): Metadata => ({
  title: { absolute: fullTitle(title) },
  description,
  alternates: {
    canonical: path,
    types: { "application/rss+xml": [{ url: "/rss.xml", title: "Essays" }] },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    url: path,
    title,
    description,
    images: [image],
    ...openGraph,
  },
  twitter: {
    card: "summary_large_image",
    creator: "@uwussimo",
    title,
    description,
    images: [image.url],
  },
});

/** schema.org Person for the site's author, shared by every page. */
export const personJsonLd = (
  profile: Settings["profile"],
  startups: {
    name: string;
    role: string;
    status: string;
    link: string | null;
    press: string | null;
  }[],
) => ({
  "@type": "Person",
  ...PERSON,
  name: profile.name,
  // full name, a common spelling of it, and handles
  alternateName: [
    FULL_NAME,
    "Muhammadyusuf Abdurakhimov",
    SITE_NAME,
    "uwussimo",
  ],
  url: SITE_URL,
  image: absoluteUrl(avatarSrc(profile)),
  jobTitle: "Founder & engineer",
  description: profile.tagline,
  knowsAbout: [
    "Startups",
    "Product development",
    "Software engineering",
    "TypeScript",
  ],
  // "Builder in residence @ Dorim.com" works for Dorim, not the product
  worksFor: startups
    .filter((s) => s.status === "building")
    .map((s) => {
      const employer = s.role.split("@")[1]?.trim();
      return {
        "@type": "Organization",
        name: employer ?? s.name,
        ...(!employer && s.link ? { url: s.link } : {}),
      };
    }),
  subjectOf: startups.flatMap((s) => pressJsonLd(s.press)),
  sameAs: socialLinks(profile).map(({ href }) => href),
});

export const pressJsonLd = (press: string | null) =>
  parsePress(press).map((article) => ({
    "@type": "NewsArticle",
    headline: article.title,
    url: article.url,
    ...(article.date ? { datePublished: article.date } : {}),
    publisher: { "@type": "Organization", name: article.outlet },
  }));

/** The trail shown above a result: Home › Essays › This essay. */
export const breadcrumbJsonLd = (...trail: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"], ...trail].map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: absoluteUrl(path),
  })),
});

/** An index page and the pages it lists, in order. */
export const collectionJsonLd = (
  name: string,
  path: string,
  items: [name: string, path: string][],
) => ({
  "@graph": [
    {
      "@type": "CollectionPage",
      name,
      url: absoluteUrl(path),
      author: PERSON,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: items.length,
        itemListElement: items.map(([itemName, itemPath], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: itemName,
          url: absoluteUrl(itemPath),
        })),
      },
    },
    breadcrumbJsonLd([name, path]),
  ],
});
