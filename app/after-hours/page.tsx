import { sameOriginSanityImage } from "@/lib/sanity-thumbnail";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { groq } from "next-sanity";
import {
  HiOutlineBookOpen, HiOutlineCamera,
  HiOutlineFilm, HiOutlineMusicalNote,
} from "react-icons/hi2";
import { sanityFetch } from "@/lib/sanity.client";
import { urlFor } from "@/lib/sanity.image";
import PhotoGallery from "./PhotoGallery";
import { samplePhotos, samplePicks } from "./sample";
import type { GalleryPhoto, ShelfEntry } from "./photo";
import styles from "./gallery.module.css";
import { MediaShelf, type ShelfDefinition } from "./MediaShelf";
import Watchlist from "./Watchlist";
import SectionHeading from "./SectionHeading";
import RoomLinks from "./RoomLinks";
import { roomId, rooms, spotifyProfileUrl, type Room } from "./rooms";
import roomStyles from "./rooms.module.css";
import { parseWatchView, type WatchView } from "./watchlist";
import { spotifyUrl } from "./spotify/links";
import { publicPlaylists } from "./public-playlists";

const pageSize = 24;

const description = "Life outside the editor. Photos, playlists, films, series and books.";

export const metadata: Metadata = {
  title: "After Hours | Mahan Montazeri",
  description,
  alternates: { canonical: "/after-hours" },
  openGraph: { title: "After Hours | Mahan Montazeri", description, url: "/after-hours", images: "/og.png" },
};

const query = groq`{
  "settings": *[_id == "afterHoursSettings" && _type == "afterHoursSettings"][0]{hideSamplePhotos, hideSamplePicks, spotifyProfile, pinnedPlaylists},
  "photos": select($room == "gallery" => *[_type == "galleryPhoto" && defined(image.asset._ref)]
    | order(coalesce(takenOn, _createdAt) desc, _id asc) [$start...$end] {
      _id, title, alt, caption, takenOn, image{asset, crop, hotspot}
    }, []),
  "entries": select(count($kinds) > 0 => *[_type == "afterHoursEntry" && kind in $kinds && defined(title)]
    | order(coalesce(rank, 1001) asc, _createdAt desc, _id asc) {
      "id": _id, kind, title, detail, note, link, rank, pinned, watchStatus, watchDate, "createdAt": _createdAt, "cover": cover.asset._ref,
      catalogMatch{kind, provider, id, title, artworkUrl, sourceUrl, metadata},
      spotifyMatch{title, artworkUrl, sourceUrl}
    }, [])
}`;

type GalleryDocument = {
  _id: string;
  title?: string;
  alt?: string;
  caption?: string;
  takenOn?: string;
  image: { asset: { _ref: string } };
};

type AfterHoursData = {
  settings: { hideSamplePhotos?: boolean; hideSamplePicks?: boolean; spotifyProfile?: string; pinnedPlaylists?: string[] } | null;
  photos: GalleryDocument[];
  entries: ShelfEntry[];
};

const shelves: ShelfDefinition[] = [
  { id: "on-repeat", title: "On Repeat", caption: "02 / Music", Icon: HiOutlineMusicalNote, kinds: ["playlist"], tone: "vinyl" },
  { id: "watchlist", title: "Watchlist", caption: "03 / Screen log", Icon: HiOutlineFilm, kinds: ["film", "series"], tone: "film" },
  { id: "bookshelf", title: "Bookshelf", caption: "04 / Reading", Icon: HiOutlineBookOpen, kinds: ["book"], tone: "paper" },
];

function toPhoto(doc: GalleryDocument): GalleryPhoto | null {
  const width = Number(/^image-[a-z0-9]+-(\d+)x\d+-[a-z0-9]+$/i.exec(doc.image?.asset?._ref ?? "")?.[1]);
  if (!Number.isSafeInteger(width) || width < 1) return null;
  const title = doc.title?.trim() || "Untitled photograph";
  const widths = Array.from(new Set([192, 320, 480, 640, 960].map((w) => Math.min(w, width))));
  const thumbnail = (w: number) => sameOriginSanityImage(urlFor(doc.image).width(w).quality(72).url());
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
    thumbnail: thumbnail(Math.min(640, width)),
    sources: widths.map((w) => `${thumbnail(w)} ${w}w`).join(", "),
    full: sameOriginSanityImage(urlFor(doc.image).width(Math.min(1440, width)).height(1440).quality(83).url()),
  };
}

