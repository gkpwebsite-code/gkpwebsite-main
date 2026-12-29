import { SearchIcon } from "@sanity/icons/Search";
import { defineField, defineType } from "sanity";

/** A page's title and description as Google and link previews show them. */
function pageSeo(name: string, title: string, example: string) {
  return defineField({
    name,
    title,
    type: "object",
    options: { collapsible: true, collapsed: true },
    fields: [
      defineField({
        name: "title",
        title: "Title",
        type: "string",
        description: `Shown in the browser tab and on Google, followed by “· Gautam Khullar Photography”. e.g. ${example}`,
        validation: (rule) =>
          rule
            .max(60)
            .warning("Google cuts titles longer than about 60 characters."),
      }),
      defineField({
        name: "description",
        title: "Description",
        type: "text",
        rows: 2,
        description:
          "The one or two lines under the title on Google and in link previews.",
        validation: (rule) =>
          rule
            .max(160)
            .warning(
              "Google cuts descriptions longer than about 160 characters.",
            ),
      }),
    ],
  });
}

/** How the site appears on Google and when its links are shared. */
export const seoSettings = defineType({
  name: "seoSettings",
  title: "Google & sharing",
  type: "document",
  icon: SearchIcon,
  groups: [
    { name: "site", title: "Whole site", default: true },
    { name: "pages", title: "Pages" },
  ],
  fields: [
    defineField({
      name: "homeTitle",
      title: "Home page title",
      type: "string",
      group: "site",
      description:
        "The headline Google shows for the home page. Keep the studio's name first, then what couples search for.",
      validation: (rule) =>
        rule
          .max(70)
          .warning("Google cuts titles longer than about 60 characters."),
    }),
    defineField({
      name: "siteDescription",
      title: "Site description",
      type: "text",
      rows: 2,
      group: "site",
      description:
        "What Google shows for the home page, and the default for any page without its own description.",
      validation: (rule) =>
        rule
          .max(160)
          .warning(
            "Google cuts descriptions longer than about 160 characters.",
          ),
    }),
    defineField({
      name: "shareImage",
      title: "Share image",
      type: "image",
      group: "site",
      description:
        "The picture shown when the site is shared on WhatsApp, Instagram, Facebook… Landscape, ideally 1200 × 630. Leave empty to keep the current one (three covers with the wordmark). Gallery pages always use their couple's cover.",
    }),
    pageSeo("about", "About page", "About"),
    pageSeo("testimonials", "Testimonials page", "Kind words"),
    pageSeo("faq", "FAQ page", "FAQ"),
    pageSeo("inquire", "Inquiry page", "Inquire"),
    pageSeo("privacy", "Privacy policy", "Privacy Policy"),
  ].map((field) =>
    ["homeTitle", "siteDescription", "shareImage"].includes(field.name)
      ? field
      : { ...field, group: "pages" },
  ),
  preview: {
    prepare() {
      return { title: "Google & sharing" };
    },
  },
});
