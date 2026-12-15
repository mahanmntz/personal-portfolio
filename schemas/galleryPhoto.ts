import { HiOutlineCamera } from "react-icons/hi";
import { defineField, defineType } from "sanity";

export default defineType({
  name: "galleryPhoto",
  title: "Gallery Photo",
  type: "document",
  icon: HiOutlineCamera,
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: "image",
      title: "Photo",
      type: "image",
      options: { accept: "image/jpeg,image/png,image/webp,image/avif" },
      validation: (rule) => rule.required().assetRequired(),
    }),
    defineField({
      name: "alt",
      title: "Image description",
      description: "Describe what's visible in the photo for people who can't see it.",
      type: "string",
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(600),
    }),
    defineField({
      name: "takenOn",
      title: "Date taken",
      description: "Optional. If omitted, the photo is sorted by its creation date.",
      type: "date",
    }),
  ],
  preview: { select: { title: "title", subtitle: "takenOn", media: "image" } },
});
