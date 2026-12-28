/**
 * Copies the site's current page wording into Sanity, so every new field opens already filled
 * in: About words, Inquiry page, Testimonials and FAQ headings, footer, Privacy policy,
 * 404 page and Google & sharing.
 *
 * Usage:
 *   npm run seed:pages
 *
 * Safe to re-run: new pages are only created if missing, and on existing pages only empty
 * fields are filled (setIfMissing). Anything already edited in Sanity is left untouched.
 */
import { createClient } from "@sanity/client";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CONTACT_DETAILS } from "../src/lib/constants.ts";
import { INQUIRY_OPTIONS } from "../src/lib/inquiry.ts";
import {
  ABOUT_TEXT,
  FAQ_TEXT,
  FOOTER_TEXT,
  INQUIRE_TEXT,
  NOT_FOUND_TEXT,
  SEO_TEXT,
  TESTIMONIALS_TEXT,
} from "../src/lib/page-text.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadEnv(key) {
  const file = path.join(root, ".env.local");
  if (!existsSync(file)) return "";
  const line = readFileSync(file, "utf8")
    .split("\n")
    .find((row) => row.startsWith(`${key}=`));
  return line
    ? line
        .slice(key.length + 1)
        .trim()
        .replace(/^"|"$/g, "")
    : "";
}

const projectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ||
  loadEnv("NEXT_PUBLIC_SANITY_PROJECT_ID");
const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET ||
  loadEnv("NEXT_PUBLIC_SANITY_DATASET") ||
  "production";
const token = process.env.SANITY_API_TOKEN || loadEnv("SANITY_API_TOKEN");
if (!projectId || !token) {
  console.error(
    "Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_TOKEN in .env.local",
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  token,
  apiVersion: "2025-01-01",
  useCdn: false,
});

const key = () => Math.random().toString(36).slice(2, 14);

/* ------------------------ Rich text (privacy policy) ------------------------ */

/** A paragraph from pieces: plain strings, or { text, href } for a link. */
function paragraph(...pieces) {
  const markDefs = [];
  const children = pieces.map((piece) => {
    if (typeof piece === "string")
      return { _type: "span", _key: key(), text: piece, marks: [] };
    const linkKey = key();
    markDefs.push({ _type: "link", _key: linkKey, href: piece.href });
    return { _type: "span", _key: key(), text: piece.text, marks: [linkKey] };
  });
  return { _type: "block", _key: key(), style: "normal", markDefs, children };
}

const email = {
  text: CONTACT_DETAILS.email,
  href: `mailto:${CONTACT_DETAILS.email}`,
};

const PRIVACY_SECTIONS = [
  [
    "Who we are",
    [
      paragraph(
        `Gautam Khullar Photography is a wedding photography and film studio led by Gautam Khullar, based in ${CONTACT_DETAILS.city}. This policy explains what happens to the details you share with us through this website. For any question about it, write to `,
        email,
        ".",
      ),
    ],
  ],
  [
    "What we collect",
    [
      paragraph(
        "When you send an inquiry we receive what you choose to tell us: your names, email, phone or WhatsApp number, where you live, your role in the wedding, dates, venue, how you found us, your Instagram handle and your message.",
      ),
      paragraph(
        "When you browse, we see anonymous, aggregated statistics such as which pages are visited and how quickly they load. These do not identify you.",
      ),
    ],
  ],
  [
    "How we use it",
    [
      paragraph(
        "Only to reply to your inquiry, plan your wedding coverage if you book with us, and keep this website working well. We never sell your details, never add you to a mailing list without asking, and never use them for advertising.",
      ),
    ],
  ],
  [
    "Cookies & storage",
    [
      paragraph(
        "We do not use advertising or tracking cookies. Our site statistics are collected without cookies. Your browser stores a small note that you have seen our cookie notice, so it does not appear again.",
      ),
      paragraph(
        "You can clear this at any time from your browser settings; the site will simply show the notice again.",
      ),
    ],
  ],
  [
    "Who helps us",
    [
      paragraph(
        "A few trusted services handle data on our behalf: Vercel hosts this website and provides its privacy-friendly statistics, and Resend delivers inquiry emails to our inbox. They process your details only to provide these services to us. Some of them operate outside India, with safeguards in place for those transfers.",
      ),
    ],
  ],
  [
    "How long we keep it",
    [
      paragraph(
        "Inquiries that do not lead to a booking are deleted within two years. If you book with us, we keep what is needed for your contract, delivery of your photographs and films, and our legal and tax records.",
      ),
    ],
  ],
  [
    "Your rights",
    [
      paragraph(
        "You can ask to see the details we hold about you, correct them, or have them deleted, and you can withdraw your consent at any time. These rights apply under India’s Digital Personal Data Protection Act and, for couples in the UK and Europe, the GDPR. Email ",
        email,
        " and we will respond within 30 days.",
      ),
    ],
  ],
  [
    "Changes",
    [
      paragraph(
        "If we update this policy, the new version will appear on this page with a fresh date at the top.",
      ),
    ],
  ],
].map(([title, body]) => ({ _key: key(), _type: "legalSection", title, body }));

