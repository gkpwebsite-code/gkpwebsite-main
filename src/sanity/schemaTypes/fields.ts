import { defineArrayMember, defineField } from "sanity";

/** Shared hint for fields where *stars* set a phrase in italics on the site. */
export const ITALICS_TIP = "Put *stars* around a phrase to set it in italics.";

/** A large heading written as separate lines, so the line breaks match the design. */
export function headingLines(
  name: string,
  title: string,
  description: string,
  group?: string,
) {
  return defineField({
    name,
    title,
    type: "array",
    of: [defineArrayMember({ type: "string" })],
    description: `${description} One line per row, in order; the last line is set in italics.`,
    group,
  });
}

/** A list of short choices (e.g. form options), editable and reorderable. */
export function choiceList(
  name: string,
  title: string,
  description: string,
  group?: string,
) {
  return defineField({
    name,
    title,
    type: "array",
    of: [defineArrayMember({ type: "string" })],
    description: `${description} Drag to reorder.`,
    group,
  });
}

/** Rich text for long pages: paragraphs, bold/italic and links. */
export const richText = defineArrayMember({
  type: "block",
  styles: [{ title: "Paragraph", value: "normal" }],
  lists: [{ title: "Bullets", value: "bullet" }],
  marks: {
    decorators: [
      { title: "Bold", value: "strong" },
      { title: "Italic", value: "em" },
    ],
    annotations: [
      {
        name: "link",
        type: "object",
        title: "Link",
        fields: [
          defineField({
            name: "href",
            title: "Address",
            type: "url",
            description:
              "A web address, or mailto:you@example.com for an email link.",
            validation: (rule) =>
              rule.uri({ scheme: ["http", "https", "mailto", "tel"] }),
          }),
        ],
      },
    ],
  },
});
