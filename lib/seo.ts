import type { Settings } from "./settings";
import { avatarSrc, socialLinks } from "./site";

/** The public address of the site, for canonical links, feeds and sitemaps. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://usufdev.com"
).replace(/\/$/, "");

export const SITE_NAME = "usufdev";

export const absoluteUrl = (path: string) =>
  path.startsWith("http") ? path : `${SITE_URL}${path}`;

/** Essay dates are YYYY-MM-DD; feeds and structured data want full dates. */
export const isoDate = (date: string) => new Date(`${date}T00:00:00Z`);

/** schema.org Person for the site's author, shared by every page. */
export const personJsonLd = (profile: Settings["profile"]) => ({
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: profile.name,
  url: SITE_URL,
  image: absoluteUrl(avatarSrc(profile)),
  jobTitle: "Founder & engineer",
  description: profile.tagline,
  sameAs: socialLinks(profile).map(({ href }) => href),
});
