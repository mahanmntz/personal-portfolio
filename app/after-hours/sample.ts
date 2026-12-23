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

// Editorial starter examples, not Mahan's actual read/watch history or ratings.
// Published Sanity picks replace examples by collection.
export const samplePicks: ShelfEntry[] = [
  {
    "kind": "book",
    "title": "The Creative Act",
    "rank": 1,
    "sample": true,
    "id": "sample-book-1",
    "detail": "Rick Rubin",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/13316390-M.jpg?default=false",
    "link": "https://openlibrary.org/works/OL27955361W"
  },
  {
    "kind": "book",
    "title": "Atomic Habits",
    "rank": 2,
    "sample": true,
    "id": "sample-book-2",
    "detail": "James Clear",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/12539702-M.jpg?default=false",
    "link": "https://openlibrary.org/works/OL17930368W"
  },
  {
    "kind": "book",
    "title": "Deep Work",
    "rank": 3,
    "sample": true,
    "id": "sample-book-3",
    "detail": "Cal Newport",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/7988607-M.jpg?default=false",
    "link": "https://openlibrary.org/works/OL17713267W"
  },
  {
    "kind": "book",
    "title": "The Pragmatic Programmer",
    "rank": 4,
    "sample": true,
    "id": "sample-book-4",
    "detail": "Andrew Hunt",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/10143650-M.jpg?default=false",
    "link": "https://openlibrary.org/works/OL5748544W"
  },
  {
    "kind": "book",
    "title": "Designing Data-Intensive Applications",
    "rank": 5,
    "sample": true,
    "id": "sample-book-5",
    "detail": "Martin Kleppmann",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/8434671-M.jpg?default=false",
    "link": "https://openlibrary.org/works/OL19293745W"
  },
  {
    "kind": "book",
    "title": "The Psychology of Money",
    "rank": 6,
    "sample": true,
    "id": "sample-book-6",
    "detail": "Morgan Housel",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/10389354-M.jpg?default=false",
    "link": "https://openlibrary.org/works/OL21640039W"
  },
  {
    "kind": "book",
    "title": "The Alchemist",
    "rank": 7,
    "sample": true,
    "id": "sample-book-7",
    "detail": "Paulo Coelho",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/15075893-M.jpg?default=false",
    "link": "https://openlibrary.org/works/OL42974242W"
  },
  {
    "kind": "book",
    "title": "Man's Search for Meaning",
    "rank": 8,
    "sample": true,
    "id": "sample-book-8",
    "detail": "Viktor Frankl",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/15353380-M.jpg?default=false",
    "link": "https://openlibrary.org/works/OL46760483W"
  },
  {
    "kind": "book",
    "title": "Meditations",
    "rank": 9,
    "sample": true,
    "id": "sample-book-9",
    "detail": "Marcus Aurelius",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/211529-M.jpg?default=false",
    "link": "https://openlibrary.org/works/OL1317211W"
  },
  {
    "kind": "book",
    "title": "Sapiens",
    "rank": 10,
    "sample": true,
    "id": "sample-book-10",
    "detail": "Yuval Noah Harari",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/8634250-M.jpg?default=false",
    "link": "https://openlibrary.org/works/OL17075811W"
  },
  {
    "kind": "book",
    "title": "The Little Prince",
    "rank": 11,
    "sample": true,
    "id": "sample-book-11",
    "detail": "Antoine de Saint-Exupéry",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/115508-M.jpg?default=false",
    "link": "https://openlibrary.org/isbn/9780156012195"
  },
  {
    "kind": "book",
    "title": "The Hobbit",
    "rank": 12,
    "sample": true,
    "id": "sample-book-12",
    "detail": "J. R. R. Tolkien",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/14627509-M.jpg?default=false",
    "link": "https://openlibrary.org/works/OL27482W"
  },
  {
    "kind": "book",
    "title": "Into the Wild",
    "rank": 13,
    "sample": true,
    "id": "sample-book-13",
    "detail": "Jon Krakauer",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/1377482-M.jpg?default=false",
    "link": "https://openlibrary.org/works/OL1974546W"
  },
  {
    "kind": "book",
    "title": "The Design of Everyday Things",
    "rank": 14,
    "sample": true,
    "id": "sample-book-14",
    "detail": "Don Norman",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/15385850-M.jpg?default=false",
    "link": "https://openlibrary.org/isbn/9780465050659"
  },
  {
    "kind": "book",
    "title": "The Martian",
    "rank": 15,
    "sample": true,
    "id": "sample-book-15",
    "detail": "Andy Weir",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/11447888-M.jpg?default=false",
    "link": "https://openlibrary.org/works/OL17091839W"
  },
  {
    "kind": "book",
    "title": "Dune",
    "rank": 16,
    "sample": true,
    "id": "sample-book-16",
    "detail": "Frank Herbert",
    "sampleArtwork": "https://covers.openlibrary.org/b/id/11481354-M.jpg?default=false",
    "link": "https://openlibrary.org/works/OL893414W"
  },
  {
    "kind": "film",
    "title": "Interstellar",
    "rank": 1,
    "sample": true,
    "id": "sample-film-1",
    "detail": "2014",
    "sampleArtwork": "https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg",
    "link": "https://en.wikipedia.org/?curid=6009939"
  },
  {
    "kind": "film",
    "title": "The Shawshank Redemption",
    "rank": 2,
    "sample": true,
    "id": "sample-film-2",
    "detail": "1994",
    "sampleArtwork": "https://upload.wikimedia.org/wikipedia/en/8/81/ShawshankRedemptionMoviePoster.jpg",
    "link": "https://en.wikipedia.org/?curid=30625"
  },
  {
    "kind": "film",
    "title": "The Dark Knight",
    "rank": 3,
    "sample": true,
    "id": "sample-film-3",
    "detail": "2008",
    "sampleArtwork": "https://upload.wikimedia.org/wikipedia/en/1/1c/The_Dark_Knight_%282008_film%29.jpg",
    "link": "https://en.wikipedia.org/?curid=4276475"
  },
  {
    "kind": "film",
    "title": "Inception",
    "rank": 4,
    "sample": true,
    "id": "sample-film-4",
    "detail": "2010",
    "sampleArtwork": "https://upload.wikimedia.org/wikipedia/en/2/2e/Inception_%282010%29_theatrical_poster.jpg",
    "link": "https://en.wikipedia.org/?curid=23270459"
  },
  {
    "kind": "film",
    "title": "The Prestige",
    "rank": 5,
    "sample": true,
    "id": "sample-film-5",
    "detail": "2006",
    "sampleArtwork": "https://upload.wikimedia.org/wikipedia/en/d/d2/Prestige_poster.jpg",
    "link": "https://en.wikipedia.org/?curid=2809621"
  },
  {
    "kind": "film",
    "title": "The Social Network",
    "rank": 6,
    "sample": true,
    "id": "sample-film-6",
    "detail": "2010",
    "sampleArtwork": "https://upload.wikimedia.org/wikipedia/en/8/8c/The_Social_Network_film_poster.png",
    "link": "https://en.wikipedia.org/?curid=24319139"
  },
  {
    "kind": "film",
    "title": "Whiplash",
    "rank": 7,
    "sample": true,
    "id": "sample-film-7",
    "detail": "2014",
    "sampleArtwork": "https://upload.wikimedia.org/wikipedia/en/0/01/Whiplash_poster.jpg",
    "link": "https://en.wikipedia.org/?curid=41684727"
  },
  {
    "kind": "film",
    "title": "Arrival",
    "rank": 8,
    "sample": true,
    "id": "sample-film-8",
    "detail": "2016",
    "sampleArtwork": "https://upload.wikimedia.org/wikipedia/en/d/df/Arrival%2C_Movie_Poster.jpg",
    "link": "https://en.wikipedia.org/?curid=43991244"
  },
  {
    "kind": "film",
    "title": "The Grand Budapest Hotel",
    "rank": 9,
    "sample": true,
    "id": "sample-film-9",
    "detail": "2014",
    "sampleArtwork": "https://upload.wikimedia.org/wikipedia/en/1/1c/The_Grand_Budapest_Hotel.png",
    "link": "https://en.wikipedia.org/?curid=38041226"
  },
  {
    "kind": "film",
    "title": "The Secret Life of Walter Mitty",
    "rank": 10,
    "sample": true,
    "id": "sample-film-10",
    "detail": "2013",
    "sampleArtwork": "https://upload.wikimedia.org/wikipedia/en/f/f2/The_Secret_Life_of_Walter_Mitty_2013_poster.jpg",
    "link": "https://en.wikipedia.org/?curid=39246316"
  },
  {
    "kind": "series",
    "title": "Breaking Bad",
    "rank": 1,
    "sample": true,
    "id": "sample-series-1",
    "detail": "2008",
    "sampleArtwork": "https://static.tvmaze.com/uploads/images/medium_portrait/501/1253519.jpg",
    "link": "https://www.tvmaze.com/shows/169/breaking-bad"
  },
  {
    "kind": "series",
    "title": "Better Call Saul",
    "rank": 2,
    "sample": true,
    "id": "sample-series-2",
    "detail": "2015",
    "sampleArtwork": "https://static.tvmaze.com/uploads/images/medium_portrait/501/1253515.jpg",
    "link": "https://www.tvmaze.com/shows/618/better-call-saul"
  },
  {
    "kind": "series",
    "title": "Severance",
    "rank": 3,
    "sample": true,
    "id": "sample-series-3",
    "detail": "2022",
    "sampleArtwork": "https://static.tvmaze.com/uploads/images/medium_portrait/548/1371406.jpg",
    "link": "https://www.tvmaze.com/shows/44933/severance"
  },
  {
    "kind": "series",
    "title": "Mr. Robot",
    "rank": 4,
    "sample": true,
    "id": "sample-series-4",
    "detail": "2015",
    "sampleArtwork": "https://static.tvmaze.com/uploads/images/medium_portrait/211/528026.jpg",
    "link": "https://www.tvmaze.com/shows/1871/mr-robot"
  },
  {
    "kind": "series",
    "title": "Dark",
    "rank": 5,
    "sample": true,
    "id": "sample-series-5",
    "detail": "2017",
    "sampleArtwork": "https://static.tvmaze.com/uploads/images/medium_portrait/504/1262352.jpg",
    "link": "https://www.tvmaze.com/shows/17861/dark"
  },
  {
    "kind": "series",
    "title": "Chernobyl",
    "rank": 6,
    "sample": true,
    "id": "sample-series-6",
    "detail": "2019",
    "sampleArtwork": "https://static.tvmaze.com/uploads/images/medium_portrait/193/482599.jpg",
    "link": "https://www.tvmaze.com/shows/30770/chernobyl"
  },
  {
    "kind": "series",
    "title": "The Wire",
    "rank": 7,
    "sample": true,
    "id": "sample-series-7",
    "detail": "2002",
    "sampleArtwork": "https://static.tvmaze.com/uploads/images/medium_portrait/504/1260189.jpg",
    "link": "https://www.tvmaze.com/shows/179/the-wire"
  },
  {
    "kind": "series",
    "title": "The Bear",
    "rank": 8,
    "sample": true,
    "id": "sample-series-8",
    "detail": "2022",
    "sampleArtwork": "https://static.tvmaze.com/uploads/images/medium_portrait/629/1574642.jpg",
    "link": "https://www.tvmaze.com/shows/54198/the-bear"
  },
  {
    "kind": "series",
    "title": "Sherlock",
    "rank": 9,
    "sample": true,
    "id": "sample-series-9",
    "detail": "2010",
    "sampleArtwork": "https://static.tvmaze.com/uploads/images/medium_portrait/171/428042.jpg",
    "link": "https://www.tvmaze.com/shows/335/sherlock"
  },
  {
    "kind": "series",
    "title": "Black Mirror",
    "rank": 10,
    "sample": true,
    "id": "sample-series-10",
    "detail": "2011",
    "sampleArtwork": "https://static.tvmaze.com/uploads/images/medium_portrait/564/1411764.jpg",
    "link": "https://www.tvmaze.com/shows/305/black-mirror"
  }
];
