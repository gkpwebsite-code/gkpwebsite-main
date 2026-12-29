import type { PortableTextBlock } from "next-sanity";
import { cache } from "react";
import { galleryHref, GALLERIES, ROUTES, type Gallery } from "@/lib/constants";
import { FAQ } from "@/lib/faq";
import { INQUIRY_OPTIONS } from "@/lib/inquiry";
import {
  ABOUT_AWARDS,
  ABOUT_TEXT,
  FAQ_TEXT,
  INQUIRE_TEXT,
  NOT_FOUND_TEXT,
  SEO_TEXT,
  TESTIMONIALS_TEXT,
  type SeoPage,
} from "@/lib/page-text";
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/lib/site-settings";
import { FEATURED_QUOTE, TESTIMONIALS } from "@/lib/testimonials";
import { isSanityConfigured } from "@/sanity/env";
import { client } from "@/sanity/lib/client";
import { urlForImage } from "@/sanity/lib/image";
import {
  ABOUT_TEXT_QUERY,
  FAQ_PAGE_QUERY,
  INQUIRE_PAGE_QUERY,
  LEGAL_PAGE_QUERY,
  NOT_FOUND_QUERY,
  SEO_QUERY,
  SITE_SETTINGS_QUERY,
  TESTIMONIALS_PAGE_QUERY,
} from "@/sanity/lib/queries";

/*
 * Content edited in Sanity, each with the site's built-in text as a fallback: until a field is
 * filled in (or if Sanity can't be reached) the page shows exactly what it showed before.
 */

async function fetchOrNull<T>(
  query: string,
  params: Record<string, string> = {},
): Promise<T | null> {
  if (!isSanityConfigured) return null;
  try {
    return await client.fetch<T>(query, params);
  } catch {
    return null;
  }
}

/** Keeps the fallback when Sanity's value is missing or blank. */
const pick = (value: string | null | undefined, fallback: string) =>
  value?.trim() ? value.trim() : fallback;

/** Keeps the fallback list unless Sanity has at least one non-blank entry. */
const pickList = (
  values: (string | null)[] | null | undefined,
  fallback: readonly string[],
): string[] => {
  const filled = (values ?? [])
    .map((value) => value?.trim() ?? "")
    .filter(Boolean);
  return filled.length > 0 ? filled : [...fallback];
};

type SanityImageRef = {
  asset?: { _ref?: string };
  hotspot?: { x?: number; y?: number };
} | null;

const imageUrl = (image: SanityImageRef, width = 2000) =>
  image?.asset?._ref
    ? urlForImage(image).width(width).quality(90).auto("format").url()
    : null;

/** CSS focal point from a Sanity hotspot, e.g. "50% 30%". */
const focusOf = (image: SanityImageRef) => {
  const { x, y } = image?.hotspot ?? {};
  return x !== undefined && y !== undefined
    ? `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%`
    : undefined;
};

/* ------------------------------ Contact & social ----------------------------- */

type SanitySiteSettings = {
  email?: string | null;
  phone?: string | null;
  basedIn?: string | null;
  availability?: string | null;
  bookingLine?: string | null;
  socialLinks?: { name?: string | null; url?: string | null }[] | null;
  press?:
    | { name?: string | null; logo?: SanityImageRef; href?: string | null }[]
    | null;
  footerHeading?: (string | null)[] | null;
};

/** Width over height, read from the size Sanity writes into an image's id ("…-300x120-png"). */
const ratioOf = (image: SanityImageRef) => {
  const [, width, height] =
    image?.asset?._ref?.match(/-(\d+)x(\d+)-/)?.map(Number) ?? [];
  return width && height ? width / height : 3;
};

