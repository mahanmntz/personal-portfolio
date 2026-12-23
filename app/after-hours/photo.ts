import type { CatalogMatch } from "@/lib/after-hours/catalog";

export type GalleryPhoto = {
  id: string;
  title: string;
  alt: string;
  caption?: string;
  sample?: boolean;
  date?: string;
  thumbnail: string;
  sources: string;
  full: string;
};

export type ShelfKind = "playlist" | "film" | "series" | "book";

export type ShelfEntry = {
  id: string;
  kind: ShelfKind;
  title: string;
  detail?: string;
  rank?: number;
  pinned?: boolean;
  createdAt?: string;
  watchStatus?: string;
  watchDate?: string;
  note?: string;
  link?: string;
  cover?: string;
  sampleArtwork?: string;
  catalogMatch?: CatalogMatch;
  spotifyMatch?: { title?: string; artworkUrl?: string; sourceUrl?: string };
  sample?: boolean;
};
