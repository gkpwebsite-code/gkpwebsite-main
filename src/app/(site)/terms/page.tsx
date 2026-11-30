import type { Metadata } from "next";
import LegalView from "@/components/pages/LegalPage/LegalView";
import PlaceholderView from "@/components/pages/PlaceholderPage/PlaceholderView";
import { getLegalPage, getSeo } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  return (await getSeo()).page("terms");
}

/** Written in Sanity once it has sections; until then a placeholder. */
export default async function Page() {
  const content = await getLegalPage("termsPage");
  return content ? (
    <LegalView title="Terms & conditions" content={content} />
  ) : (
    <PlaceholderView title="Terms & Conditions" />
  );
}
