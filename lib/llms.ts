import { statusLabels } from "./career";
import { getEssay, getEssays, getSettings, getStartups } from "./content";
import { fillPlaceholders } from "./settings";
import { FULL_NAME, SITE_URL } from "./seo";
import { yearsBuilding } from "./site";

/**
 * The site as plain markdown for language models, following llmstxt.org:
 * who the author is, then every page and essay with a one-line summary.
 * With `full`, each essay's whole text follows its entry.
 */
export async function llmsText({ full }: { full: boolean }) {
  const [settings, essays, startups] = await Promise.all([
    getSettings(),
    getEssays(),
    getStartups(),
  ]);
  const { profile, about } = settings;
  const lede = fillPlaceholders(about.lede, {
    years: yearsBuilding(),
    startups: startups.length,
  });

  const lines = [
    `# ${profile.name}`,
    "",
    `> ${profile.tagline}. ${lede}`,
    "",
    `Full name: ${FULL_NAME}.`,
    "",
    about.bioLead,
    "",
    about.bio,
    "",
    "## Pages",
    "",
    `- [Home](${SITE_URL}/): selected startups, writing and how to get in touch`,
    `- [About](${SITE_URL}/about): background, the cities lived in, and links`,
    `- [Startups](${SITE_URL}/startups): every startup founded or built, with status`,
    `- [Essays](${SITE_URL}/essays): all essays, newest first`,
    `- [Startup consulting](${SITE_URL}/consulting): book a one-on-one call about an idea, first version, first users or team`,
    `- [RSS](${SITE_URL}/rss.xml): the essays as a feed`,
    "",
    "## Startups",
    "",
    ...startups.map(
      (s) =>
        `- [${s.name}](${SITE_URL}/startups/${s.slug}): ${s.description} (role: ${s.role}; founded ${s.founded}; ${statusLabels[s.status] ?? s.status}${s.users ? `; ${s.users}` : ""})`,
    ),
    "",
    "## Essays",
    "",
  ];

  for (const essay of essays) {
    lines.push(
      `- [${essay.title}](${SITE_URL}/essays/${essay.slug}): ${essay.description ?? ""} (${essay.date}, ${essay.readTime} read)`,
    );
  }

  if (full) {
    for (const meta of essays) {
      const essay = await getEssay(meta.slug);
      if (!essay) continue;
      lines.push(
        "",
        "---",
        "",
        `# ${essay.title}`,
        "",
        `Source: ${SITE_URL}/essays/${essay.slug} · ${essay.date} · ${essay.readTime} read`,
        "",
        essay.content.trim(),
      );
    }
  } else {
    lines.push(
      "",
      "## Optional",
      "",
      `- [Full text](${SITE_URL}/llms-full.txt): every essay in full, as markdown`,
    );
  }

  return lines.join("\n") + "\n";
}

export const textResponse = (body: string) =>
  new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
