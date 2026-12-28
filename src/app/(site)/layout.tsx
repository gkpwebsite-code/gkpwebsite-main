import { preconnect } from "react-dom";
import CookieConsent from "@/components/layout/CookieConsent";
import Intro from "@/components/layout/Intro";
import Navbar from "@/components/layout/Navbar";
import PageTransition from "@/components/layout/PageTransition";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteSettingsProvider from "@/components/layout/SiteSettingsProvider";
import SmoothScroll from "@/components/layout/SmoothScroll";
import { getGalleries } from "@/lib/galleries";
import { getSiteSettings } from "@/lib/site-content";

/** Public site chrome — not applied to `/studio`. */
export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Photos come straight from Sanity; opening that connection early gets the first ones in sooner.
  preconnect("https://cdn.sanity.io");

  // Contact details and social links from Sanity, shared with the menu, footer and pages.
  // Couples' covers (from Sanity) show through the footer's GAUTAM KHULLAR.
  const [settings, galleries] = await Promise.all([
    getSiteSettings(),
    getGalleries(),
  ]);
  const covers = galleries.map((gallery) => gallery.cover).filter(Boolean);

  return (
    <SiteSettingsProvider settings={settings}>
      <SmoothScroll />
      <Intro />
      <Navbar />
      <main className="flex-1">
        <PageTransition>{children}</PageTransition>
      </main>
      <SiteFooter wordmarkCovers={covers} />
      <CookieConsent />
    </SiteSettingsProvider>
  );
}
