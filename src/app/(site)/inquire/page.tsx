import type { Metadata } from "next";
import InquireView from "@/components/pages/InquirePage/InquireView";
import JsonLd from "@/components/seo/JsonLd";
import { ROUTES } from "@/lib/constants";
import { simplePageGraph } from "@/lib/seo";
import { getGalleries } from "@/lib/galleries";
import { getFaq, getInquirePage, getSeo } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  return (await getSeo()).page("inquire");
}

export default async function Page() {
  const [faq, content] = await Promise.all([
    getFaq(),
    getGalleries().then(getInquirePage),
  ]);
  return (
    <>
      <JsonLd data={simplePageGraph("ContactPage", ROUTES.CONTACT)} />
      <InquireView faq={faq} content={content} />
    </>
  );
}
