import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/constants";
import { getSeo } from "@/lib/site-content";

/** The picture shown when the site is shared (WhatsApp, Instagram, Facebook, iMessage…). */
export const alt = `${SITE_NAME} — wedding photography`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Pre-shrunk copies kept beside the source so the image builds fast. */
const PHOTOS = ["nabeihazuberwedding", "sharanyavinay", "annushka-karan"];
const MONOGRAM = "gk-monogram-white";

/** Side labels, set like MENU and CONTACT on the site's right edge. */
const sideLabel = {
  position: "absolute",
  right: 0,
  fontFamily: "Logo",
  fontSize: 22,
  letterSpacing: "0.02em",
  transform: "rotate(90deg)",
} as const;

export default async function Image() {
  // A share image chosen in Sanity (“Google & sharing”) replaces the generated one.
  const { shareImage } = await getSeo();
  if (shareImage) {
    return new ImageResponse(
      <img
        src={shareImage}
        alt=""
        width={size.width}
        height={size.height}
        style={{ objectFit: "cover" }}
      />,
      size,
    );
  }

  /*
   * The generated card looks like the home page: couples' covers edge to edge, the wordmark
   * top left, MENU and CONTACT down the right edge, and the GK monogram bottom left.
   */
  const root = process.cwd();
  const [logoFont, subFont, monogram, ...photos] = await Promise.all([
    readFile(
      join(root, "public/fonts/forma-djr-micro/forma-djr-micro-bold.otf"),
    ),
    readFile(
      join(root, "public/fonts/forma-djr-banner/forma-djr-banner-regular.otf"),
    ),
    readFile(join(root, `src/assets/og/${MONOGRAM}.png`), "base64"),
    ...PHOTOS.map((name) =>
      readFile(join(root, `src/assets/og/${name}.jpg`), "base64"),
    ),
  ]);
  const tileWidth = size.width / PHOTOS.length;

  return new ImageResponse(
    <div
      style={{
        position: "relative",
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#0A0A0A",
        color: "#FFFFFF",
      }}
    >
      {photos.map((photo, i) => (
        <img
          key={i}
          src={`data:image/jpeg;base64,${photo}`}
          alt=""
          width={tileWidth}
          height={size.height}
          style={{ objectFit: "cover" }}
        />
      ))}

      {/* Soft shade at top and bottom so the white marks read on any photo. */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: size.width,
          height: size.height,
          display: "flex",
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.42) 100%)",
        }}
      />

      {/* The wordmark, top left, as the site's logo sits. */}
      <div
        style={{
          position: "absolute",
          top: 36,
          left: 40,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            fontFamily: "Logo",
            fontSize: 46,
            lineHeight: 1,
            letterSpacing: "-0.01em",
          }}
        >
          GAUTAM KHULLAR
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: "LogoSub",
            fontSize: 13,
            letterSpacing: "0.42em",
            paddingLeft: "0.42em",
          }}
        >
          PHOTOGRAPHY
        </div>
      </div>

      <div style={{ ...sideLabel, top: 70 }}>MENU</div>
      <div style={{ ...sideLabel, bottom: 90 }}>CONTACT</div>

      {/* The GK monogram, bottom left, as on the home page. */}
      <img
        src={`data:image/png;base64,${monogram}`}
        alt=""
        width={85}
        height={90}
        style={{ position: "absolute", left: 40, bottom: 36 }}
      />
    </div>,
    {
      ...size,
      fonts: [
        { name: "Logo", data: logoFont, weight: 700, style: "normal" },
        { name: "LogoSub", data: subFont, weight: 400, style: "normal" },
      ],
    },
  );
}
