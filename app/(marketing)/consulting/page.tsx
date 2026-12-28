import type { Metadata } from "next";
import { getSettings, getStartups } from "@/lib/content";
import {
  PERSON,
  absoluteUrl,
  breadcrumbJsonLd,
  pageMetadata,
  shareArt,
} from "@/lib/seo";
import { avatarSrc } from "@/lib/site";
import { Photo } from "@/components/photo";
import { GoogleMeetIcon } from "@/components/google-meet-icon";
import { JsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/reveal";
import { BookButton } from "./book-button";

// Where the navbar's "Book a call" leads.

const PATH = "/consulting";
const DESCRIPTION =
  "Book a one-on-one startup consulting call with Yusuf Abdurakhimov, a founder and engineer. Get help with your idea, first version, first users or team.";

export const metadata: Metadata = pageMetadata({
  title: "Startup consulting: book a call",
  description: DESCRIPTION,
  path: PATH,
  image: shareArt("consulting", "Stuck? Let's talk startups."),
});

const WORDS = "no one two three four five six seven eight nine ten".split(" ");
const inWords = (n: number) => WORDS[n] ?? String(n);

export default async function Consulting() {
  const [{ profile }, startups] = await Promise.all([
    getSettings(),
    getStartups(),
  ]);
  const count = (status: string) =>
    inWords(startups.filter((s) => s.status === status).length);

  return (
    // fills the first screen under the navbar, so the footer waits for a scroll
    <main className="container-site flex min-h-[calc(100svh-70px)] flex-col justify-center py-16">
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "Service",
              name: "Startup consulting",
              serviceType: "Startup consulting",
              description: DESCRIPTION,
              url: absoluteUrl(PATH),
              provider: PERSON,
            },
            breadcrumbJsonLd(["Consulting", PATH]),
          ],
        }}
      />
      <Reveal className="container-narrow">
        <Photo
          src={avatarSrc(profile)}
          alt={`Portrait of ${profile.name}`}
          sizes="72px"
          className="size-[72px] rounded-full"
        />
        <h1 className="mt-6 text-[32px] font-semibold leading-[1.1] tracking-[-0.04em] sm:text-[40px]">
          Stuck? Let&apos;s talk startups.
        </h1>
        <div className="essay-body mt-5">
          <p>
            I&apos;ve worked on {inWords(startups.length)} startups. Of those,{" "}
            {count("acquired")} got acquired and {count("discontinued")} shut
            down, so I know both sides.
          </p>
          <p>
            Bring me the thing you&apos;re stuck on: the idea, the product, the
            first users, the team. We&apos;ll look at it together, and I&apos;ll
            tell you what I&apos;d do.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
          <BookButton />
          <p className="meta">
            30 or 60 minutes on{" "}
            <span className="whitespace-nowrap">
              <GoogleMeetIcon className="mr-1 inline size-4 align-[-3px]" />
              Google Meet
            </span>
          </p>
        </div>
      </Reveal>
    </main>
  );
}
