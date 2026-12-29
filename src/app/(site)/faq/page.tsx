import type { Metadata } from "next";
import FaqView from "@/components/pages/FaqPage/FaqView";
import JsonLd from "@/components/seo/JsonLd";
import { faqGraph } from "@/lib/seo";
import { getFaqPage, getSeo } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  return (await getSeo()).page("faq");
}

export default async function Page() {
  const content = await getFaqPage();
  return (
    <>
      <JsonLd data={faqGraph(content.questions)} />
      <FaqView content={content} />
    </>
  );
}
