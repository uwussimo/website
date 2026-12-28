// Everything the public pages read from the database. Pages are rendered
// ahead of time and refreshed when the dashboard saves a change.

import { similarSlugs } from "@/lib/similar";
import { db } from "@/prisma/db";
import { mediaUrl } from "./media-url";
import { settingDefaults, type SettingGroup, type Settings } from "./settings";

const orm = db.orm.public;

export async function getStartups() {
  return await orm.Startup.orderBy((s) => s.sortOrder.asc()).all();
}
export type Startup = Awaited<ReturnType<typeof getStartups>>[number];

export async function getExperience(kind: "work" | "education") {
  return await orm.Experience.where({ kind })
    .orderBy((e) => e.sortOrder.asc())
    .all();
}
export type Experience = Awaited<ReturnType<typeof getExperience>>[number];

export type Photo = { src: string; caption: string; mediaId: string };

/** Every polaroid, grouped by the slug of the startup or job it belongs to. */
export async function getPolaroids(): Promise<Record<string, Photo[]>> {
  const rows = await orm.Polaroid.orderBy((p) => p.sortOrder.asc()).all();
  const bySlug: Record<string, Photo[]> = {};
  for (const { ownerSlug, mediaId, caption } of rows) {
    (bySlug[ownerSlug] ??= []).push({
      src: mediaUrl(mediaId),
      caption,
      mediaId,
    });
  }
  return bySlug;
}

export async function getEssays() {
  return await orm.Essay.select(
    "slug",
    "title",
    "date",
    "readTime",
    "description",
    "coverId",
  )
    .where({ published: true })
    .orderBy((e) => e.date.desc())
    .all();
}
export type EssayMeta = Awaited<ReturnType<typeof getEssays>>[number];

export async function getEssay(slug: string) {
  return await orm.Essay.where({ slug, published: true }).first();
}

/** The published essays closest in subject to one of them. */
export async function getSimilarEssays(slug: string) {
  const [essays, texts] = await Promise.all([
    getEssays(),
    orm.Essay.select("slug", "title", "description", "content")
      .where({ published: true })
      .all(),
  ]);
  return similarSlugs(slug, texts).flatMap(
    (s) => essays.find((e) => e.slug === s) ?? [],
  );
}

export async function getPlaces() {
  return await orm.Place.orderBy((p) => p.sortOrder.asc()).all();
}

export async function getStartup(slug: string) {
  return await orm.Startup.where({ slug }).first();
}

/** The work entry that shares a startup's slug, if there is one. */
export async function getExperienceForSlug(slug: string) {
  return await orm.Experience.where({ slug }).first();
}

/** Every settings group, with the defaults filled in for anything unset. */
export async function getSettings(): Promise<Settings> {
  const rows = await orm.Setting.all();
  const saved = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const merged: Record<string, unknown> = {};
  for (const group of Object.keys(settingDefaults) as SettingGroup[]) {
    const stored = saved[group];
    merged[group] = {
      ...settingDefaults[group],
      ...(stored && typeof stored === "object" ? stored : {}),
    };
  }
  return merged as Settings;
}

/** Life photos for the home page: instagram posts, not startup screenshots. */
export async function getLifePhotos(): Promise<Photo[]> {
  const posts = await orm.InstagramPost.orderBy((p) => p.sortOrder.asc()).all();
  return posts.map(({ mediaId, caption }) => ({
    src: mediaUrl(mediaId),
    caption,
    mediaId,
  }));
}

/** Everything a photo picker can offer: every polaroid and instagram post. */
export async function getAllPhotos(): Promise<Photo[]> {
  const [polaroids, posts] = await Promise.all([
    orm.Polaroid.orderBy((p) => p.sortOrder.asc()).all(),
    orm.InstagramPost.orderBy((p) => p.sortOrder.asc()).all(),
  ]);
  return [...polaroids, ...posts].map(({ mediaId, caption }) => ({
    src: mediaUrl(mediaId),
    caption,
    mediaId,
  }));
}
