import { LockIcon } from "@sanity/icons/Lock";
import { defineArrayMember, defineField, defineType } from "sanity";
import { richText } from "./fields";

/** Fields shared by the Privacy policy and Terms & conditions pages. */
const legalFields = [
  defineField({
    name: "intro",
    title: "Intro",
    type: "text",
    rows: 2,
    description: "The short paragraph under the page title.",
  }),
  defineField({
    name: "lastUpdated",
    title: "Last updated",
    type: "date",
    description:
      "Shown as “Last updated …”. Change it whenever you edit the text.",
  }),
  defineField({
    name: "sections",
    title: "Sections",
    type: "array",
    description:
      "Each section has a heading and its text; they're numbered on the page in this order. Drag to reorder.",
    of: [
      defineArrayMember({
        type: "object",
        name: "legalSection",
        fields: [
          defineField({
            name: "title",
            title: "Heading",
            type: "string",
            validation: (rule) => rule.required(),
          }),
          defineField({
            name: "body",
            title: "Text",
            type: "array",
            of: [richText],
            description:
              "Select words to make them bold, italic or a link (use mailto:your@email.com for an email link).",
          }),
        ],
        preview: { select: { title: "title" } },
      }),
    ],
  }),
];

export const privacyPage = defineType({
  name: "privacyPage",
  title: "Privacy policy",
  type: "document",
  icon: LockIcon,
  fields: legalFields,
  preview: {
    prepare() {
      return { title: "Privacy policy" };
    },
  },
});

export const termsPage = defineType({
  name: "termsPage",
  title: "Terms & conditions",
  type: "document",
  icon: LockIcon,
  fields: legalFields,
  preview: {
    prepare() {
      return { title: "Terms & conditions" };
    },
  },
});
