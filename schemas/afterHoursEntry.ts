import { watchStates } from "@/app/after-hours/watchlist";
import SpotifyPlaylistFields from "@/app/after-hours/spotify/SpotifyPlaylistFields";
import { HiOutlineCollection } from "react-icons/hi";
import { defineField, defineType } from "sanity";
import CatalogPicker from "./components/CatalogPicker";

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
      name: "catalogMatch", title: "Find artwork by title", type: "object",
      description: "Choose an exact match and check the source’s image reuse terms before publishing. A manually uploaded cover, credit or link overrides catalog values.",
      hidden: ({ document }) => !document?.kind || document.kind === "playlist",
      components: { input: CatalogPicker },
      fields: [
        defineField({ name: "kind", type: "string" }),
        defineField({ name: "provider", type: "string" }),
        defineField({ name: "id", type: "string" }),
        defineField({ name: "title", type: "string" }),
        defineField({ name: "artworkUrl", type: "url" }),
        defineField({ name: "sourceUrl", type: "url" }),
        defineField({ name: "metadata", type: "string" }),
      ],
    }),
    defineField({
      name: "detail", title: "Credit or short detail", type: "string",
      description: "For example: artist, director, author, platform, or year.",
      validation: (rule) => rule.max(100),
    }),
    defineField({
      name: "cover", title: "Cover image", type: "image",
      description: "Optional manual override. Only upload images you have permission to publish.",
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
      name: "spotifyMatch", title: "Spotify playlist preview", type: "object",
      hidden: ({ document }) => document?.kind !== "playlist",
      components: { input: SpotifyPlaylistFields },
      fields: [
        defineField({ name: "title", type: "string" }),
        defineField({ name: "artworkUrl", type: "url" }),
        defineField({ name: "sourceUrl", type: "url" }),
      ],
    }),
    defineField({
      name: "pinned", title: "Pin playlist", type: "boolean",
      description: "Pinned playlists stay at the top of the record crate, in display order.",
      hidden: ({ document }) => document?.kind !== "playlist",
      initialValue: false,
    }),
    defineField({
      name: "watchStatus", title: "Watch status", type: "string",
      hidden: ({ document }) => document?.kind !== "film" && document?.kind !== "series",
      options: { list: watchStates.map(({ title, value }) => ({ title, value })) },
    }),
    defineField({
      name: "watchDate", title: "Date watched or last watched", type: "date",
      description: "Screen log sorts newest first. Set a display order below to pin a title.",
      hidden: ({ document }) => (document?.kind !== "film" && document?.kind !== "series") || document?.watchStatus === "queued",
    }),
    defineField({
      name: "rank", title: "Display order", type: "number",
      description: "Optional. Smaller numbers come first. Unranked films and series sort by watch date, then date added.",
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
