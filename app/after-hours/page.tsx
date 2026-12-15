import { Suspense } from "react";
import type { Metadata } from "next";
import { groq } from "next-sanity";
import {
  HiArrowDown, HiArrowUpRight, HiOutlineBookOpen, HiOutlineCamera,
  HiOutlineFilm, HiOutlineMusicalNote,
} from "react-icons/hi2";
import { sanityFetch } from "@/lib/sanity.client";
import { urlFor } from "@/lib/sanity.image";
import PhotoGallery from "./PhotoGallery";
import { samplePhotos, samplePicks } from "./sample";
import type { GalleryPhoto, ShelfEntry, ShelfKind } from "./photo";
import styles from "./gallery.module.css";

const description = "Life outside the editor. Photos, playlists, films, series and books.";

export const metadata: Metadata = {
  title: "After Hours | Mahan Montazeri",
  description,
  alternates: { canonical: "/after-hours" },
  openGraph: { title: "After Hours | Mahan Montazeri", description, url: "/after-hours", images: "/og.png" },
};

const query = groq`{
  "settings": *[_id == "afterHoursSettings" && _type == "afterHoursSettings"][0]{hideSamplePhotos, hideSamplePicks},
  "photos": *[_type == "galleryPhoto" && defined(image.asset->metadata.dimensions.width)]
    | order(coalesce(takenOn, _createdAt) desc, _id asc) {
      _id, title, alt, caption, takenOn, image,
      "width": image.asset->metadata.dimensions.width
    },
  "entries": *[_type == "afterHoursEntry" && kind in ["playlist","film","series","book"] && defined(title)]
    | order(coalesce(rank, 1001) asc, _createdAt desc, _id asc) {
      "id": _id, kind, title, detail, note, link, "cover": cover.asset._ref
    }
}`;

type GalleryDocument = {
  _id: string;
  title?: string;
  alt?: string;
  caption?: string;
  takenOn?: string;
  image: { asset: { _ref: string } };
  width: number;
};

type AfterHoursData = {
  settings: { hideSamplePhotos?: boolean; hideSamplePicks?: boolean } | null;
  photos: GalleryDocument[];
  entries: ShelfEntry[];
};

type ShelfDefinition = { id: string; title: string; caption: string; Icon: typeof HiOutlineCamera; kinds: ShelfKind[]; tone: string };

const shelves: ShelfDefinition[] = [
  { id: "on-repeat", title: "On Repeat", caption: "Playlists", Icon: HiOutlineMusicalNote, kinds: ["playlist"], tone: "vinyl" },
  { id: "watchlist", title: "Watchlist", caption: "Films & series", Icon: HiOutlineFilm, kinds: ["film", "series"], tone: "film" },
  { id: "bookshelf", title: "Bookshelf", caption: "Books", Icon: HiOutlineBookOpen, kinds: ["book"], tone: "paper" },
];

const kindLabels: Record<ShelfKind, string> = { playlist: "Playlist", film: "Film", series: "Series", book: "Book" };

function toPhoto(doc: GalleryDocument): GalleryPhoto | null {
  if (!Number.isFinite(doc.width) || doc.width < 1) return null;
  const title = doc.title?.trim() || "Untitled photograph";
  const widths = Array.from(new Set([320, 640, 960].map((w) => Math.min(w, doc.width))));
  const thumbnail = (w: number) => urlFor(doc.image).width(w).quality(77).url();
  const takenOn = doc.takenOn ? new Date(`${doc.takenOn}T00:00:00Z`) : null;

  return {
    id: doc._id,
    title,
    alt: doc.alt?.trim() || title,
    caption: doc.caption?.trim(),
    date: takenOn && Number.isFinite(takenOn.getTime())
      ? new Intl.DateTimeFormat("en", {
          year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
        }).format(takenOn)
      : undefined,
    thumbnail: thumbnail(Math.min(640, doc.width)),
    sources: widths.map((w) => `${thumbnail(w)} ${w}w`).join(", "),
    full: urlFor(doc.image).width(Math.min(1440, doc.width)).height(1440).quality(84).url(),
  };
}

