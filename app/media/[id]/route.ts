import sharp from "sharp";
import { db } from "@/prisma/db";

// widths a thumbnail may be asked for, so the cache can't be filled with
// every size someone types into the url
const WIDTHS = new Set([160, 320, 480, 640, 1280]);

// an image never changes once stored (an edit uploads a new one under a new
// id), so browsers and the cdn may keep it forever.
// ?w=320 returns a 3:2 thumbnail made here rather than shrunk by the
// browser, which keeps thin line art crisp; &trim=1 first crops away the
// empty margin around a drawing so it fills the frame; &fm=jpg returns a
// jpeg, for telegram and other link previews that do not take webp.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response(null, { status: 404 });

  const media = await db.orm.public.Media.select("data", "mimeType").first({
    id,
  });
  if (!media) return new Response(null, { status: 404 });

  const headers = {
    "Content-Type": media.mimeType,
    "Cache-Control": "public, max-age=31536000, immutable",
  };

  const url = new URL(request.url);
  const width = Number(url.searchParams.get("w"));
  if (!WIDTHS.has(width) || !media.mimeType.startsWith("image/")) {
    return new Response(Buffer.from(media.data), { headers });
  }

  let image = sharp(Buffer.from(media.data));
  if (url.searchParams.get("trim") === "1") {
    image = sharp(await image.trim({ threshold: 20 }).toBuffer());
  }
  const jpeg = url.searchParams.get("fm") === "jpg";
  const resized = image
    .resize({
      width,
      height: Math.round((width * 2) / 3),
      fit: "contain",
      background: "#ffffff",
      kernel: "lanczos3",
    })
    .sharpen({ sigma: 0.6 });
  const thumb = await (
    jpeg
      ? resized
          .flatten({ background: "#ffffff" })
          .jpeg({ quality: 90, chromaSubsampling: "4:4:4" })
      : resized.webp({ quality: 90 })
  ).toBuffer();

  return new Response(new Uint8Array(thumb), {
    headers: { ...headers, "Content-Type": jpeg ? "image/jpeg" : "image/webp" },
  });
}