/** Cached per request, so the layout, footer and pages share one fetch. */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const doc = await fetchOrNull<SanitySiteSettings>(SITE_SETTINGS_QUERY);
  if (!doc) return DEFAULT_SITE_SETTINGS;
  const socialLinks = (doc.socialLinks ?? [])
    .filter((link) => link.name?.trim() && link.url?.trim())
    .map((link) => ({ name: link.name!.trim(), href: link.url!.trim() }));
  const press = (doc.press ?? []).flatMap(({ name, logo, href }) => {
    const src = imageUrl(logo ?? null, 800);
    return name?.trim() && src
      ? [
          {
            name: name.trim(),
            logo: src,
            ratio: ratioOf(logo ?? null),
            href: href ?? undefined,
          },
        ]
      : [];
  });
  return {
    email: pick(doc.email, DEFAULT_SITE_SETTINGS.email),
    phone: pick(doc.phone, DEFAULT_SITE_SETTINGS.phone),
    basedIn: pick(doc.basedIn, DEFAULT_SITE_SETTINGS.basedIn),
    availability: pick(doc.availability, DEFAULT_SITE_SETTINGS.availability),
    bookingLine: pick(doc.bookingLine, DEFAULT_SITE_SETTINGS.bookingLine),
    socialLinks:
      socialLinks.length > 0 ? socialLinks : DEFAULT_SITE_SETTINGS.socialLinks,
    press: press.length > 0 ? press : DEFAULT_SITE_SETTINGS.press,
    footerHeading: pickList(
      doc.footerHeading,
      DEFAULT_SITE_SETTINGS.footerHeading,
    ),
  };
});

/* -------------------------------- About page -------------------------------- */

export type AboutAward = {
  title: string;
  from?: string;
  badge?: string;
  href?: string;
};

export type AboutText = {
  awards: AboutAward[];
  introStatement: string;
  philosophyHeading: string[];
  philosophy: string[];
  /** Two photographs: the upper right one, then the lower left one. */
  philosophyPhotos: string[];
  approachStatement: string;
  closingLines: string[];
};

type SanityAboutText = {
  introStatement?: string | null;
  philosophyHeading?: (string | null)[] | null;
  philosophy?: (string | null)[] | null;
  philosophyPhotos?: SanityImageRef[] | null;
  approachStatement?: string | null;
  closingLines?: (string | null)[] | null;
  awards?:
    | {
        title?: string | null;
        from?: string | null;
        badge?: SanityImageRef;
        href?: string | null;
      }[]
    | null;
};

export async function getAboutText(): Promise<AboutText> {
  const doc = await fetchOrNull<SanityAboutText>(ABOUT_TEXT_QUERY);
  const awards = (doc?.awards ?? []).flatMap((award) =>
    award.title
      ? [
          {
            title: award.title,
            from: award.from ?? undefined,
            badge: imageUrl(award.badge ?? null, 600) ?? undefined,
            href: award.href ?? undefined,
          },
        ]
      : [],
  );
  return {
    awards: awards.length > 0 ? awards : ABOUT_AWARDS,
    introStatement: pick(doc?.introStatement, ABOUT_TEXT.introStatement),
    philosophyHeading: pickList(
      doc?.philosophyHeading,
      ABOUT_TEXT.philosophyHeading,
    ),
    philosophy: pickList(doc?.philosophy, ABOUT_TEXT.philosophy),
    // Each place keeps its default photo until one is chosen for it.
    philosophyPhotos: ABOUT_TEXT.philosophyPhotos.map(
      (photo, index) =>
        imageUrl(doc?.philosophyPhotos?.[index] ?? null, 1600) ?? photo,
    ),
    approachStatement: pick(
      doc?.approachStatement,
      ABOUT_TEXT.approachStatement,
    ),
    closingLines: pickList(doc?.closingLines, ABOUT_TEXT.closingLines),
  };
}

/* ------------------------------- Inquiry page ------------------------------- */

/** One photograph beside the inquiry form; couple names show as captions when known. */
export type InquirePhoto = {
  key: string;
  src: string;
  caption?: string;
  position?: string;
};

export type InquireContent = {
  headingLines: string[];
  intro: string;
  replyNote: string;
  options: {
    role: string[];
    eventType: string[];
    heardFrom: string[];
  };
  photos: InquirePhoto[];
};

type SanityInquirePage = {
  headingLines?: (string | null)[] | null;
  intro?: string | null;
  replyNote?: string | null;
  roleOptions?: (string | null)[] | null;
  eventTypeOptions?: (string | null)[] | null;
  heardFromOptions?: (string | null)[] | null;
  photos?: SanityImageRef[] | null;
};

/** Where faces sit in the original couples' covers, so tall crops keep heads in frame. */
const COVER_FOCUS: Record<string, string> = {
  "sharon-ishan": "50% 45%",
  "sofia-harshil": "50% 20%",
  "sharanya-vinay": "50% 0%",
  "nabeiha-zuber": "50% 15%",
  "shivanee-rajat": "50% 55%",
  "inayat-jasdeep": "50% 25%",
};

