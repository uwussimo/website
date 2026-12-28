import type { Metadata } from "next";
import { getStartups } from "@/lib/content";
import { collectionJsonLd, pageMetadata, shareArt } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { SectionHeading } from "@/components/section-heading";
import { StartupList } from "../_components/startup-list";

export const metadata: Metadata = pageMetadata({
  title: "Startups founded and built",
  description:
    "Every startup Yusuf Abdurakhimov has founded, built or advised, from Oqim and foyda to 42 and KHM.app: what each does and where it got to.",
  path: "/startups",
  image: shareArt("startups", "The app icons of every startup"),
});

export default async function Startups() {
  const startups = await getStartups();

  return (
    <main className="container-site pt-16 sm:pt-24">
      <JsonLd
        data={collectionJsonLd(
          "Startups",
          "/startups",
          startups.map((s) => [s.name, `/startups/${s.slug}`]),
        )}
      />
      <SectionHeading
        as="h1"
        tag="Startups"
        title="Launched fast, built to last."
        lede="Everything I've founded, built or advised, from a lyceum-era edtech to a creator ecosystem for Central Asia."
        className="mb-12"
      />
      <StartupList startups={startups} />
    </main>
  );
}
