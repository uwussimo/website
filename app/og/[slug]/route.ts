import { db } from "@/prisma/db";
import { getEssays, getSettings, getStartup, getStartups } from "@/lib/content";
import {
  essaysArt,
  portraitArt,
  startupArt,
  startupsArt,
} from "@/lib/share-art";
import { shareCard } from "@/lib/share-card";

type Props = { params: Promise<{ slug: string }> };

// pages whose picture is a line of text
const CARDS: Record<string, string[]> = {
  site: ["Hey,", "I build", "apps."],
  consulting: ["Stuck?", "Let's talk", "startups."],
};

export async function generateStaticParams() {
  const startups = await getStartups();
  return [
    ...Object.keys(CARDS),
    "about",
    "essays",
    "startups",
    ...startups.map((s) => s.slug),
  ].map((slug) => ({ slug }));
}

const load = async (ids: (string | null | undefined)[]) => {
  const files = await Promise.all(
    ids.map((id) =>
      id ? db.orm.public.Media.select("data").first({ id }) : null,
    ),
  );
  return files.flatMap((file) => (file ? [file.data] : []));
};

const draw = async (slug: string) => {
  if (slug in CARDS || slug === "about") {
    const [photo] = await load([(await getSettings()).profile.avatarId]);
    if (photo && slug === "about") return portraitArt(photo);
    // there is room for seven around the face
    const apps =
      slug === "site"
        ? await load((await getStartups()).slice(0, 7).map((s) => s.logoId))
        : [];
    return shareCard(CARDS[slug] ?? CARDS.site, photo, apps);
  }
  if (slug === "essays")
    return essaysArt(await load((await getEssays()).map((e) => e.coverId)));
  if (slug === "startups")
    return startupsArt(await load((await getStartups()).map((s) => s.logoId)));

  const startup = await getStartup(slug);
  if (!startup) return null;
  const [logo] = await load([startup.logoId]);
  return logo ? startupArt(logo) : shareCard(CARDS.site, undefined);
};

/** The picture shown when a page is shared: /og/essays, /og/<startup>… */
export async function GET(_: Request, { params }: Props) {
  const art = await draw((await params).slug);
  if (!art) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(art), {
    headers: { "Content-Type": "image/jpeg" },
  });
}