/** The inquiry page always cycles through six photos; fewer chosen ones simply repeat. */
const INQUIRE_PHOTO_COUNT = 6;

export async function getInquirePage(
  galleries: readonly Gallery[],
): Promise<InquireContent> {
  const doc = await fetchOrNull<SanityInquirePage>(INQUIRE_PAGE_QUERY);

  const chosen: InquirePhoto[] = (doc?.photos ?? []).flatMap((image, index) => {
    const src = imageUrl(image, 2000);
    return src
      ? [{ key: `photo-${index}`, src, position: focusOf(image) }]
      : [];
  });
  const fromCouples: InquirePhoto[] = galleries.map((gallery) => ({
    key: gallery.slug,
    src: gallery.cover,
    caption: gallery.title,
    position: COVER_FOCUS[gallery.slug] ?? "50% 30%",
  }));
  const pool = chosen.length > 0 ? chosen : fromCouples;
  const photos = pool.length
    ? Array.from(
        { length: INQUIRE_PHOTO_COUNT },
        (_, index) => pool[index % pool.length],
      ).map((photo, index) => ({ ...photo, key: `${photo.key}-${index}` }))
    : [];

  return {
    headingLines: pickList(doc?.headingLines, INQUIRE_TEXT.headingLines),
    intro: pick(doc?.intro, INQUIRE_TEXT.intro),
    replyNote: pick(doc?.replyNote, INQUIRE_TEXT.replyNote),
    options: {
      role: pickList(doc?.roleOptions, INQUIRY_OPTIONS.role),
      eventType: pickList(doc?.eventTypeOptions, INQUIRY_OPTIONS.eventType),
      heardFrom: pickList(doc?.heardFromOptions, INQUIRY_OPTIONS.heardFrom),
    },
    photos,
  };
}

/* -------------------------------- Testimonials ------------------------------- */

export type TestimonialEntry = {
  name: string;
  quote: string;
  body: string;
  photo: string;
  href: string;
};

export type TestimonialsContent = {
  headingLines: string[];
  closingLines: string[];
  featuredQuote: string;
  testimonials: TestimonialEntry[];
};

type SanityTestimonialsPage = {
  headingLines?: (string | null)[] | null;
  closingLines?: (string | null)[] | null;
  featuredQuote?: string | null;
  testimonials?:
    | {
        quote?: string | null;
        body?: string | null;
        photo?: SanityImageRef;
        couple?: {
          title?: string | null;
          slug?: string | null;
          cover?: SanityImageRef;
        } | null;
      }[]
    | null;
};

function fallbackTestimonials(): TestimonialEntry[] {
  return TESTIMONIALS.flatMap((testimonial) => {
    const gallery = GALLERIES.find((g) => g.slug === testimonial.slug);
    if (!gallery) return [];
    return [
      {
        name: gallery.title,
        quote: testimonial.quote,
        body: testimonial.body,
        photo: gallery.cover,
        href: galleryHref(gallery.slug),
      },
    ];
  });
}

export async function getTestimonials(): Promise<TestimonialsContent> {
  const doc = await fetchOrNull<SanityTestimonialsPage>(
    TESTIMONIALS_PAGE_QUERY,
  );
  const fromSanity = (doc?.testimonials ?? []).flatMap((item) => {
    const couple = item.couple;
    const photo =
      imageUrl(item.photo ?? null) ?? imageUrl(couple?.cover ?? null);
    if (!couple?.title || !couple.slug || !item.quote || !item.body || !photo)
      return [];
    return [
      {
        name: couple.title,
        quote: item.quote,
        body: item.body,
        photo,
        href: galleryHref(couple.slug),
      },
    ];
  });

  return {
    headingLines: pickList(doc?.headingLines, TESTIMONIALS_TEXT.headingLines),
    closingLines: pickList(doc?.closingLines, TESTIMONIALS_TEXT.closingLines),
    featuredQuote: pick(doc?.featuredQuote, FEATURED_QUOTE),
    testimonials: fromSanity.length > 0 ? fromSanity : fallbackTestimonials(),
  };
}

/* ------------------------------------ FAQ ----------------------------------- */

export type FaqEntry = { question: string; answer: string };

export type FaqContent = {
  eyebrow: string;
  heading: string;
  intro: string;
  questions: FaqEntry[];
};

