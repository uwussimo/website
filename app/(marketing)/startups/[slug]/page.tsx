import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Link01Icon,
} from "@hugeicons/core-free-icons";
import { formatPeriod, statusLabels } from "@/lib/career";
import {
  getEssays,
  getExperienceForSlug,
  getPolaroids,
  getSettings,
  getStartup,
  getStartups,
} from "@/lib/content";
import { Ticker } from "@/components/ticker";
import { JsonLd } from "@/components/json-ld";
import { SITE_URL, absoluteUrl } from "@/lib/seo";
import { mediaUrl } from "@/lib/media-url";
import { avatarSrc } from "@/lib/site";
import { StartupLogo } from "../../_components/startup-card";
import { VideoBanner } from "../../_components/video-banner";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const startups = await getStartups();
  return startups.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const startup = await getStartup((await params).slug);
  if (!startup) return { title: "Startup not found" };
  const url = `/startups/${startup.slug}`;
  const description = `${startup.name}: ${startup.description}`.slice(0, 300);
  return {
    title: startup.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      url,
      title: `${startup.name} · ${startup.role}`,
      description,
      images: startup.logoId
        ? [{ url: mediaUrl(startup.logoId), alt: startup.name }]
        : undefined,
    },
    twitter: { card: "summary", title: startup.name, description },
  };
}

