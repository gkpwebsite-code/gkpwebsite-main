import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

/**
 * Open to every search engine and AI assistant. The Studio marks itself "noindex", so it stays
 * crawlable here for that to be seen.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: new URL("/sitemap.xml", SITE_URL).toString(),
  };
}
