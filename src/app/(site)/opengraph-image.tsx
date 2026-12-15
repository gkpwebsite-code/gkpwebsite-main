import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { SITE_NAME, type Gallery } from "@/lib/constants";
import { getGalleries } from "@/lib/galleries";
import { getSeo } from "@/lib/site-content";

/** The picture shown when the site is shared (WhatsApp, Instagram, Facebook, iMessage…). */
export const alt = `${SITE_NAME} — wedding photography`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

/**
 * Built fresh on every request, so each new share can show a different pair of couples.
 * (Chat apps keep a preview for a while once a link has been shared, so a pair changes over
 * time rather than on every message.)
 */
export const dynamic = "force-dynamic";

/** Width of each photo panel; the white centre panel takes the rest. */
const SIDE = 360;
const INK = "#0A0A0A";

/** Two different couples at random. */
function pickTwo(galleries: readonly Gallery[]) {
  const pool = galleries.filter((gallery) => gallery.cover);
  const first = Math.floor(Math.random() * pool.length);
  let second = Math.floor(Math.random() * Math.max(pool.length - 1, 1));
  if (second >= first) second += 1;
  return [pool[first], pool[second % pool.length]].filter(Boolean);
}

/** A cover small enough to render fast: Sanity covers are resized on its CDN, local ones read from disk. */
async function coverSource(src: string) {
  if (src.startsWith("https://cdn.sanity.io/")) {
    const url = new URL(src);
    url.searchParams.set("w", "720");
    url.searchParams.set("fm", "jpg");
    url.searchParams.delete("auto");
    return url.toString();
  }
  const file = await readFile(join(process.cwd(), "public", src), "base64");
  return `data:image/jpeg;base64,${file}`;
}

/**
 * WhatsApp skips preview images much over ~300 KB, so the card is sent as a light JPEG rather
 * than the PNG ImageResponse makes (about 1 MB).
 */
async function asJpeg(image: ImageResponse) {
  const png = Buffer.from(await image.arrayBuffer());
  const jpeg = await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control":
        "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

export default async function Image() {
  // A share image chosen in Sanity (“Google & sharing”) replaces the generated one.
  const { shareImage } = await getSeo();
  if (shareImage) {
    return asJpeg(
      new ImageResponse(
        <img
          src={shareImage}
          alt=""
          width={size.width}
          height={size.height}
          style={{ objectFit: "cover" }}
        />,
        size,
      ),
    );
  }

  /*
   * White card: a couple on each side, and in the white panel between them the GK monogram
   * above GAUTAM KHULLAR / PHOTOGRAPHY.
   */
  const root = process.cwd();
  const [logoFont, subFont, monogram, couples] = await Promise.all([
    readFile(
      join(root, "public/fonts/forma-djr-micro/forma-djr-micro-bold.otf"),
    ),
    readFile(
      join(root, "public/fonts/forma-djr-banner/forma-djr-banner-regular.otf"),
    ),
    readFile(join(root, "src/assets/og/gk-monogram-ink.png"), "base64"),
    getGalleries().then(pickTwo),
  ]);
  const photos = await Promise.all(
    couples.map((couple) => coverSource(couple.cover)),
  );

  const photo = (src: string | undefined) =>
    src ? (
      <img
        src={src}
        alt=""
        width={SIDE}
        height={size.height}
        style={{ objectFit: "cover" }}
      />
    ) : (
      <div style={{ width: SIDE, height: size.height, display: "flex" }} />
    );

  return asJpeg(
    new ImageResponse(
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#FFFFFF",
        }}
      >
        {photo(photos[0])}
        <div
          style={{
            display: "flex",
            flex: 1,
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: INK,
          }}
        >
          <img
            src={`data:image/png;base64,${monogram}`}
            alt=""
            width={114}
            height={120}
          />
          <div
            style={{
              marginTop: 38,
              fontFamily: "Logo",
              fontSize: 42,
              lineHeight: 1,
              letterSpacing: "-0.01em",
            }}
          >
            GAUTAM KHULLAR
          </div>
          <div
            style={{
              marginTop: 12,
              fontFamily: "LogoSub",
              fontSize: 13,
              letterSpacing: "0.48em",
              paddingLeft: "0.48em",
            }}
          >
            PHOTOGRAPHY
          </div>
        </div>
        {photo(photos[1])}
      </div>,
      {
        ...size,
        fonts: [
          { name: "Logo", data: logoFont, weight: 700, style: "normal" },
          { name: "LogoSub", data: subFont, weight: 400, style: "normal" },
        ],
      },
    ),
  );
}
