import { publicPlaylists } from "@/app/after-hours/public-playlists";
import { spotifyUrl } from "@/app/after-hours/spotify/links";
import { HiOutlineCog } from "react-icons/hi";
import { defineField, defineType } from "sanity";

export default defineType({
  name: "afterHoursSettings",
  title: "After Hours Settings",
  type: "document",
  icon: HiOutlineCog,
  fields: [
    defineField({
      name: "spotifyProfile", title: "Public Spotify profile", type: "url",
      description: "Paste Share → Copy link to profile. This adds a profile button; published playlist picks show in On Repeat.",
      validation: (rule) => rule.custom((value) => !value || (typeof value === "string" && spotifyUrl(value, "user"))
        ? true : "Use your open.spotify.com/user/… profile link."),
    }),
    defineField({
      name: "pinnedPlaylists", title: "Pinned Spotify playlists", type: "array",
      description: "Choose which playlists from your public collection appear first in On Repeat. Custom playlist picks can also be pinned on their own document.",
      of: [{ type: "string" }],
      options: { list: publicPlaylists.map((item) => ({ title: item.title, value: item.link! })) },
      validation: (rule) => rule.unique(),
    }),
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
