import type { Metadata } from "next";
import AboutView from "@/components/pages/AboutPage/AboutView";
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
  return <AboutView photos={photos} text={text} />;
}
