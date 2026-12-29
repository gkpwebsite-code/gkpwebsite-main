import { galleryHref, ROUTES, SITE_NAME } from "@/lib/constants";
import { getGalleries } from "@/lib/galleries";
import { absoluteUrl, confirmedPlace, STUDIO } from "@/lib/seo";
import {
  getAboutText,
  getFaq,
  getSeo,
  getSiteSettings,
} from "@/lib/site-content";

export const revalidate = 3600;

/** A plain-text summary of the studio for AI assistants (llmstxt.org), built from Sanity. */
export async function GET() {
  const [galleries, about, faq, settings, seo] = await Promise.all([
    getGalleries(),
    getAboutText(),
    getFaq(),
    getSiteSettings(),
    getSeo(),
  ]);
  const plain = (text: string) => text.replaceAll("*", "");
  const text = `# ${SITE_NAME}

> ${seo.siteDescription}

## At a glance
- Studio: ${SITE_NAME}, led by ${STUDIO.founder}
- Works: across India and internationally, at destination weddings worldwide (studio base: ${STUDIO.city}, ${STUDIO.country})
- Services: ${STUDIO.services.join(", ")}
- Style: ${STUDIO.style}
- Contact: ${settings.email} · ${settings.phone} · ${absoluteUrl(ROUTES.CONTACT)}

## How the studio works
${[about.introStatement, ...about.philosophy, about.approachStatement].map(plain).join("\n\n")}

## Awards
${about.awards.map(({ title, from }) => `- ${title}${from ? ` (${from})` : ""}`).join("\n")}

## Pages
- [Portfolio](${absoluteUrl("/")}): every wedding, by couple
- [About](${absoluteUrl(ROUTES.ABOUT)}): the studio's philosophy and awards
- [FAQ](${absoluteUrl(ROUTES.FAQ)}): booking, travel, delivery, films and albums
- [Inquire](${absoluteUrl(ROUTES.CONTACT)}): check a date and ask for a proposal

## Weddings
${galleries
  .map((gallery) => {
    const { venue, city } = confirmedPlace(gallery);
    const place = [venue, city].filter(Boolean).join(", ");
    return `- [${gallery.title}](${absoluteUrl(galleryHref(gallery.slug))})${place ? `: ${place}` : ""}`;
  })
  .join("\n")}

## Questions couples ask
${faq.map(({ question, answer }) => `### ${question}\n${answer}`).join("\n\n")}

## Elsewhere
${STUDIO.profiles.map((url) => `- ${url}`).join("\n")}
`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
