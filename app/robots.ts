import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// everything public is open to search engines and AI crawlers alike; only
// the dashboard and raw api routes are kept out
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard", "/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
