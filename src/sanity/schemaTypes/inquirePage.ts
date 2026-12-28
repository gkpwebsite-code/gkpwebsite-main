import { EditIcon } from "@sanity/icons/Edit";
import { defineArrayMember, defineField, defineType } from "sanity";
import { LargeMediaField } from "../components/LargeMediaField";
import { MediaArrayInput } from "../components/MediaArrayInput";
import { choiceList, headingLines } from "./fields";

/** The inquiry (contact) page: its words, the form's choices and the photos beside it. */
export const inquirePage = defineType({
  name: "inquirePage",
  title: "Inquiry page",
  type: "document",
  icon: EditIcon,
  groups: [
    { name: "words", title: "Words", default: true },
    { name: "form", title: "Form choices" },
    { name: "photos", title: "Photos" },
  ],
  fields: [
    headingLines(
      "headingLines",
      "Heading",
      'The big heading (now "Begin with / hello.").',
      "words",
    ),
    defineField({
      name: "intro",
      title: "Intro",
      type: "text",
      rows: 3,
      group: "words",
      description: "The paragraph under the heading.",
    }),
    defineField({
      name: "replyNote",
      title: "Reply note",
      type: "string",
      group: "words",
      description:
        "The italic line under your contact details, e.g. We reply within 24 hours.",
    }),
    choiceList(
      "roleOptions",
      "“I am the…” choices",
      "Who's writing: e.g. Bride, Groom, Family, Planner.",
      "form",
    ),
    choiceList(
      "eventTypeOptions",
      "Event choices",
      "e.g. Wedding, Pre-wedding, Engagement, Destination wedding.",
      "form",
    ),
    // No longer asked on the form; kept hidden so Studio doesn't flag the saved choices.
    defineField({
      name: "coverageOptions",
      type: "array",
      group: "form",
      of: [defineArrayMember({ type: "string" })],
      hidden: true,
    }),
    choiceList(
      "heardFromOptions",
      "“How did you hear about us?” choices",
      "e.g. Instagram, Wedding planner, Friends & family, Google.",
      "form",
    ),
    defineField({
      name: "photos",
      title: "Photos beside the form",
      type: "array",
      group: "photos",
      description:
        "Photos shown next to the form on wide screens, changing as visitors scroll. Portrait works best. Leave empty to use the couples' cover photos.",
      of: [defineArrayMember({ type: "image", options: { hotspot: true } })],
      options: { layout: "grid" },
      components: { field: LargeMediaField, input: MediaArrayInput },
      validation: (rule) => rule.max(8),
    }),
  ],
  preview: {
    prepare() {
      return { title: "Inquiry page" };
    },
  },
});