async function AfterHoursContent({ view, room, page }: { view: WatchView; room: Room; page: number }) {
  const shelf = shelves.find(({ id }) => id === room);
  const start = (page - 1) * pageSize;
  let data: AfterHoursData;
  try {
    data = await sanityFetch<AfterHoursData>({
      query, qParams: { room, kinds: shelf?.kinds ?? [], start, end: start + pageSize + 1 },
      tags: ["galleryPhoto", "afterHoursEntry", "afterHoursSettings"], timeoutMs: 4000,
    });
  } catch {
    if (shelf && room === "on-repeat") return <MediaShelf shelf={shelf} entries={[]} spotifyProfile={spotifyProfileUrl} />;
    return <div className={styles.empty} role="status">
      <p>This chapter is taking a moment.</p>
      <a href={room === "gallery" ? "/after-hours" : `/after-hours?room=${room}`}>Try again</a>
    </div>;
  }

  if (shelf) {
    const published = data.entries.filter((entry) => shelf.kinds.includes(entry.kind) && entry.title?.trim());
    const spotifyProfile = room === "on-repeat" ? spotifyUrl(data.settings?.spotifyProfile, "user") || spotifyProfileUrl : undefined;
    const defaultProfile = spotifyProfile === spotifyProfileUrl;
    const customUrls = new Set(published.map((entry) => spotifyUrl(entry.link, "playlist")));
    const entries = defaultProfile && !data.settings?.hideSamplePicks
      ? [...published, ...publicPlaylists.filter((entry) => !customUrls.has(spotifyUrl(entry.link, "playlist")))]
      : published.length || data.settings?.hideSamplePicks ? published
      : spotifyProfile ? [] : samplePicks.filter((entry) => shelf.kinds.includes(entry.kind));
    if (room === "watchlist") {
      const confirmed = samplePicks.find(({id}) => id === "owner-game-of-thrones")!;
      const existing = entries.find((entry) => entry.kind === "series" && entry.title.trim().toLowerCase() === "game of thrones");
      const ranked = { ...confirmed, ...existing, rank: 1, sample: false, link: confirmed.link };
      const others = entries.filter((entry) => entry.id !== existing?.id && entry.id !== confirmed.id)
        .map((entry) => entry.kind === "series" && entry.rank === 1 ? {...entry, rank: 2} : entry);
      return <Watchlist view={view} entries={[ranked, ...others]} />;
    }
    return <MediaShelf shelf={shelf} entries={entries} spotifyProfile={spotifyProfile} pinnedPlaylists={data.settings?.pinnedPlaylists?.map((value) => spotifyUrl(value, "playlist")).filter((value): value is string => !!value)} />;
  }

  const published = data.photos.slice(0, pageSize).map(toPhoto).filter((photo): photo is GalleryPhoto => photo !== null);
  const photos = published.length || data.settings?.hideSamplePhotos || page > 1 ? published : samplePhotos;
  return (
    <section id="gallery" className={styles.gallery} aria-labelledby="gallery-title">
      <SectionHeading id="gallery" title="Contact sheet" label="01 / Photography" Icon={HiOutlineCamera}
        aside={<span>{photos.length ? `Frames ${start + 1}–${start + photos.length}` : "No frames"}
          {photos.some((photo) => photo.sample) && " · Samples"}</span>} />
      {photos.length ? <PhotoGallery photos={photos} offset={start} /> : (
        <div className={styles.empty}><p>The first frames are on their way.</p></div>
      )}
      {(page > 1 || data.photos.length > pageSize) && <nav className={roomStyles.rollNav} aria-label="Photo rolls">
        {page > 1 && <Link prefetch={false} href={page === 2 ? "/after-hours#gallery" : `/after-hours?photoPage=${page - 1}#gallery`}>← Previous roll</Link>}
        {data.photos.length > pageSize && <Link prefetch={false} href={`/after-hours?photoPage=${page + 1}#gallery`}>Next roll →</Link>}
      </nav>}
    </section>
  );
}

function DiaryPlaceholder() {
  return <div className={styles.diaryPlaceholder} role="status"><span>Opening chapter…</span><div aria-hidden="true" /></div>;
}

export default async function AfterHours({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const room = roomId(params.room) ?? (params.watch || params.watchPage ? "watchlist" : "gallery");
  const chapter = rooms.find(({ id }) => id === room)!;
  const view = parseWatchView(params);
  const page = typeof params.photoPage === "string" && /^[1-9]\d{0,3}$/.test(params.photoPage) ? Number(params.photoPage) : 1;
  return (
    <main className={`${styles.page} ${roomStyles.archive}`} data-room={room}>
      <header className={roomStyles.masthead}>
        <div className={roomStyles.hero}>
          <div>
            <h1>After <em>Hours</em><span>.</span></h1>
          </div>
        </div>
      </header>
      <div className={roomStyles.desktop}>
        <aside className={roomStyles.sidebar}>
          <RoomLinks active={room} />
        </aside>
        <div className={roomStyles.window}>
          <div className={roomStyles.windowBar}>
            <div className={roomStyles.windowLights} aria-hidden="true"><i /><i /><i /></div>
            <span>{chapter.title.toLowerCase()} / {chapter.number}</span>
            <span aria-hidden="true" />
          </div>
          <div key={room} className={roomStyles.panel}>
            <Suspense key={`${room}-${view.filter}-${view.page}-${page}`} fallback={<DiaryPlaceholder />}>
              <AfterHoursContent room={room} view={view} page={page} />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  );
}
