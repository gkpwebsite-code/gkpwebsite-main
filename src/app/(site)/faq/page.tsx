import type { Metadata } from "next";
import FaqView from "@/components/pages/FaqPage/FaqView";
import { getFaqPage, getSeo } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  return (await getSeo()).page("faq");
}

export default async function Page() {
  return <FaqView content={await getFaqPage()} />;
}
