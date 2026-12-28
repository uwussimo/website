import sharp, { type OverlayOptions, type Sharp } from "sharp";

// Pictures for link previews. They carry no text: the preview already shows
// the page's title and description next to them.
const W = 1200;
const H = 630;
const INK = "#0b0b0c";

const canvas = (background: string) =>
  sharp({ create: { width: W, height: H, channels: 3, background } });

const jpeg = (image: Sharp) =>
  image.jpeg({ quality: 88, chromaSubsampling: "4:4:4" }).toBuffer();

const svg = (inner: string, width = W, height = H) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${inner}</svg>`,
  );

const rounded = async (image: Uint8Array, size: number, radius: number) =>
  sharp(
    await sharp(Buffer.from(image))
      .resize(size, size, { fit: "cover" })
      .ensureAlpha()
      .png()
      .toBuffer(),
  )
    .composite([
      {
        input: svg(
          `<rect width="${size}" height="${size}" rx="${radius}"/>`,
          size,
          size,
        ),
        blend: "dest-in",
      },
    ])
    .png()
    .toBuffer();

const shadow = (x: number, y: number, size: number, opacity: number) =>
  `<rect x="${x}" y="${y + size * 0.08}" width="${size}" height="${size}" rx="${size * 0.225}" fill="#000" opacity="${opacity}" filter="url(#blur)"/>`;
const blur = (deviation: number) =>
  `<defs><filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${deviation}"/></filter></defs>`;

/** A tilted wall of essay doodles, running off every edge. */
export async function essaysArt(covers: Uint8Array[]) {
  const tile = { width: 396, height: 264, gap: 22 };
  const columns = 4;
  const rows = 4;
  const wall = {
    width: columns * (tile.width + tile.gap),
    height: rows * (tile.height + tile.gap),
  };
  const mask = svg(
    `<rect width="${tile.width}" height="${tile.height}" rx="26"/>`,
    tile.width,
    tile.height,
  );
  const tiles = await Promise.all(
    covers.slice(0, columns * rows).map((cover) =>
      sharp(Buffer.from(cover))
        .resize(tile.width, tile.height, {
          fit: "contain",
          background: "#fff",
        })
        .ensureAlpha()
        .composite([{ input: mask, blend: "dest-in" }])
        .png()
        .toBuffer(),
    ),
  );
  const layers: OverlayOptions[] = Array.from(
    { length: tiles.length ? columns * rows : 0 },
    (_, i) => ({
      input: tiles[i % tiles.length],
      left: (i % columns) * (tile.width + tile.gap),
      top: Math.floor(i / columns) * (tile.height + tile.gap),
    }),
  );
  const flat = await sharp({
    create: { ...wall, channels: 3, background: "#e9762b" },
  })
    .composite(layers)
    .png()
    .toBuffer();
  const tilted = await sharp(flat)
    .rotate(-8, { background: "#e9762b" })
    .png()
    .toBuffer({ resolveWithObject: true });
  return jpeg(
    sharp(tilted.data).extract({
      left: Math.round((tilted.info.width - W) / 2),
      top: Math.round((tilted.info.height - H) / 2),
      width: W,
      height: H,
    }),
  );
}

/** Every startup's app icon in two centred rows. */
export async function startupsArt(logos: Uint8Array[]) {
  const size = 218;
  const gap = 44;
  const top = Math.ceil(logos.length / 2);
  const rows = [logos.slice(0, top), logos.slice(top)].filter((r) => r.length);
  const y0 = (H - rows.length * size - (rows.length - 1) * gap) / 2;
  const spots = rows.flatMap((row, r) => {
    const x0 = (W - row.length * size - (row.length - 1) * gap) / 2;
    return row.map((logo, i) => ({
      logo,
      left: Math.round(x0 + i * (size + gap)),
      top: Math.round(y0 + r * (size + gap)),
    }));
  });
  const icons = await Promise.all(
    spots.map(async ({ logo, left, top: y }) => ({
      input: await rounded(logo, size, size * 0.225),
      left,
      top: y,
    })),
  );
  return jpeg(
    canvas("#f5f5f7").composite([
      {
        input: svg(
          blur(size * 0.09) +
            spots.map((s) => shadow(s.left, s.top, size, 0.16)).join(""),
        ),
      },
      ...icons,
    ]),
  );
}

/** One startup: its icon, over a blurred wash of its own colours. */
export async function startupArt(logo: Uint8Array) {
  const size = 300;
  const left = (W - size) / 2;
  const top = (H - size) / 2;
  const wash = await sharp(
    await sharp(Buffer.from(logo))
      .flatten({ background: "#fff" })
      .resize(W, H, { fit: "cover" })
      .png()
      .toBuffer(),
  )
    .blur(110)
    .modulate({ saturation: 1.25, brightness: 0.82 })
    .toBuffer();
  return jpeg(
    sharp(wash).composite([
      { input: svg(blur(34) + shadow(left, top, size, 0.45)) },
      { input: await rounded(logo, size, size * 0.225), left, top },
    ]),
  );
}

/** Head and shoulders in grey, contrast evened out so the face reads. */
const headshot = async (photo: Uint8Array, cells: number) => {
  const { width = 1, height = 1 } = await sharp(Buffer.from(photo)).metadata();
  const side = Math.round(Math.min(width, height) * 0.72);
  return sharp(Buffer.from(photo))
    .extract({
      left: Math.round((width - side) / 2),
      top: Math.round(height * 0.05),
      width: side,
      height: side,
    })
    .resize(cells, cells)
    .greyscale()
    .normalise()
    .linear(1.12, 4)
    .raw()
    .toBuffer();
};

/** A portrait as white halftone dots on black. */
export async function portraitArt(photo: Uint8Array) {
  const step = 7.5;
  const columns = W / step;
  const rows = H / step;
  const data = await headshot(photo, rows);
  const offset = Math.round((columns - rows) / 2);
  let dots = "";
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < columns; x++) {
      const px = Math.min(rows - 1, Math.max(0, x - offset));
      const light = data[y * rows + px] / 255;
      // fades into the dark on either side of the portrait
      const outside = Math.max(0, offset - x, x - offset - rows + 1);
      const r =
        step * 0.62 * Math.pow(light, 0.9) * Math.exp(-((outside / 26) ** 2));
      if (r > 0.5)
        dots += `<circle cx="${x * step + step / 2}" cy="${y * step + step / 2}" r="${r.toFixed(1)}"/>`;
    }
  return jpeg(
    canvas(INK).composite([{ input: svg(`<g fill="#fff">${dots}</g>`) }]),
  );
}
