import type { Metadata } from "next";
import TestimonialsView from "@/components/pages/TestimonialsPage/TestimonialsView";
import { hasDraftTestimonials } from "@/lib/seo";
import { getSeo, getTestimonials } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  const [seo, content] = await Promise.all([getSeo(), getTestimonials()]);
  return {
    ...seo.page("testimonials"),
    // Kept out of search until the draft words are replaced by the couples' own.
    ...(hasDraftTestimonials(content)
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}

export default async function Page() {
  return <TestimonialsView content={await getTestimonials()} />;
}
