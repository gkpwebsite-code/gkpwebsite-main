import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { getSeo, getSiteSettings } from "@/lib/site-content";

/** Tells search engines who the studio is, including its social profiles from Sanity. */
export default async function StructuredData() {
  const [{ socialLinks }, { siteDescription }] = await Promise.all([
    getSiteSettings(),
    getSeo(),
  ]);
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: SITE_NAME,
    description: siteDescription,
    url: SITE_URL,
    sameAs: socialLinks.map((link) => link.href),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
