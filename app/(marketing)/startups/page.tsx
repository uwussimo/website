import type { Metadata } from "next";
import { getStartups } from "@/lib/content";
import { SectionHeading } from "@/components/section-heading";
import { StartupList } from "../_components/startup-list";

export const metadata: Metadata = {
  title: "Startups",
  description:
    "Startups I've founded, built and advised: what they do, where they got to, and where they are now.",
  alternates: { canonical: "/startups" },
  openGraph: { url: "/startups", title: "Startups by Yusuf Abdurakhimov" },
};

export default async function Startups() {
  const startups = await getStartups();

  return (
    <main className="container-site pt-16 sm:pt-24">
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
