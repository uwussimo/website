import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { getSettings, getStartups } from "@/lib/content";
import { JsonLd } from "@/components/json-ld";
import { SITE_NAME, SITE_URL, personJsonLd } from "@/lib/seo";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, startups] = await Promise.all([
    getSettings(),
    getStartups(),
  ]);

  return (
    <div className="site flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
      <JsonLd
        data={{
          "@graph": [
            personJsonLd(settings.profile, startups),
            {
              "@type": "WebSite",
              "@id": `${SITE_URL}/#website`,
              url: SITE_URL,
              name: SITE_NAME,
              alternateName: settings.profile.name,
              inLanguage: "en",
              author: { "@id": `${SITE_URL}/#person` },
            },
          ],
        }}
      />
      <Navbar profile={settings.profile} />
      <div className="flex-1">{children}</div>
      <Footer profile={settings.profile} footer={settings.footer} />
    </div>
  );
}
