import type { Metadata } from "next";
import LegalView from "@/components/pages/LegalPage/LegalView";
import PrivacyView from "@/components/pages/LegalPage/PrivacyView";
import { getLegalPage, getSeo } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  return (await getSeo()).page("privacy");
}

/** Written in Sanity once it has sections; until then the built-in policy. */
export default async function Page() {
  const content = await getLegalPage("privacyPage");
  return content ? (
    <LegalView title="Privacy policy" content={content} />
  ) : (
    <PrivacyView />
  );
}
