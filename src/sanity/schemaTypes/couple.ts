import { HeartIcon } from "@sanity/icons/Heart";
import {
  defineArrayMember,
  defineField,
  defineType,
  type PreviewValue,
} from "sanity";
import { cleanHex, isReadableBackground } from "@/lib/gallery-color";
import { ClipPreview } from "../components/ClipPreview";
import { GalleryColorInput } from "../components/GalleryColorInput";
import { GallerySongInput } from "../components/GallerySongInput";
import { LargeMediaField } from "../components/LargeMediaField";
import { MediaArrayInput } from "../components/MediaArrayInput";

/** Turns seed filenames like `images__…__24.jpg` into a short label. */
function shortName(filename?: string) {
  if (!filename) return "Image";
  const parts = filename.split("__");
  return parts[parts.length - 1] || filename;
}

/**
 * One wedding story: the portfolio tile, the full gallery, and optional film clips.
 * Aim for 3–4 cover stills; clips are optional and only some couples will have them.
 * Categories are omitted until a filter UX is decided — existing category data stays in the dataset.
 */
export const couple = defineType({
  name: "couple",
  title: "Couple",
  icon: HeartIcon,
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Couple names",
      type: "string",
      description: 'e.g. "Sharon & Ishan"',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "subtitle",
      title: "Subtitle",
      type: "string",
      initialValue: "The Wedding of",
      // Not shown on the site any more; only names the gallery for search engines.
      hidden: true,
    }),
    defineField({
      name: "venue",
      title: "Venue",
      type: "string",
    }),
    defineField({
      name: "city",
      title: "City / place",
      type: "string",
      description: "Shown in “Where we’ve been”.",
    }),
    defineField({
      name: "placeBackground",
      title: "Places background",
      type: "image",
      description:
        "One landscape still for desktop hover on “Where we’ve been”. Leave empty until you pick it. Mobile stays black (no hover).",
      options: { hotspot: true },
    }),
    defineField({
      name: "galleryColor",
      title: "Gallery background colour",
      type: "string",
      description:
        "The colour behind this couple's gallery page only. White unless you choose another, e.g. Desert sand for a desert wedding. Text turns black or white by itself.",
      components: { input: GalleryColorInput },
      validation: (rule) =>
        rule.custom((value) => {
          if (!value) return true;
          const hex = cleanHex(value);
          if (!hex) return "Pick a colour from the swatches or the picker.";
          return (
            isReadableBackground(hex) ||
            "Text is hard to read on this colour. Pick a lighter or a darker shade."
          );
        }),
    }),
    defineField({
      name: "song",
      title: "Gallery song",
      type: "object",
      description:
        "Optional. Visitors get a play and pause button in this couple's gallery; it never starts by itself. Leave empty and no button shows. Only use songs you have permission to use on a website.",
      options: { collapsible: true, collapsed: false },
      components: { input: GallerySongInput },
      fields: [
        defineField({
          name: "file",
          title: "Song (MP3)",
          type: "file",
          description: "An MP3, best under 8 MB.",
          options: { accept: "audio/mpeg,.mp3" },
        }),
        defineField({ name: "title", title: "Song name", type: "string" }),
        defineField({ name: "artist", title: "Artist", type: "string" }),
      ],
    }),
    defineField({
      name: "order",
      title: "Order",
      type: "number",
      initialValue: 100,
      // The homepage shuffles couples on every visit, so this only sets which couple follows
      // which at the end of a gallery. Hidden to keep Studio simple.
      hidden: true,
    }),
    defineField({
      name: "cover",
      title: "Primary still",
      type: "image",
      description:
        "The one hero photo for this couple: social-share preview, text Index hover, and the first tile image if no portfolio covers are set yet.",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "covers",
      title: "Portfolio tile covers",
      type: "array",
      description:
        "Up to 4 of the strongest stills. On the portfolio tile they take turns with any clips (photo, clip, photo, clip), starting with a different photo on each visit. Use “Upload multiple…” or drop several images at once.",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          preview: {
            select: {
              media: "asset",
              filename: "asset.originalFilename",
            },
            prepare({ media, filename }) {
              return {
                title: shortName(filename),
                media,
              };
            },
          },
        }),
      ],
      options: { layout: "grid" },
      components: { field: LargeMediaField, input: MediaArrayInput },
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: "clips",
      title: "Film clips",
      type: "array",
      description:
        "Optional, up to 4 short portrait clips (MP4, about 10–15 seconds and under 8 MB each; they play without sound). In the gallery they come first, taking turns with the photographs: clip, photo, clip, photo. They also play on the portfolio tile. Drag to change their order.",
      of: [
        defineArrayMember({
          type: "file",
          options: { accept: "video/*" },
          components: { preview: ClipPreview },
          preview: {
            select: {
              ref: "asset._ref",
              filename: "asset.originalFilename",
            },
            prepare({ ref, filename }) {
              return {
                title: shortName(filename),
                // Pass the asset id through so ClipPreview can load a video thumb. It isn't a
                // normal media value, hence the cast; ClipPreview reads `_ref` back out.
                media: (ref
                  ? { _ref: ref }
                  : undefined) as unknown as PreviewValue["media"],
              };
            },
          },
        }),
      ],
      options: { layout: "grid" },
      components: { field: LargeMediaField, input: MediaArrayInput },
      validation: (rule) => rule.max(4).error("Add up to 4 film clips."),
    }),
    defineField({
      name: "images",
      title: "Gallery photographs",
      type: "array",
      description:
        "The full story, shown in this order. There is no limit; 80–110 of the best photographs works well. Drag to change their order. Use “Upload multiple…” or drop several images at once.",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          preview: {
            select: {
              media: "asset",
              filename: "asset.originalFilename",
            },
            prepare({ media, filename }) {
              return {
                title: shortName(filename),
                media,
              };
            },
          },
        }),
      ],
      options: { layout: "grid" },
      components: { field: LargeMediaField, input: MediaArrayInput },
    }),
  ],
  preview: {
    select: {
      title: "title",
      city: "city",
      media: "cover",
    },
    prepare({ title, city, media }) {
      return {
        title: title || "Untitled couple",
        subtitle: city || "Place TBD",
        media,
      };
    },
  },
  orderings: [
    {
      title: "Couple names",
      name: "titleAsc",
      by: [{ field: "title", direction: "asc" }],
    },
  ],
});
