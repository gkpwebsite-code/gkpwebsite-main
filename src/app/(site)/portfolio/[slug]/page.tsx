import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GalleryView from "@/components/pages/GalleryPage/GalleryView";
import JsonLd from "@/components/seo/JsonLd";
import { galleryHref, SITE_NAME } from "@/lib/constants";
import {
  getGalleries,
  getGalleryBySlug,
  getGallerySlugs,
} from "@/lib/galleries";
import { galleryDescription, galleryGraph, galleryTitle } from "@/lib/seo";

export async function generateStaticParams() {
  const slugs = await getGallerySlugs();
  return slugs.map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const gallery = await getGalleryBySlug(slug);
  if (!gallery) return {};

  return {
    title: galleryTitle(gallery),
    description: galleryDescription(gallery),
    alternates: { canonical: galleryHref(gallery.slug) },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: galleryHref(gallery.slug),
      images: [
        { url: gallery.cover, alt: `${gallery.title} on their wedding day` },
      ],
    },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const [gallery, galleries] = await Promise.all([
    getGalleryBySlug(slug),
    getGalleries(),
  ]);
  if (!gallery) notFound();

  return (
    <>
      <JsonLd data={galleryGraph(gallery)} />
      <GalleryView gallery={gallery} galleries={galleries} />
    </>
  );
}
