import { HelpCircleIcon } from "@sanity/icons/HelpCircle";
import { defineArrayMember, defineField, defineType } from "sanity";
import { ITALICS_TIP } from "./fields";

export const FAQ_PAGE_ID = "faqPage";

/** Questions and answers for the FAQ page; the first four also appear on the inquiry page. */
export const faqPage = defineType({
  name: "faqPage",
  title: "FAQ",
  type: "document",
  icon: HelpCircleIcon,
  fields: [
    defineField({
      name: "eyebrow",
      title: "Small label",
      type: "string",
      description: "The small label above the heading, e.g. Good to know.",
    }),
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      description: `The big heading, e.g. Questions, *answered*. ${ITALICS_TIP}`,
    }),
    defineField({
      name: "intro",
      title: "Intro line",
      type: "text",
      rows: 2,
      description: "The short line under the heading.",
    }),
    defineField({
      name: "questions",
      title: "Questions",
      type: "array",
      description:
        "Shown in this order; drag to reorder. The first four also appear at the bottom of the inquiry page.",
      of: [
        defineArrayMember({
          type: "object",
          name: "faqItem",
          fields: [
            defineField({
              name: "question",
              title: "Question",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "answer",
              title: "Answer",
              type: "text",
              rows: 4,
              validation: (rule) => rule.required(),
            }),
          ],
          preview: { select: { title: "question", subtitle: "answer" } },
        }),
      ],
    }),
  ],
  preview: {
    prepare() {
      return { title: "FAQ" };
    },
  },
});
