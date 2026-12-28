import { ImageResponse } from "next/og";
import sharp from "sharp";
import { db } from "@/prisma/db";
import { getSettings, getStartup, getStartups } from "@/lib/content";
import { AUTHOR } from "@/lib/seo";
import { clip, sentenceCase } from "@/lib/seo-text";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const startups = await getStartups();
  return ["site", ...startups.map((s) => s.slug)].map((slug) => ({ slug }));
}

// the renderer can't read webp, so stored images are handed over as png
const picture = async (id: string | null | undefined) => {
  if (!id) return null;
  const media = await db.orm.public.Media.select("data").first({ id });
  if (!media) return null;
  const png = await sharp(Buffer.from(media.data))
    .resize(320, 320, { fit: "cover" })
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
};

/** The card shown when a page is shared: /og/site, or /og/<startup>. */
export async function GET(_: Request, { params }: Props) {
  const { slug } = await params;
  const [startup, { profile }] = await Promise.all([
    slug === "site" ? null : getStartup(slug),
    getSettings(),
  ]);
  if (slug !== "site" && !startup) return new Response(null, { status: 404 });

  const image = await picture(startup ? startup.logoId : profile.avatarId);
  const title = startup ? startup.name.replace(/\.$/, "") : AUTHOR;
  const line = startup
    ? clip(sentenceCase(startup.description), 120)
    : "Founder & engineer from Tashkent. Startups, products and essays.";

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "#0b0b0c",
        color: "#fff",
      }}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          width={160}
          height={160}
          style={{ borderRadius: startup ? 36 : 80 }}
        />
      ) : (
        <div style={{ display: "flex", height: 160 }} />
      )}
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            fontSize: title.length > 24 ? 68 : 88,
            letterSpacing: "-0.04em",
            lineHeight: 1.05,
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 36,
            lineHeight: 1.35,
            color: "#a1a1a6",
          }}
        >
          {line}
        </div>
        <div style={{ marginTop: 40, fontSize: 28, color: "#e9762b" }}>
          usufdev.com
        </div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
