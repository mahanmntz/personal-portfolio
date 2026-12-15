import type { GalleryPhoto, ShelfEntry } from "./photo";

const frames = [
  {
    slug: "ridge",
    title: "The quiet ridge",
    alt: "A lone hiker on a mountain ridge above the morning haze.",
    caption: "An AI-generated sample frame for the gallery.",
  },
  {
    slug: "rain",
    title: "After the rain",
    alt: "City lights reflected on a rain-dark sidewalk at blue hour.",
    caption: "An AI-generated sample frame for the gallery.",
  },
  {
    slug: "window",
    title: "A slow afternoon",
    alt: "An open book and a coffee mug in warm window light.",
    caption: "An AI-generated sample frame for the gallery.",
  },
];

export const samplePhotos: GalleryPhoto[] = frames.map(({ slug, ...frame }) => ({
  id: `sample-${slug}`,
  ...frame,
  sample: true,
  thumbnail: `/after-hours/${slug}-640.webp`,
  sources: `/after-hours/${slug}-320.webp 320w, /after-hours/${slug}-640.webp 640w, /after-hours/${slug}-960.webp 960w`,
  full: `/after-hours/${slug}-1280.webp`,
}));

export const samplePicks: ShelfEntry[] = [
  {
    id: "sample-deep-focus", kind: "playlist", title: "Deep Focus",
    detail: "Spotify",
    link: "https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ",
    sampleArtwork: "https://i.scdn.co/image/ab67706f000000026020f2f6476db518ef747da4",
    sample: true,
  },
  {
    id: "sample-severance", kind: "series", title: "Severance",
    detail: "2022 · Apple TV",
    link: "https://www.tvmaze.com/shows/44933/severance",
    sampleArtwork: "https://static.tvmaze.com/uploads/images/medium_portrait/548/1371406.jpg",
    sample: true,
  },
  {
    id: "sample-social-network", kind: "film", title: "The Social Network",
    detail: "David Fincher",
    link: "https://www.sonypictures.com/movies/thesocialnetwork",
    sampleArtwork: "https://www.sonypictures.com/sites/default/files/styles/max_280x420/public/title-key-art/thesocialnetwork_onesheet_1400x2100_rating.jpg?itok=-MyfpJ9Z",
    sample: true,
  },
  {
    id: "sample-creative-act", kind: "book", title: "The Creative Act",
    detail: "Rick Rubin",
    link: "https://www.penguinrandomhouse.com/books/717356/the-creative-act-by-rick-rubin/",
    sampleArtwork: "https://images2.penguinrandomhouse.com/smedia/9780593652886",
    sample: true,
  },
];
