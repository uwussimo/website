import type { Metadata } from "next";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  GithubIcon,
  InstagramIcon,
  Linkedin01Icon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons";
import { getEssays, getPlaces, getSettings, getStartups } from "@/lib/content";
import { fillPlaceholders } from "@/lib/settings";
import { avatarSrc, socialLinks, yearsBuilding } from "@/lib/site";
import { Photo } from "@/components/photo";
import { Reveal } from "@/components/reveal";
import { PERSON, absoluteUrl, pageMetadata, shareArt } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { SectionHeading } from "@/components/section-heading";
import { CitiesCard } from "../_components/cities-card";

export const metadata: Metadata = pageMetadata({
  title: "About Yusuf Abdurakhimov, founder & engineer",
  description:
    "Yusuf (Mukhammadyusuf) Abdurakhimov is a founder and engineer from Tashkent. The startups, the jobs, the cities so far, and how the work gets done.",
  path: "/about",
  image: shareArt("about", "Portrait of Yusuf Abdurakhimov in halftone dots"),
  openGraph: { type: "profile" },
});

const SOCIAL_ICONS = {
  GitHub: GithubIcon,
  "X (Twitter)": NewTwitterIcon,
  Instagram: InstagramIcon,
  LinkedIn: Linkedin01Icon,
};

export default async function About() {
  const [places, startups, essays, settings] = await Promise.all([
    getPlaces(),
    getStartups(),
    getEssays(),
    getSettings(),
  ]);
  const { about, profile } = settings;
  const fill = (text: string) =>
    fillPlaceholders(text, {
      startups: startups.length,
      years: yearsBuilding(),
    });
  // "text | essay-address" lines become links to essays
  const principles = about.principles.map((line) => {
    const [text, slug] = line.split("|").map((part) => part.trim());
    return { text, slug };
  });
  return (
    <main className="container-site pt-16 sm:pt-24">
      <JsonLd
        data={{
          "@type": "ProfilePage",
          url: absoluteUrl("/about"),
          mainEntity: PERSON,
        }}
      />
      <SectionHeading
        as="h1"
        tag="About me"
        title={about.title}
        lede={fill(about.lede)}
      />

      <div className="container-narrow mt-14">
        {/* bio */}
        <Reveal>
          <Photo
            src={avatarSrc(profile)}
            alt={`Portrait of ${profile.name}`}
            sizes="72px"
            className="size-[72px] rounded-full"
          />
          <div className="essay-body mt-8">
            <p className="font-medium text-foreground">{fill(about.bioLead)}</p>
            {fill(about.bio)
              .split(/\n+/)
              .filter(Boolean)
              .map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
          </div>
          <p className="meta mt-8">
            {startups.length} startups · {yearsBuilding()}+ years building ·{" "}
            {essays.length} essays
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {socialLinks(profile)
              .filter((s) => s.label in SOCIAL_ICONS)
              .map((s) => (
                <a
                  key={s.href}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-surface-strong px-3.5 py-2 text-[14px] font-medium tracking-[-0.01em] transition-[background-color,transform] duration-200 hover:bg-[#e8e8e8] active:scale-[0.97]"
                >
                  <HugeiconsIcon
                    icon={SOCIAL_ICONS[s.label as keyof typeof SOCIAL_ICONS]}
                    className="size-4"
                    strokeWidth={1.75}
                  />
                  {s.label}
                </a>
              ))}
          </div>
        </Reveal>

        {/* how i work */}
        <Reveal className="mt-16">
          <h2 className="text-[22px] font-semibold tracking-[-0.03em]">
            How I work
          </h2>
          <p className="meta mt-1">Four essays that double as my rules.</p>
          <ul className="mt-4">
            {principles.map(({ text, slug }) => (
              <li key={text}>
                <Link
                  href={slug ? `/essays/${slug}` : "/essays"}
                  className="group -mx-3 flex items-center justify-between gap-3 rounded-2xl px-3 py-3 text-[17px] font-medium tracking-[-0.02em] transition-colors hover:bg-surface"
                >
                  {text}
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    className="size-4 shrink-0 text-foreground/30 transition-[color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* cities */}
        <Reveal className="mt-16">
          <CitiesCard cities={places} />
        </Reveal>
      </div>
    </main>
  );
}
