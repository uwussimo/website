import type { MetadataRoute } from "next";
import { getEssays, getStartups } from "@/lib/content";
import { mediaUrl } from "@/lib/media-url";
import { SITE_URL, isoDate } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [essays, startups] = await Promise.all([getEssays(), getStartups()]);
  const latest = essays[0] ? isoDate(essays[0].date) : new Date();

  return [
    {
      url: SITE_URL,
      lastModified: latest,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/essays`,
      lastModified: latest,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    { url: `${SITE_URL}/startups`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.8 },
    {
      url: `${SITE_URL}/consulting`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...essays.map((essay) => ({
      url: `${SITE_URL}/essays/${essay.slug}`,
      lastModified: isoDate(essay.date),
      images: essay.coverId
        ? [`${SITE_URL}${mediaUrl(essay.coverId)}?w=1280`]
        : undefined,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
    ...startups.map((startup) => ({
      url: `${SITE_URL}/startups/${startup.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
