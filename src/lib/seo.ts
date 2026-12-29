import {
  galleryHref,
  ROUTES,
  SITE_NAME,
  SITE_URL,
  type Gallery,
} from "@/lib/constants";
import type {
  AboutAward,
  FaqEntry,
  TestimonialsContent,
} from "@/lib/site-content";
import { phoneNumbers, type SiteSettings } from "@/lib/site-settings";
import { FEATURED_QUOTE, TESTIMONIALS } from "@/lib/testimonials";
import { realPlace } from "@/lib/utils";

/** What search engines and AI assistants are told about the studio, beyond what Sanity holds. */
export const STUDIO = {
  city: "Delhi",
  country: "India",
  founder: "Gautam Khullar",
  services: [
    "Luxury wedding photography",
    "Destination wedding photography in India and worldwide",
    "Wedding films",
    "Pre-wedding shoots",
    "Wedding albums",
  ],
  style: "candid and editorial",
  /**
   * The studio's own profiles elsewhere, which confirm to search engines that they are one
   * business. WeddingWire and MyWed are left out: they still show old, much lower prices.
   */
  profiles: [
    "https://www.instagram.com/gautamkhullarphotography/",
    "https://www.wedmegood.com/profile/Gautam-Khullar-Photography-42051",
    "https://wezoree.com/vendors/profile/12360-gautam-khullar/",
  ],
} as const;

export const absoluteUrl = (path: string) => new URL(path, SITE_URL).toString();
const BUSINESS_ID = absoluteUrl("/#business");
const WEBSITE_ID = absoluteUrl("/#website");

/**
 * Stand-in cities entered while the site was being built. Until one is changed (or a real venue
 * is added) it is kept out of titles, structured data and llms.txt, so nothing untrue is
 * told to Google. Correcting the couple in Sanity is all it takes to switch it on.
 */
const STAND_IN_CITIES: Record<string, string> = {
  "annushka-karan": "Bali",
  "hunar-noor": "Jaipur",
  "inayat-jasdeep": "New Delhi",
  "nabeiha-zuber": "Jodhpur",
  "saachi-jay": "London",
  "sanjana-shrey": "Mussoorie",
  "sarika-zach": "Tuscany",
  "sharanya-vinay": "Udaipur",
  "sharon-ishan": "Jaipur",
  "shivanee-rajat": "Goa",
  "sofia-harshil": "Lake Como",
};

/** A couple's venue and city, only when they are known to be real. */
export function confirmedPlace(gallery: Gallery) {
  const venue = realPlace(gallery.venue);
  const city = realPlace(gallery.city);
  const standIn = !venue && city === STAND_IN_CITIES[gallery.slug];
  return { venue, city: standIn ? undefined : city };
}

const placeText = (gallery: Gallery) => {
  const { venue, city } = confirmedPlace(gallery);
  return [venue, city].filter(Boolean).join(", ");
};

export function galleryTitle(gallery: Gallery) {
  const { venue, city } = confirmedPlace(gallery);
  const place = city ?? venue;
  return place
    ? `${gallery.title}, ${place} Wedding`
    : `${gallery.title} Wedding${gallery.images.length > 0 ? " Photographs" : ""}`;
}

export function galleryDescription(gallery: Gallery) {
  const place = placeText(gallery);
  const media =
    gallery.images.length === 0
      ? "Film clips"
      : gallery.clips?.length
        ? "Photographs and film clips"
        : "Photographs";
  return `${media} from the wedding of ${gallery.title}${place ? ` at ${place}` : ""}: a candid, editorial story by ${SITE_NAME}, destination wedding photographer.`;
}

/** The words still in place are the drafts written while the site was being built. */
export function hasDraftTestimonials(content: TestimonialsContent) {
  const drafts = new Set(TESTIMONIALS.map(({ body }) => body));
  return (
    content.featuredQuote === FEATURED_QUOTE ||
    content.testimonials.some(({ body }) => drafts.has(body))
  );
}

/** Profile links only: a bare "instagram.com" stand-in identifies nobody. */
function profileLinks(settings: SiteSettings) {
  const links = settings.socialLinks
    .map(({ href }) => href)
    .filter((href) => URL.canParse(href) && new URL(href).pathname.length > 1);
  const plain = (href: string) =>
    href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const seen = new Set<string>();
  return [...links, ...STUDIO.profiles].filter((href) => {
    if (seen.has(plain(href))) return false;
    seen.add(plain(href));
    return true;
  });
}

/** Who the studio is, on every page. */
export function studioGraph(
  settings: SiteSettings,
  description: string,
  awards: readonly AboutAward[],
  image: string,
) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: absoluteUrl("/"),
        name: SITE_NAME,
        alternateName: "Gautam Khullar",
        inLanguage: "en",
        publisher: { "@id": BUSINESS_ID },
      },
      {
        "@type": "ProfessionalService",
        "@id": BUSINESS_ID,
        name: SITE_NAME,
        description,
        url: absoluteUrl("/"),
        logo: absoluteUrl("/images/gk-logo/favicon-studio.png"),
        image: absoluteUrl(image),
        email: settings.email,
        telephone: phoneNumbers(settings.phone),
        address: {
          "@type": "PostalAddress",
          addressLocality: STUDIO.city,
          addressCountry: "IN",
        },
        areaServed: [{ "@type": "Country", name: STUDIO.country }, "Worldwide"],
        founder: { "@type": "Person", name: STUDIO.founder },
        knowsAbout: [
          "Luxury wedding photography",
          "Candid wedding photography",
          "Editorial wedding photography",
          "Indian weddings",
          "International weddings",
          "Destination weddings",
        ],
        makesOffer: STUDIO.services.map((name) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name },
        })),
        award: awards.map(({ title, from }) =>
          from ? `${title}, ${from}` : title,
        ),
        sameAs: profileLinks(settings),
      },
    ],
  };
}

export function faqGraph(questions: readonly FaqEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: absoluteUrl(ROUTES.FAQ),
    about: { "@id": BUSINESS_ID },
    mainEntity: questions.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

export function simplePageGraph(
  type: "AboutPage" | "ContactPage",
  path: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": type,
    url: absoluteUrl(path),
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": BUSINESS_ID },
  };
}

/** One wedding: its photographs, where it happened (once confirmed) and its place in the site. */
export function galleryGraph(gallery: Gallery) {
  const url = absoluteUrl(galleryHref(gallery.slug));
  const { venue, city } = confirmedPlace(gallery);
  const photos = [gallery.cover, ...gallery.images.map(({ src }) => src)];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ImageGallery",
        name: galleryTitle(gallery),
        description: galleryDescription(gallery),
        url,
        isPartOf: { "@id": WEBSITE_ID },
        creator: { "@id": BUSINESS_ID },
        image: photos.slice(0, 20).map((contentUrl) => ({
          "@type": "ImageObject",
          contentUrl: absoluteUrl(contentUrl),
          creditText: SITE_NAME,
          creator: { "@id": BUSINESS_ID },
        })),
        ...(venue || city
          ? {
              contentLocation: {
                "@type": "Place",
                name: venue ?? city,
                ...(city
                  ? {
                      address: {
                        "@type": "PostalAddress",
                        addressLocality: city,
                      },
                    }
                  : {}),
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Portfolio",
            item: absoluteUrl("/"),
          },
          { "@type": "ListItem", position: 2, name: gallery.title, item: url },
        ],
      },
    ],
  };
}