type SanityFaqPage = {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  questions?: { question?: string | null; answer?: string | null }[] | null;
};

/** The whole FAQ page, cached per request (the inquiry page shares the questions). */
export const getFaqPage = cache(async (): Promise<FaqContent> => {
  const doc = await fetchOrNull<SanityFaqPage>(FAQ_PAGE_QUERY);
  const fromSanity = (doc?.questions ?? []).flatMap((item) =>
    item.question?.trim() && item.answer?.trim()
      ? [{ question: item.question.trim(), answer: item.answer.trim() }]
      : [],
  );
  return {
    eyebrow: pick(doc?.eyebrow, FAQ_TEXT.eyebrow),
    heading: pick(doc?.heading, FAQ_TEXT.heading),
    intro: pick(doc?.intro, FAQ_TEXT.intro),
    questions:
      fromSanity.length > 0
        ? fromSanity
        : FAQ.map(({ question, answer }) => ({ question, answer })),
  };
});

export async function getFaq(): Promise<FaqEntry[]> {
  return (await getFaqPage()).questions;
}

/* ------------------------------- Legal pages -------------------------------- */

export type LegalContent = {
  intro: string;
  lastUpdated: string | null;
  sections: { title: string; body: PortableTextBlock[] }[];
};

type SanityLegalPage = {
  intro?: string | null;
  lastUpdated?: string | null;
  sections?:
    { title?: string | null; body?: PortableTextBlock[] | null }[] | null;
};

/** The page's text from Sanity, or null to keep the built-in page until sections are written. */
export async function getLegalPage(
  id: "privacyPage",
): Promise<LegalContent | null> {
  const doc = await fetchOrNull<SanityLegalPage>(LEGAL_PAGE_QUERY, { id });
  const sections = (doc?.sections ?? []).flatMap((section) =>
    section.title?.trim()
      ? [{ title: section.title.trim(), body: section.body ?? [] }]
      : [],
  );
  if (sections.length === 0) return null;
  return {
    intro: doc?.intro?.trim() ?? "",
    lastUpdated: doc?.lastUpdated ?? null,
    sections,
  };
}

/* ------------------------------ Page not found ------------------------------ */

export type NotFoundContent = typeof NOT_FOUND_TEXT;

export async function getNotFound(): Promise<NotFoundContent> {
  const doc =
    await fetchOrNull<Partial<Record<keyof NotFoundContent, string | null>>>(
      NOT_FOUND_QUERY,
    );
  return {
    heading: pick(doc?.heading, NOT_FOUND_TEXT.heading),
    message: pick(doc?.message, NOT_FOUND_TEXT.message),
    buttonLabel: pick(doc?.buttonLabel, NOT_FOUND_TEXT.buttonLabel),
  };
}

/* ------------------------------ Google & sharing ----------------------------- */

type SanitySeo = {
  homeTitle?: string | null;
  siteDescription?: string | null;
  shareImage?: SanityImageRef;
} & Partial<
  Record<SeoPage, { title?: string | null; description?: string | null } | null>
>;

const SEO_PATHS: Record<SeoPage, string> = {
  about: ROUTES.ABOUT,
  testimonials: ROUTES.TESTIMONIALS,
  faq: ROUTES.FAQ,
  inquire: ROUTES.CONTACT,
  privacy: ROUTES.PRIVACY,
};

/** Site description, share image and per-page titles for search engines and link previews. */
export const getSeo = cache(async () => {
  const doc = await fetchOrNull<SanitySeo>(SEO_QUERY);
  const page = (name: SeoPage) => ({
    alternates: { canonical: SEO_PATHS[name] },
    title: pick(doc?.[name]?.title, SEO_TEXT.pages[name].title),
    description:
      pick(doc?.[name]?.description, SEO_TEXT.pages[name].description) ||
      undefined,
  });
  return {
    homeTitle: pick(doc?.homeTitle, SEO_TEXT.homeTitle),
    siteDescription: pick(doc?.siteDescription, SEO_TEXT.siteDescription),
    /** 1200×630 share image from Sanity, or null to keep the generated one. */
    shareImage: doc?.shareImage?.asset?._ref
      ? urlForImage(doc.shareImage)
          .width(1200)
          .height(630)
          .fit("crop")
          .quality(90)
          .auto("format")
          .url()
      : null,
    page,
  };
});
