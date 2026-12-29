import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { defineArrayMember, defineField, defineType } from "sanity";
import { headingLines } from "./fields";

export const SITE_SETTINGS_ID = "siteSettings";

/** Contact details and social links: one place that feeds the footer, menu and inquiry page. */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Contact, social, press & footer",
  type: "document",
  icon: EnvelopeIcon,
  fields: [
    defineField({
      name: "email",
      title: "Email",
      type: "string",
      description: "Shown in the menu, the footer and the inquiry page.",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "phone",
      title: "Phone",
      type: "string",
      description:
        "Shown in the footer and the inquiry page. Write it the way it should appear, e.g. +91 99109 97336. For two numbers, put a slash between them: +91 99109 97336 / +91 99582 56582. Tapping a number on a phone dials it. WhatsApp uses the first one.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "basedIn",
      title: "Based in",
      type: "string",
      description:
        "Shown in the menu and in the footer as “Based in …”. Just the place, e.g. India.",
    }),
    defineField({
      name: "availability",
      title: "Availability line",
      type: "string",
      description:
        "The italic line under “Based in” in the footer, e.g. Available worldwide.",
    }),
    defineField({
      name: "bookingLine",
      title: "Booking line",
      type: "string",
      description:
        "The short line under “Contact” in the menu, e.g. Now booking 2027 & 2028. Update it as dates fill up.",
    }),
    defineField({
      name: "socialLinks",
      title: "Social links",
      type: "array",
      description:
        "Shown in the footer and the menu, in this order. Drag to reorder.",
      of: [
        defineArrayMember({
          type: "object",
          name: "socialLink",
          fields: [
            defineField({
              name: "name",
              title: "Name",
              type: "string",
              description: "As it should appear, e.g. Instagram.",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "url",
              title: "Link",
              type: "url",
              description:
                "The full address of your profile, e.g. https://www.instagram.com/yourname/",
              validation: (rule) =>
                rule.required().uri({ scheme: ["https", "http"] }),
            }),
          ],
          preview: { select: { title: "name", subtitle: "url" } },
        }),
      ],
    }),
    defineField({
      name: "press",
      title: "As featured in",
      type: "array",
      description:
        "Magazines and sites that have shown your work. Their logos appear while the site opens, at the end of the home page and on About, in this order. Leave empty to show Vogue India, Condé Nast Traveller India and Wezoree.",
      of: [
        defineArrayMember({
          type: "object",
          name: "pressMention",
          fields: [
            defineField({
              name: "name",
              title: "Name",
              type: "string",
              description: 'e.g. "Vogue India".',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "logo",
              title: "Logo",
              type: "image",
              description:
                "An SVG or PNG with a transparent background, cropped close to the logo. Any colour: the site shows it in black.",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "href",
              title: "Link",
              type: "url",
              description: "Optional: the article or page about your work.",
            }),
          ],
          preview: { select: { title: "name", media: "logo" } },
        }),
      ],
    }),
    headingLines(
      "footerHeading",
      "Footer heading",
      'The big invitation at the top of the footer on every page (now "Let\'s tell / your story.").',
    ),
  ],
  preview: {
    prepare() {
      return { title: "Contact, social, press & footer" };
    },
  },
});
