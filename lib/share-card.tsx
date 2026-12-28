import { ImageResponse } from "next/og";
import sharp from "sharp";

const INK = "#0b0b0c";

// the renderer can't read webp, so pictures are handed over as png
const png = async (image: Uint8Array, size: number) =>
  sharp(Buffer.from(image)).resize(size, size).flatten({ background: "#fff" });

/**
 * A logo ready to be cut into a circle. One drawn on a plain colour is given
 * more of that colour around it, so the circle doesn't clip the drawing.
 */
const bubble = async (logo: Uint8Array) => {
  const size = 240;
  const image = await (await png(logo, size)).png().toBuffer();
  const { data, info } = await sharp(image)
    .resize(24, 24)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const at = (x: number, y: number) =>
    [0, 1, 2].map((c) => data[(y * info.width + x) * info.channels + c]);
  const corner = at(1, 1);
  const plain = [at(22, 1), at(1, 22), at(22, 22), at(12, 1), at(12, 22)].every(
    (pixel) => pixel.every((value, c) => Math.abs(value - corner[c]) < 10),
  );
  if (!plain) return image;
  const [r, g, b] = corner;
  const pad = 34;
  return sharp(image)
    .extend({
      top: pad,
      bottom: pad,
      left: pad,
      right: pad,
      background: { r, g, b },
    })
    .png()
    .toBuffer();
};

// the bubbles around the face: radius, and direction in degrees, worked out
// so that neighbours sit the same distance apart
const ORBIT = [
  { radius: 78, angle: -58 },
  { radius: 74, angle: 146 },
  { radius: 64, angle: -5 },
  { radius: 66, angle: -161 },
  { radius: 62, angle: 46 },
  { radius: 60, angle: -110 },
  { radius: 58, angle: 95 },
];
const CENTRE = { x: 886, y: 315 };
const GAP = 16;

/**
 * A share picture that says one thing: a line set large, and a face. Any
 * apps float around the face as bubbles.
 */
export async function shareCard(
  lines: string[],
  photo: Uint8Array | undefined,
  logos: Uint8Array[] = [],
) {
  const faceRadius = logos.length ? 112 : 190;
  const circles = [
    ...(photo
      ? [
          {
            ...CENTRE,
            radius: faceRadius,
            image: await (await png(photo, 480)).png().toBuffer(),
          },
        ]
      : []),
    ...(await Promise.all(
      logos.slice(0, ORBIT.length).map(async (logo, i) => {
        const { radius, angle } = ORBIT[i];
        const distance = faceRadius + GAP + radius;
        const turn = (angle * Math.PI) / 180;
        return {
          x: CENTRE.x + Math.cos(turn) * distance,
          y: CENTRE.y + Math.sin(turn) * distance,
          radius,
          image: await bubble(logo),
        };
      }),
    )),
  ];
  const card = new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        paddingLeft: 76,
        background: INK,
        color: "#fff",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 132,
          letterSpacing: "-0.05em",
          lineHeight: 1.04,
        }}
      >
        {lines.map((line, i) => (
          <div key={line} style={{ color: i ? "#fff" : "#8e8e93" }}>
            {line}
          </div>
        ))}
      </div>
      {circles.map(({ x, y, radius, image }, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={i}
          src={`data:image/png;base64,${image.toString("base64")}`}
          alt=""
          width={radius * 2}
          height={radius * 2}
          style={{
            position: "absolute",
            left: x - radius,
            top: y - radius,
            borderRadius: radius,
            // keeps a black logo from melting into the background
            boxShadow: "0 0 0 2px #333336",
          }}
        />
      ))}
    </div>,
    { width: 1200, height: 630 },
  );
  return sharp(Buffer.from(await card.arrayBuffer()))
    .jpeg({ quality: 90, chromaSubsampling: "4:4:4" })
    .toBuffer();
}
