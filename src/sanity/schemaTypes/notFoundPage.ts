import { WarningOutlineIcon } from "@sanity/icons/WarningOutline";
import { defineField, defineType } from "sanity";

/** The page shown for an address that doesn't exist. */
export const notFoundPage = defineType({
  name: "notFoundPage",
  title: "Page not found (404)",
  type: "document",
  icon: WarningOutlineIcon,
  fields: [
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      description:
        "The big words in the middle (now NOTHING FOUND). Keep it short.",
    }),
    defineField({
      name: "message",
      title: "Message",
      type: "text",
      rows: 2,
      description: "The small line under the heading.",
    }),
    defineField({
      name: "buttonLabel",
      title: "Button",
      type: "string",
      description: "The link back to the portfolio (now Back to photos).",
    }),
  ],
  preview: {
    prepare() {
      return { title: "Page not found (404)" };
    },
  },
});
