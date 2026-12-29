import type { Metadata } from "next";
import AboutView from "@/components/pages/AboutPage/AboutView";
import JsonLd from "@/components/seo/JsonLd";
import { ROUTES } from "@/lib/constants";
import { simplePageGraph } from "@/lib/seo";
import { getAboutPhotos } from "@/lib/about";
import { getGalleries } from "@/lib/galleries";
import { getAboutText, getSeo } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  return (await getSeo()).page("about");
}

export default async function Page() {
  const [photos, text] = await Promise.all([
    getGalleries().then(getAboutPhotos),
    getAboutText(),
  ]);
  return (
    <>
      <JsonLd data={simplePageGraph("AboutPage", ROUTES.ABOUT)} />
      <AboutView photos={photos} text={text} />
    </>
  );
}
