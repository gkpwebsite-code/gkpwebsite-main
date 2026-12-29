import { defineQuery } from "next-sanity";

/** Every published couple, light fields for the portfolio grid and index. */
export const COUPLES_QUERY = defineQuery(`
  *[_type == "couple" && defined(slug.current)] | order(order asc, title asc) {
    _id,
    title,
    "slug": slug.current,
    subtitle,
    venue,
    city,
    galleryColor,
    order,
    categories,
    cover,
    covers,
    clips[]{ asset->{ url, originalFilename, mimeType, size } },
    song{ title, artist, "url": file.asset->url },
    images
  }
`);

/** One couple by slug, including the full gallery for the story page. */
export const COUPLE_BY_SLUG_QUERY = defineQuery(`
  *[_type == "couple" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    subtitle,
    venue,
    city,
    galleryColor,
    order,
    categories,
    cover,
    covers,
    clips[]{ asset->{ url, originalFilename, mimeType, size } },
    song{ title, artist, "url": file.asset->url },
    images
  }
`);

/** The About page's chosen photos, with sizes so the page can tell portrait from landscape. */
export const ABOUT_PAGE_QUERY = defineQuery(`
  *[_id == "aboutPage"][0] {
    "heroImages": heroImages[]{ asset, crop, hotspot, "dimensions": asset->metadata.dimensions{ width, height } },
    "reelImages": reelImages[]{ asset, crop, hotspot, "dimensions": asset->metadata.dimensions{ width, height } }
  }
`);

/** Contact details and social links (footer, menu, inquiry page). */
export const SITE_SETTINGS_QUERY = defineQuery(`
  *[_id == "siteSettings"][0] { email, phone, basedIn, availability, bookingLine, socialLinks[]{ name, url }, press[]{ name, logo, href }, footerHeading }
`);

/** Testimonials page, with each couple's name, slug and main photo. */
export const TESTIMONIALS_PAGE_QUERY = defineQuery(`
  *[_id == "testimonialsPage"][0] {
    headingLines,
    closingLines,
    featuredQuote,
    testimonials[]{ quote, body, photo, "couple": couple->{ title, "slug": slug.current, cover } }
  }
`);

/** FAQ questions in their set order. */
export const FAQ_PAGE_QUERY = defineQuery(`
  *[_id == "faqPage"][0] { eyebrow, heading, intro, questions[]{ question, answer } }
`);

export const COUPLE_SLUGS_QUERY = defineQuery(`
  *[_type == "couple" && defined(slug.current)].slug.current
`);

/** About page words and the two philosophy photos (its other photos come from ABOUT_PAGE_QUERY). */
export const ABOUT_TEXT_QUERY = defineQuery(`
  *[_id == "aboutPage"][0] {
    introStatement, philosophyHeading, philosophy, philosophyPhotos,
    approachStatement, closingLines,
    awards[]{ title, from, badge, href }
  }
`);

/** Inquiry page words, form choices and its optional photos. */
export const INQUIRE_PAGE_QUERY = defineQuery(`
  *[_id == "inquirePage"][0] {
    headingLines, intro, replyNote,
    roleOptions, eventTypeOptions, heardFromOptions,
    photos[]{ asset, crop, hotspot }
  }
`);

/** The privacy policy, by document id. */
export const LEGAL_PAGE_QUERY = defineQuery(`
  *[_id == $id][0] { intro, lastUpdated, sections[]{ title, body } }
`);

/** Text of the "page not found" page. */
export const NOT_FOUND_QUERY = defineQuery(`
  *[_id == "notFoundPage"][0] { heading, message, buttonLabel }
`);

/** Titles, descriptions and the share image for Google and link previews. */
export const SEO_QUERY = defineQuery(`
  *[_id == "seoSettings"][0] { homeTitle, siteDescription, shareImage, about, testimonials, faq, inquire, privacy }
`);
