import JsonLd from "@/components/seo/JsonLd";
import { getGalleries } from "@/lib/galleries";
import { studioGraph } from "@/lib/seo";
import { getAboutText, getSeo, getSiteSettings } from "@/lib/site-content";

/** Tells search engines and AI assistants who the studio is, from what Sanity holds. */
export default async function StructuredData() {
  const [settings, seo, { awards }, galleries] = await Promise.all([
    getSiteSettings(),
    getSeo(),
    getAboutText(),
    getGalleries(),
  ]);
  const image = seo.shareImage ?? galleries[0].cover;
  return (
    <JsonLd data={studioGraph(settings, seo.siteDescription, awards, image)} />
  );
}