/* --------------------------------- Writes ---------------------------------- */

const seoPage = ({ title, description }) => ({
  title,
  ...(description ? { description } : {}),
});

const tx = client.transaction();

// New pages: created only if they don't exist yet.
tx.createIfNotExists({
  _id: "inquirePage",
  _type: "inquirePage",
  headingLines: INQUIRE_TEXT.headingLines,
  intro: INQUIRE_TEXT.intro,
  replyNote: INQUIRE_TEXT.replyNote,
  roleOptions: [...INQUIRY_OPTIONS.role],
  eventTypeOptions: [...INQUIRY_OPTIONS.eventType],
  heardFromOptions: [...INQUIRY_OPTIONS.heardFrom],
});
tx.createIfNotExists({
  _id: "privacyPage",
  _type: "privacyPage",
  intro:
    "Your story is personal. Here is, plainly, how we look after the details you share with us.",
  lastUpdated: "2026-10-12",
  sections: PRIVACY_SECTIONS,
});
tx.createIfNotExists({ _id: "termsPage", _type: "termsPage" });
tx.createIfNotExists({
  _id: "notFoundPage",
  _type: "notFoundPage",
  ...NOT_FOUND_TEXT,
});
tx.createIfNotExists({
  _id: "seoSettings",
  _type: "seoSettings",
  siteDescription: SEO_TEXT.siteDescription,
  ...Object.fromEntries(
    Object.entries(SEO_TEXT.pages).map(([page, value]) => [
      page,
      seoPage(value),
    ]),
  ),
});

// Existing pages: only empty fields are filled.
tx.patch("aboutPage", (patch) =>
  patch.setIfMissing({
    introStatement: ABOUT_TEXT.introStatement,
    philosophyHeading: ABOUT_TEXT.philosophyHeading,
    philosophy: ABOUT_TEXT.philosophy,
    // The built-in photos are already in Sanity; their ids are in their addresses.
    philosophyPhotos: ABOUT_TEXT.philosophyPhotos.map((url) => ({
      _key: key(),
      _type: "image",
      asset: {
        _type: "reference",
        _ref: url.replace(
          /^.*\/([0-9a-f]+-\d+x\d+)\.(\w+)\?.*$/,
          "image-$1-$2",
        ),
      },
    })),
    approachStatement: ABOUT_TEXT.approachStatement,
    closingLines: ABOUT_TEXT.closingLines,
  }),
);
tx.patch("testimonialsPage", (patch) =>
  patch.setIfMissing({
    headingLines: TESTIMONIALS_TEXT.headingLines,
    closingLines: TESTIMONIALS_TEXT.closingLines,
  }),
);
tx.patch("faqPage", (patch) =>
  patch.setIfMissing({
    eyebrow: FAQ_TEXT.eyebrow,
    heading: FAQ_TEXT.heading,
    intro: FAQ_TEXT.intro,
  }),
);
tx.patch("siteSettings", (patch) =>
  patch.setIfMissing({
    footerHeading: FOOTER_TEXT.heading,
    bookingLine: "Now booking 2027 & 2028",
  }),
);

await tx.commit();
console.log(
  "Done: inquirePage, privacyPage, termsPage, notFoundPage, seoSettings (created where missing); aboutPage, testimonialsPage, faqPage, siteSettings (empty fields filled).",
);
