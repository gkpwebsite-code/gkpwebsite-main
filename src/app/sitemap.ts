import type { MetadataRoute } from "next";
import { ROUTES, galleryHref } from "@/lib/constants";
import { getGalleries } from "@/lib/galleries";
import { absoluteUrl, hasDraftTestimonials } from "@/lib/seo";
import { getTestimonials } from "@/lib/site-content";

/** Picks up new couples within the hour, even if a publish signal is missed. */
export const revalidate = 3600;

/** Photographs listed per wedding, so they can be found in image search. */
const IMAGES_PER_GALLERY = 30;

/** Without its query string: a bare "&" would break the XML. */
const imageUrl = (src: string) => absoluteUrl(src.split("?")[0]);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [galleries, testimonials] = await Promise.all([
    getGalleries(),
    getTestimonials(),
  ]);
  // Left out: /portfolio (the same page as home), and pages whose real words aren't in yet.
  const paths = [
    ROUTES.HOME,
    ROUTES.ABOUT,
    ROUTES.CONTACT,
    ROUTES.FAQ,
    ...(hasDraftTestimonials(testimonials) ? [] : [ROUTES.TESTIMONIALS]),
    ROUTES.PRIVACY,
  ];

  return [
    ...paths.map((path) => ({ url: absoluteUrl(path) })),
    ...galleries.map((gallery) => ({
      url: absoluteUrl(galleryHref(gallery.slug)),
      images: [
        ...new Set(
          [gallery.cover, ...gallery.images.map(({ src }) => src)].map(
            imageUrl,
          ),
        ),
      ].slice(0, IMAGES_PER_GALLERY),
    })),
  ];
}
