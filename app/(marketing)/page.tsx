import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, TelegramIcon } from "@hugeicons/core-free-icons";
import {
  getEssays,
  getLifePhotos,
  getExperience,
  getSettings,
  getStartups,
} from "@/lib/content";
import { mediaUrl } from "@/lib/media-url";
import { fillPlaceholders } from "@/lib/settings";
import { avatarSrc, yearsBuilding } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { EssayCard } from "./_components/essay-card";
import { Ticker } from "@/components/ticker";
import { Photo } from "@/components/photo";
import { StartupCard, StartupLogo } from "./_components/startup-card";
import { CtaSection } from "./_components/cta-section";

export const metadata: Metadata = pageMetadata({
  title: "Yusuf Abdurakhimov: founder & engineer, building Oqim",
  description:
    "Founder and engineer from Tashkent, building OQIM.app and foyda.app. The startups I've founded and built, and essays on product, shipping and sales.",
  path: "/",
  openGraph: { title: "Yusuf Abdurakhimov: founder & engineer" },
});

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as React.CSSProperties;

export default async function Home() {
  const [startups, work, essays, settings, photos] = await Promise.all([
    getStartups(),
    getExperience("work"),
    getEssays(),
    getSettings(),
    getLifePhotos(),
  ]);
  const { home, profile } = settings;
  const featured = startups.filter((s) => s.featured);
  const numbers = { startups: startups.length, years: yearsBuilding() };
  const fill = (text: string) => fillPlaceholders(text, numbers);

  // hand-picked strip photos first, then every other instagram post, each
  // picture once
  const gallery = [
    ...new Map(
      [...home.strip, ...photos].map(({ mediaId, caption }) => [
        mediaId,
        { mediaId, caption },
      ]),
    ).values(),
  ].slice(0, 12);

  return (
    <main>
      {/* hero */}
      <section className="container-site flex flex-col items-center pb-16 pt-20 text-center sm:pt-28">
        <span className="tag animate-rise">
          <span className="size-2 rounded-full bg-[#22c55e]" />
          {home.badge}
        </span>
        <h1
          className="h-display title-wide animate-rise mt-6 text-balance"
          style={delay(50)}
        >
          {home.title}
        </h1>
        <p
          className="lede measure animate-rise mt-6 text-pretty"
          style={delay(100)}
        >
          {home.subtitle}
        </p>
        <div
          className="animate-rise mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
          style={delay(150)}
        >
          <a
            href={profile.chatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            <HugeiconsIcon icon={TelegramIcon} className="size-4" />
            {home.primaryLabel}
          </a>
          <Link href="/essays" className="btn-secondary">
            {home.secondaryLabel}
          </Link>
        </div>
        <div className="container-narrow animate-rise mt-12" style={delay(200)}>
          <Ticker duration={30} gap={28} fade={20}>
            {startups.map((startup) => (
              <Link
                key={startup.id}
                href={`/startups/${startup.slug}`}
                className="group flex items-center gap-2.5"
              >
                <StartupLogo
                  startup={startup}
                  size={36}
                  className="transition-transform duration-200 group-hover:scale-[1.08]"
                />
                <span className="whitespace-nowrap text-[14px] font-medium tracking-[-0.02em] text-foreground/60 transition-colors group-hover:text-foreground">
                  {startup.name}
                </span>
              </Link>
            ))}
          </Ticker>
        </div>
      </section>

      {/* selected startups */}
      {featured.length > 0 && (
        <section className="container-site mt-32">
          <SectionHeading tag="Selected startups" title={home.startupsTitle} />
          <div className="mt-14 grid gap-x-10 sm:grid-cols-2">
            {featured.map((startup, i) => (
              <Reveal key={startup.id} delay={(i % 2) * 40}>
                <StartupCard startup={startup} />
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 text-center">
            <Link href="/startups" className="btn-secondary">
              All {startups.length} startups
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
            </Link>
          </Reveal>
        </section>
      )}

      {/* about */}
      <section className="container-site mt-32">
        <div className="container-narrow text-center">
          <Photo
            src={avatarSrc(profile)}
            alt={`Portrait of ${profile.name}`}
            sizes="72px"
            className="mx-auto size-[72px] rounded-full"
          />
          <h2 className="mt-5 text-[32px] font-semibold leading-tight tracking-[-0.04em]">
            {home.aboutTitle.replace(/\s+/g, " ")}.
          </h2>
          <p className="lede measure mx-auto mt-3">{fill(home.aboutText)}</p>

          {home.stats.length > 0 && (
            <div className="mt-10 grid grid-cols-2 gap-y-6 sm:grid-cols-3">
              {home.stats.map(({ value, label }) => (
                <div key={label} className="px-2">
                  <p className="text-[28px] font-semibold tracking-[-0.04em] tabular-nums">
                    {fill(value)}
                  </p>
                  <p className="mt-1 text-[13px] leading-snug text-foreground/50">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          )}

          {gallery.length > 0 && (
            <Ticker duration={40} gap={8} fade={12} className="mt-9 py-1">
              {/* repeated so one copy is always wider than the column */}
              {Array.from(
                { length: Math.ceil(8 / gallery.length) },
                () => gallery,
              )
                .flat()
                .map(({ mediaId, caption }, i) => (
                  <div
                    key={`${mediaId}-${i}`}
                    className="img-card size-24 shrink-0 rounded-xl transition-transform duration-200 hover:scale-[1.04] sm:size-28"
                  >
                    <Image
                      src={mediaUrl(mediaId)}
                      alt={caption}
                      title={caption}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                ))}
            </Ticker>
          )}

          <Link
            href="/about"
            className="mt-8 inline-flex items-center gap-1 text-[15px] font-medium text-foreground/70 transition-colors hover:text-foreground"
          >
            More about me
            <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
          </Link>
        </div>
      </section>

      {/* essays */}
      {essays.length > 0 && (
        <section className="container-site mt-32">
          <SectionHeading tag="Writing" title={home.essaysTitle} />
          <Reveal className="mt-10 grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-3">
            {essays.slice(0, 6).map((essay) => (
              <EssayCard key={essay.slug} essay={essay} />
            ))}
          </Reveal>
          <Reveal className="mt-8 text-center">
            <Link href="/essays" className="btn-secondary">
              All {essays.length} essays
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
            </Link>
          </Reveal>
        </section>
      )}

      <CtaSection
        work={work}
        startups={startups}
        home={home}
        chatUrl={profile.chatUrl}
      />
    </main>
  );
}