function trustedLink(value?: string): string | undefined {
  try {
    if (!value) return;
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch {
    // Ignore incomplete or unsupported links rather than rendering them.
  }
}

function Shelf({ shelf, entries }: { shelf: ShelfDefinition; entries: ShelfEntry[] }) {
  return (
    <section id={shelf.id} aria-labelledby={`${shelf.id}-title`} className={styles.shelf} data-tone={shelf.tone}>
      <header className={styles.shelfTop}>
        <span className={styles.shelfIcon}><shelf.Icon aria-hidden="true" /></span>
        <div>
          <p>{shelf.caption}</p>
          <h2 id={`${shelf.id}-title`}>{shelf.title}</h2>
        </div>
      </header>
      {entries.length ? (
        <ul className={styles.shelfList}>
          {entries.map((entry) => {
            const url = trustedLink(entry.link);
            const cover = entry.cover && /^image-[a-f0-9]+-\d+x\d+-[a-z0-9]+$/i.test(entry.cover)
              ? urlFor(entry.cover).width(144).height(144).fit("crop").quality(76).url()
              : undefined;
            const content = (
              <>
                {cover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cover} alt="" width={48} height={48} loading="lazy" decoding="async" className={styles.cover} />
                )}
                <div className={styles.shelfText}>
                  <div className={styles.pickMeta}>{kindLabels[entry.kind]}{entry.sample && " · Sample"}</div>
                  <h3>{entry.title}</h3>
                  {entry.detail && <p>{entry.detail}</p>}
                  {entry.note && <p className={styles.pickNote}>{entry.note}</p>}
                </div>
                {url && <HiArrowUpRight className={styles.pickArrow} aria-hidden="true" />}
              </>
            );
            return (
              <li key={entry.id}>
                {url ? <a href={url} className={styles.pick} target="_blank" rel="noopener noreferrer">{content}</a> :
                  <div className={styles.pick}>{content}</div>}
              </li>
            );
          })}
        </ul>
      ) : <p className={styles.shelfEmpty}>Nothing on this shelf yet.</p>}
    </section>
  );
}

async function AfterHoursContent() {
  let data: AfterHoursData;
  try {
    data = await sanityFetch<AfterHoursData>({ query, tags: ["galleryPhoto", "afterHoursEntry", "afterHoursSettings"] });
  } catch {
    return (
      <div className={styles.empty} role="status">
        <p>The diary is temporarily unavailable.</p>
        <a href="/after-hours">Reload After Hours</a>
      </div>
    );
  }

  const publishedPhotos = data.photos.map(toPhoto).filter((photo): photo is GalleryPhoto => photo !== null);
  const photos = publishedPhotos.length || data.settings?.hideSamplePhotos ? publishedPhotos : samplePhotos;
  const showingSamples = photos.some((photo) => photo.sample);

  return (
    <>
      <section id="gallery" className={styles.gallery} aria-labelledby="gallery-title">
        <div className={styles.sectionLine}>
          <h2 id="gallery-title"><HiOutlineCamera aria-hidden="true" /> Gallery</h2>
          <span>
            {String(photos.length).padStart(2, "0")} {photos.length === 1 ? "FRAME" : "FRAMES"}
            {showingSamples && " · SAMPLE"}
          </span>
        </div>
        {photos.length ? <PhotoGallery photos={photos} /> : (
          <div className={styles.empty}>
            <div className={styles.focusFrame} aria-hidden="true"><i /><i /><i /><i /><HiOutlineCamera /></div>
            <p>The first frames are on their way.</p>
            <span>Check back for new photographs.</span>
          </div>
        )}
      </section>

      <div className={styles.shelves}>
        {shelves.map((shelf) => {
          const published = data.entries.filter((entry) => shelf.kinds.includes(entry.kind) && entry.title.trim());
          const entries = published.length || data.settings?.hideSamplePicks
            ? published : samplePicks.filter((entry) => shelf.kinds.includes(entry.kind));
          return <Shelf key={shelf.id} shelf={shelf} entries={entries} />;
        })}
      </div>
    </>
  );
}

function DiaryPlaceholder() {
  return (
    <div className={styles.diaryPlaceholder} role="status">
      <span>Loading the diary…</span>
      <div aria-hidden="true" />
    </div>
  );
}

export default function AfterHours() {
  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <div className={styles.eyebrow}><span /> The personal index</div>
        <h1>After Hours<span>.</span></h1>
        <p>Life outside the editor. The things I see, listen to, watch and read.</p>
        <div className={styles.issue} aria-hidden="true"><span>OFFLINE NOTES</span><strong>01<span> / </span>04</strong></div>
      </header>
      <nav aria-label="After Hours sections" className={styles.jumps}>
        <a href="#gallery"><HiOutlineCamera aria-hidden="true" /> Gallery <HiArrowDown aria-hidden="true" /></a>
        {shelves.map(({ id, title, Icon }) => (
          <a key={id} href={`#${id}`}><Icon aria-hidden="true" /> {title} <HiArrowDown aria-hidden="true" /></a>
        ))}
      </nav>

      <Suspense fallback={<DiaryPlaceholder />}><AfterHoursContent /></Suspense>
    </main>
  );
}