export default async function StartupPage({ params }: Props) {
  const { slug } = await params;
  const [startup, work, polaroids, essays, settings] = await Promise.all([
    getStartup(slug),
    getExperienceForSlug(slug),
    getPolaroids(),
    getEssays(),
    getSettings(),
  ]);
  if (!startup) notFound();

  // essays that tell part of this startup's story
  const brand = startup.name.split(/[.:]/)[0].toLowerCase();
  const related = essays.filter((e) =>
    `${e.title} ${e.description ?? ""}`.toLowerCase().includes(brand),
  );
  const story = work && (work.summary || work.highlights.length > 0);

  const photos = polaroids[slug] ?? [];
  const domain = startup.link?.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const status = statusLabels[startup.status] ?? startup.status;

  // the row under the title, the way a store listing shows it
  const highlights = [
    [startup.users, "users"],
    [startup.founded, "founded"],
    [status, "status"],
  ].filter(([value]) => value);

  // one person per line, either "Name | Role | photo | link" or the
  // shorter "Name https://link" for a co-founder
  const members = (startup.cofounders ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.includes("|")) {
        const [name, role, avatar, url] = line.split("|").map((x) => x.trim());
        return {
          name,
          role: role || "Co-founder",
          avatar: avatar || undefined,
          url: url || undefined,
        };
      }
      const url = line.match(/https?:\/\/\S+$/)?.[0];
      return {
        name: url ? line.slice(0, -url.length).trim() : line,
        role: "Co-founder",
        avatar: undefined as string | undefined,
        url,
      };
    });
  // one article per line: "Title | link | image | outlet | date"
  const press = (startup.press ?? "")
    .split("\n")
    .map((line) => line.split("|").map((x) => x.trim()))
    .filter(([title, url]) => title && url?.startsWith("http"))
    .map(([title, url, image, outlet, date]) => ({
      title,
      url,
      image: image || undefined,
      outlet: outlet || new URL(url).hostname.replace(/^www\./, ""),
      date: date || undefined,
    }));

  // you're added first, unless the list already has you in it
  const me = settings.profile.name.toLowerCase();
  const team = members.some((m) => m.name.toLowerCase() === me)
    ? members.map((m) =>
        m.name.toLowerCase() === me && !m.avatar
          ? { ...m, avatar: avatarSrc(settings.profile) }
          : m,
      )
    : [
        {
          name: settings.profile.name,
          role: startup.role,
          avatar: avatarSrc(settings.profile) as string | undefined,
          url: undefined as string | undefined,
        },
        ...members,
      ];

  const instagram = startup.instagramUrl?.match(
    /instagram\.com\/([^/?#]+)/,
  )?.[1];

  const information = [
    ["Role", startup.role],
    work && ["Period", formatPeriod(work)],
    ["Users", startup.users],
    ["MRR", startup.mrr],
    ["Founded", startup.founded],
    ["Status", status],
  ].filter((row): row is string[] => Boolean(row && row[1]));

  const isApp = Boolean(startup.appStoreUrl || startup.playStoreUrl);
  const jsonLd = {
    "@type": isApp ? "MobileApplication" : "Organization",
    name: startup.name,
    description: startup.description,
    url: startup.link ?? absoluteUrl(`/startups/${startup.slug}`),
    ...(startup.logoId ? { logo: absoluteUrl(mediaUrl(startup.logoId)) } : {}),
    ...(isApp
      ? {
          operatingSystem: [
            startup.appStoreUrl && "iOS",
            startup.playStoreUrl && "Android",
          ]
            .filter(Boolean)
            .join(", "),
          applicationCategory: "BusinessApplication",
          installUrl: startup.appStoreUrl ?? startup.playStoreUrl,
          creator: { "@id": `${SITE_URL}/#person` },
        }
      : {
          foundingDate: startup.founded,
          founder: { "@id": `${SITE_URL}/#person` },
        }),
    sameAs: [
      startup.link,
      startup.appStoreUrl,
      startup.playStoreUrl,
      startup.instagramUrl,
    ].filter(Boolean),
  };

  return (
    <main className="container-site pt-10 sm:pt-16">
      <JsonLd data={jsonLd} />
      <div className="container-narrow">
        <Link
          href="/startups"
          className="meta inline-flex items-center gap-1 transition-colors hover:text-foreground"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
          All startups
        </Link>

        {startup.videoUrl && (
          <VideoBanner
            src={startup.videoUrl}
            label={`${startup.name}: a short film`}
          />
        )}

        {/* header */}
        <header className="mt-8 flex flex-col-reverse gap-6 sm:flex-row sm:items-start sm:justify-between sm:gap-10">
          <div className="min-w-0">
            <h1 className="text-[36px] font-semibold leading-[1.05] tracking-[-0.045em] sm:text-[48px]">
              {startup.name}
            </h1>
            <p className="mt-2 text-[15px] font-medium text-foreground/50">
              {startup.role}
            </p>

            {highlights.length > 0 && (
              <div className="mt-6 flex">
                {highlights.map(([value, label], i) => (
                  <div key={label} className={i === 0 ? "pr-6" : "px-6"}>
                    <p className="text-[15px] font-semibold tracking-[-0.02em] lowercase">
                      {value}
                    </p>
                    <p className="text-[12px] text-foreground/50">{label}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="-mx-1 mt-7 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
              {startup.link && (
                <a
                  href={startup.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary shrink-0 px-4 py-2.5 text-[15px]"
                >
                  Visit {domain}
                  <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" />
                </a>
              )}
              {startup.appStoreUrl && (
                <a
                  href={startup.appStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary shrink-0 px-4 py-2.5 text-[15px]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/icons/app-store.svg"
                    alt=""
                    className="size-[18px]"
                  />
                  App Store
                </a>
              )}
              {startup.playStoreUrl && (
                <a
                  href={startup.playStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary shrink-0 px-4 py-2.5 text-[15px]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/icons/google-play.svg"
                    alt=""
                    className="h-[18px] w-auto"
                  />
                  Google Play
                </a>
              )}
            </div>
          </div>
          <StartupLogo
            startup={startup}
            size={112}
            className="shadow-[0_8px_24px_rgb(0_0_0/0.12)]"
          />
        </header>

        {/* screenshots, drifting left; a short set repeats to fill the row */}
        {photos.length === 1 && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photos[0].src}
            alt={`${startup.name}: ${photos[0].caption}`}
            title={photos[0].caption}
            className="mt-10 w-full rounded-2xl"
          />
        )}
        {photos.length > 1 && (
          <Ticker duration={35} gap={8} fade={8} className="mt-10 py-1">
            {Array.from({ length: Math.ceil(10 / photos.length) }, () => photos)
              .flat()
              .map(({ src, caption }, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`${src}-${i}`}
                  src={src}
                  alt={`${startup.name}: ${caption}`}
                  title={caption}
                  className="h-[180px] w-auto shrink-0 rounded-xl object-cover transition-transform duration-200 hover:scale-[1.04] sm:h-[220px]"
                />
              ))}
          </Ticker>
        )}

        {/* about */}
        <section className="mt-10">
          <h2 className="text-[22px] font-semibold tracking-[-0.03em]">
            About
          </h2>
          <p className="body-text mt-3 text-foreground/70 first-letter:uppercase">
            {startup.description}
          </p>
        </section>

        {/* story */}
        {(story || related.length > 0) && (
          <section className="mt-12">
            <h2 className="text-[22px] font-semibold tracking-[-0.03em]">
              Story
            </h2>
            {work?.summary && (
              <p className="body-text mt-3 text-foreground/70 first-letter:uppercase">
                {work.summary}
              </p>
            )}
            {work && work.highlights.length > 0 && (
              <ol className="mt-5 space-y-3">
                {work.highlights.map((h, i) => (
                  <li key={h} className="flex gap-4 text-[15px]">
                    <span className="w-4 shrink-0 text-right font-semibold tabular-nums text-foreground/30">
                      {i + 1}
                    </span>
                    <span className="text-foreground/80 first-letter:uppercase">
                      {h}
                    </span>
                  </li>
                ))}
              </ol>
            )}
            {related.map((essay) => (
              <Link
                key={essay.slug}
                href={`/essays/${essay.slug}`}
                className="group mt-6 flex items-center gap-4 rounded-2xl bg-surface p-4 transition-colors hover:bg-surface-strong"
              >
                <span className="min-w-0 flex-1">
                  <span className="meta block">
                    Essay · {essay.readTime} read
                  </span>
                  <span className="mt-0.5 block font-semibold tracking-[-0.02em]">
                    {essay.title}
                  </span>
                </span>
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  className="size-4 shrink-0 text-foreground/40 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            ))}
          </section>
        )}

        {/* team */}
        {team.length > 1 && (
          <section className="mt-12">
            <h2 className="text-[22px] font-semibold tracking-[-0.03em]">
              Team
            </h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {team.map((person) => {
                const body = (
                  <>
                    {person.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={person.avatar}
                        alt=""
                        className="size-11 shrink-0 rounded-full object-cover object-top"
                      />
                    ) : (
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-strong text-[15px] font-semibold text-foreground/70">
                        {person.name
                          .split(/\s+/)
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join("")}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold tracking-[-0.02em]">
                        {person.name}
                      </span>
                      <span className="block truncate text-[13px] text-foreground/50">
                        {person.role}
                      </span>
                    </span>
                    {person.url?.includes("instagram.com") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src="/icons/instagram.svg"
                        alt="Instagram"
                        className="size-[18px] shrink-0 opacity-80 transition-opacity duration-200 group-hover:opacity-100"
                      />
                    ) : person.url?.includes("linkedin.com") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src="/icons/linkedin.svg"
                        alt="LinkedIn"
                        className="size-[18px] shrink-0 opacity-80 transition-opacity duration-200 group-hover:opacity-100"
                      />
                    ) : (
                      person.url && (
                        <HugeiconsIcon
                          icon={Link01Icon}
                          className="size-[18px] shrink-0 text-foreground/40 transition-colors duration-200 group-hover:text-foreground"
                        />
                      )
                    )}
                  </>
                );
                return (
                  <li key={person.name}>
                    {person.url ? (
                      <a
                        href={person.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-3 rounded-2xl bg-surface p-3 transition-[background-color,transform] duration-200 hover:bg-surface-strong active:scale-[0.98]"
                      >
                        {body}
                      </a>
                    ) : (
                      <div className="flex items-center gap-3 rounded-2xl bg-surface p-3">
                        {body}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* press */}
        {press.length > 0 && (
          <section className="mt-12">
            <h2 className="text-[22px] font-semibold tracking-[-0.03em]">
              Press
            </h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {press.map((article) => (
                <li key={article.url}>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block h-full rounded-2xl bg-surface p-2 transition-[background-color,transform] duration-200 hover:bg-surface-strong active:scale-[0.98]"
                  >
                    {article.image && (
                      <div className="overflow-hidden rounded-xl">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={article.image}
                          alt=""
                          loading="lazy"
                          className="aspect-[16/9] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                    )}
                    <div className="px-2 pt-3 pb-2">
                      <p className="meta text-[12px]">
                        {article.outlet}
                        {article.date && (
                          <>
                            {" · "}
                            <time dateTime={article.date}>
                              {new Date(
                                `${article.date}T00:00:00Z`,
                              ).toLocaleDateString("en-US", {
                                month: "short",
                                year: "numeric",
                                timeZone: "UTC",
                              })}
                            </time>
                          </>
                        )}
                      </p>
                      <p className="mt-1 line-clamp-3 text-[15px] font-medium leading-snug tracking-[-0.01em]">
                        {article.title}
                      </p>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* information */}
        <section className="mt-12">
          <h2 className="text-[22px] font-semibold tracking-[-0.03em]">
            Information
          </h2>
          <dl className="mt-3">
            {information.map(([label, value]) => (
              <div
                key={label}
                className="flex items-baseline justify-between gap-6 py-2 text-[15px]"
              >
                <dt className="text-foreground/50">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
            {startup.link && (
              <div className="flex items-baseline justify-between gap-6 py-2 text-[15px]">
                <dt className="text-foreground/50">Website</dt>
                <dd>
                  <a
                    href={startup.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link font-medium"
                  >
                    {domain}
                  </a>
                </dd>
              </div>
            )}
            {startup.instagramUrl && (
              <div className="flex items-baseline justify-between gap-6 py-2 text-[15px]">
                <dt className="text-foreground/50">Instagram</dt>
                <dd>
                  <a
                    href={startup.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link font-medium"
                  >
                    {instagram ? `@${instagram}` : "Instagram"}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </section>
      </div>
    </main>
  );
}
