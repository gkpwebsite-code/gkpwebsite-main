import type { Metadata } from "next";
import TestimonialsView from "@/components/pages/TestimonialsPage/TestimonialsView";
import { getSeo, getTestimonials } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  return (await getSeo()).page("testimonials");
}

export default async function Page() {
  return <TestimonialsView content={await getTestimonials()} />;
}
