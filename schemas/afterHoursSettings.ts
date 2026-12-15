import { HiOutlineCog } from "react-icons/hi";
import { defineField, defineType } from "sanity";

export default defineType({
  name: "afterHoursSettings",
  title: "After Hours Settings",
  type: "document",
  icon: HiOutlineCog,
  fields: [
    defineField({
      name: "hideSamplePhotos", title: "Hide sample photos", type: "boolean",
      description: "Sample photos already disappear when you publish your first photo.",
      initialValue: false,
    }),
    defineField({
      name: "hideSamplePicks", title: "Hide sample picks", type: "boolean",
      description: "Sample picks already disappear in each collection once it has a published item.",
      initialValue: false,
    }),
  ],
  preview: { prepare: () => ({ title: "After Hours Settings" }) },
});
