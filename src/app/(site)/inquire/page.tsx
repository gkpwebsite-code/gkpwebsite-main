import type { Metadata } from "next";
import InquireView from "@/components/pages/InquirePage/InquireView";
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
  return <InquireView faq={faq} content={content} />;
}
