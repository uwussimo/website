import { getEssays, getSettings } from "@/lib/content";
import { SITE_URL, isoDate } from "@/lib/seo";

const escape = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export async function GET() {
  const [essays, { profile }] = await Promise.all([getEssays(), getSettings()]);
  const items = essays
    .map(
      (essay) => `    <item>
      <title>${escape(essay.title)}</title>
      <link>${SITE_URL}/essays/${essay.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/essays/${essay.slug}</guid>
      <pubDate>${isoDate(essay.date).toUTCString()}</pubDate>
      ${essay.description ? `<description>${escape(essay.description)}</description>` : ""}
    </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(profile.name)}: essays</title>
    <link>${SITE_URL}/essays</link>
    <description>Essays on product, startups and the long road from Tashkent.</description>
    <language>en</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
