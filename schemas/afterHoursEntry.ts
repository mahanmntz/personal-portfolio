import { HiOutlineCollection } from "react-icons/hi";
import { defineField, defineType } from "sanity";

export const afterHoursKinds = [
  { title: "Playlist", value: "playlist" },
  { title: "Film", value: "film" },
  { title: "Series", value: "series" },
  { title: "Book", value: "book" },
] as const;

export default defineType({
  name: "afterHoursEntry",
  title: "After Hours Pick",
  type: "document",
  icon: HiOutlineCollection,
  fields: [
    defineField({
      name: "kind", title: "Type", type: "string",
      options: { list: afterHoursKinds.map((kind) => ({ ...kind })) },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "title", title: "Title", type: "string",
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: "detail", title: "Credit or short detail", type: "string",
      description: "For example: artist, director, author, platform, or year.",
      validation: (rule) => rule.max(100),
    }),
    defineField({
      name: "cover", title: "Cover image", type: "image",
      description: "Optional. Only upload images you have permission to publish.",
      options: { accept: "image/jpeg,image/png,image/webp,image/avif" },
    }),
    defineField({
      name: "note", title: "Personal note", type: "text", rows: 3,
      validation: (rule) => rule.max(320),
    }),
    defineField({
      name: "link", title: "External link", type: "url",
      description: "Optional link to a playlist, film, series or book. HTTPS only.",
      validation: (rule) => rule.uri({ scheme: ["https"] }),
    }),
    defineField({
      name: "rank", title: "Display order", type: "number",
      description: "Optional. Smaller numbers come first; other picks are newest first.",
      validation: (rule) => rule.integer().min(1).max(1000),
    }),
  ],
  preview: {
    select: { title: "title", kind: "kind", detail: "detail" },
    prepare({ title, kind, detail }) {
      const label = afterHoursKinds.find((option) => option.value === kind)?.title;
      return { title, subtitle: [label, detail].filter(Boolean).join(" · ") };
    },
  },
});
