import { sameOriginSanityImage } from "@/lib/sanity-thumbnail";
import type { IconType } from "react-icons";
import { HiArrowUpRight, HiOutlineBookOpen, HiOutlineMusicalNote } from "react-icons/hi2";
import { FaSpotify } from "react-icons/fa";
import { catalogProviders, pickCatalogMatch } from "@/lib/after-hours/catalog";
import { urlFor } from "@/lib/sanity.image";
import type { ShelfEntry, ShelfKind } from "./photo";
import SectionHeading from "./SectionHeading";
import { spotifyArtwork, spotifyUrl } from "./spotify/links";
import styles from "./media.module.css";
import ListeningDesk, { type ListeningRecord } from "./ListeningDesk";
import BookLayout from "./BookLayout";
import Artwork from "./Artwork";
import BookCard from "./BookCard";

export type ShelfDefinition = { id: string; title: string; caption: string; Icon: IconType; kinds: ShelfKind[]; tone: string };

function httpsUrl(value?: string) {
  try {
    const url = new URL(value ?? "");
    if (url.protocol === "https:" && !url.port && !url.username && !url.password) return url.href;
  } catch { /* Invalid CMS value */ }
}

function MediaCard({ entry }: { entry: ShelfEntry }) {
  const matched = pickCatalogMatch(entry.catalogMatch, entry.kind);
  const isPlaylist = entry.kind === "playlist";
  const spotify = isPlaylist ? spotifyUrl(entry.link, "playlist") : undefined;
  const preview = spotify && spotifyUrl(entry.spotifyMatch?.sourceUrl, "playlist") === spotify
    ? entry.spotifyMatch : undefined;
  const cover = entry.cover && /^image-[a-f0-9]+-\d+x\d+-[a-z0-9]+$/i.test(entry.cover)
    ? sameOriginSanityImage(urlFor(entry.cover).width(400).quality(76).url())
    : matched?.artworkUrl ?? spotifyArtwork(preview?.artworkUrl) ?? entry.sampleArtwork;
  const external = spotify || httpsUrl(entry.link) || matched?.sourceUrl;
  const Icon = isPlaylist ? HiOutlineMusicalNote : HiOutlineBookOpen;
  const title = preview?.title || entry.title;
  const credit = entry.detail || matched?.metadata;
  const label = credit || (isPlaylist ? "Playlist" : "Book");
  if (entry.kind === "book") return <BookCard title={title} author={label} cover={cover} note={entry.note} external={external} />;

  return (
    <li className={styles.card} data-kind={entry.kind}>
      <div className={styles.art}>
        <span className={styles.artIcon} aria-hidden="true"><Icon /></span>
        {cover && (
          <Artwork key={cover} src={cover} alt="" width={400} height={isPlaylist ? 400 : 560} loading="lazy" decoding="async"
            referrerPolicy="no-referrer" />
        )}
        {entry.sample && isPlaylist && <span className={styles.tag}>Sample</span>}
      </div>
      <div className={styles.copy}>
        <h3>{external
          ? <a href={external} target="_blank" rel="noopener noreferrer">{title}<HiArrowUpRight aria-hidden="true" /></a>
          : title}</h3>
        <p>{label}</p>
        {entry.note && <p className={styles.note}>{entry.note}</p>}
        {matched?.sourceUrl && matched.sourceUrl !== external && (
          <a href={matched.sourceUrl} className={styles.source} target="_blank" rel="noopener noreferrer">
            {catalogProviders[matched.provider]} <HiArrowUpRight aria-hidden="true" />
          </a>
        )}
      </div>
    </li>
  );
}

export function MediaShelf({ shelf, entries, spotifyProfile, pinnedPlaylists = [] }: {
  shelf: ShelfDefinition; entries: ShelfEntry[]; spotifyProfile?: string; pinnedPlaylists?: string[];
}) {
  const isPlaylist = shelf.tone === "vinyl";
  const records: ListeningRecord[] = isPlaylist ? entries.flatMap((entry) => {
    const url = spotifyUrl(entry.link, "playlist");
    if (!url) return [];
    const matched = spotifyUrl(entry.spotifyMatch?.sourceUrl, "playlist") === url ? entry.spotifyMatch : undefined;
    const cover = entry.cover && /^image-[a-f0-9]+-\d+x\d+-[a-z0-9]+$/i.test(entry.cover)
      ? sameOriginSanityImage(urlFor(entry.cover).width(320).quality(72).url()) : spotifyArtwork(matched?.artworkUrl) ?? entry.sampleArtwork;
    return [{ id: entry.id, pinned: entry.pinned === true || pinnedPlaylists.includes(url), title: `${matched?.title || entry.title}${entry.sample ? " (sample)" : ""}`, cover, url, detail: entry.detail, note: entry.note }];
  }).sort((a, b) => Number(b.pinned) - Number(a.pinned)) : [];
  const recordIds = new Set(records.map(({ id }) => id));
  const otherEntries = isPlaylist ? entries.filter((entry) => !recordIds.has(entry.id)) : entries;
  const cards = otherEntries.map((entry) => <MediaCard key={entry.id} entry={entry} />);
  return (
    <section id={shelf.id} aria-labelledby={`${shelf.id}-title`} className={styles.shelf} data-tone={shelf.tone}>
      <SectionHeading id={shelf.id} title={shelf.title} label={shelf.caption} Icon={shelf.Icon} aside={
        <>
          <span>{entries.length} {isPlaylist ? (entries.length === 1 ? "playlist" : "playlists") : (entries.length === 1 ? "book" : "books")}</span>
          {spotifyProfile && <a href={spotifyProfile} className={styles.spotify} target="_blank" rel="noopener noreferrer">
            <FaSpotify aria-hidden="true" /> Spotify profile <HiArrowUpRight aria-hidden="true" />
          </a>}
        </>
      } />
      {records.length > 0 && <ListeningDesk key={records.map(({ id }) => id).join(",")} records={records} />}
      {otherEntries.length > 0 && (shelf.tone === "paper" ? <BookLayout hasSamples={otherEntries.some((entry) => entry.sample)}>{cards}</BookLayout> : <ul className={styles.grid}>{cards}</ul>)}
      {!entries.length && <p className={styles.empty}>{spotifyProfile ? "Find my public playlists on Spotify." : "Nothing here yet."}</p>}
    </section>
  );
}
