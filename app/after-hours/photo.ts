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
  note?: string;
  link?: string;
  cover?: string;
  sampleArtwork?: string;
  catalogMatch?: {
    kind: string;
    provider: string;
    artworkUrl?: string;
    sourceUrl?: string;
    metadata?: string;
  };
  spotifyMatch?: { title?: string; artworkUrl?: string; sourceUrl?: string };
  sample?: boolean;
};
