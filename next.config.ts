import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets phones on the same Wi-Fi open the dev server via the laptop's network address.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "*.local"],
  images: {
    // Sanity resizes its own photos (see src/lib/image-loader.ts), so Vercel's optimiser and its
    // monthly allowance aren't used.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    // WebP only: AVIF smooths fine texture (skin, fabric, foliage), which reads as blur in
    // photographs.
    formats: ["image/webp"],
    qualities: [90],
    // Finer steps than the default, so each photo is fetched at the size the screen needs rather
    // than the next big one up: same sharpness, fewer bytes.
    deviceSizes: [
      640, 750, 828, 1080, 1200, 1440, 1680, 1920, 2048, 2560, 3840,
    ],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
};

export default nextConfig;
