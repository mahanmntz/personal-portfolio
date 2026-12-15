import type { IconType } from "react-icons";
import { HiArrowUpRight, HiOutlineBookOpen, HiOutlineFilm, HiOutlineMusicalNote, HiOutlineTv } from "react-icons/hi2";
import { FaSpotify } from "react-icons/fa";
import { urlFor } from "@/lib/sanity.image";
import type { ShelfEntry, ShelfKind } from "./photo";
import { spotifyArtwork, spotifyUrl } from "./spotify/links";
import styles from "./media.module.css";

export type ShelfDefinition = { id: string; title: string; caption: string; Icon: IconType; kinds: ShelfKind[]; tone: string };

const labels: Record<ShelfKind, string> = { playlist: "Playlist", film: "Film", series: "Series", book: "Book" };
const icons = { playlist: HiOutlineMusicalNote, film: HiOutlineFilm, series: HiOutlineTv, book: HiOutlineBookOpen };
const providers: Record<string, string> = { itunes: "Apple", tvmaze: "TVmaze", "open-library": "Open Library", tmdb: "TMDB" };

function httpsUrl(value?: string) {
  try {
    const url = new URL(value ?? "");
    if (url.protocol === "https:" && !url.port && !url.username && !url.password) return url;
  } catch { /* Invalid CMS value */ }
}

function catalogArtwork(entry: ShelfEntry) {
  const match = entry.catalogMatch;
  if (match?.kind !== entry.kind) return;
  const url = httpsUrl(match.artworkUrl);
  if (!url) return;
  const valid =
    (match.provider === "itunes" && url.hostname.endsWith(".mzstatic.com")) ||
    (match.provider === "tvmaze" && url.hostname === "static.tvmaze.com") ||
    (match.provider === "open-library" && url.hostname === "covers.openlibrary.org") ||
    (match.provider === "tmdb" && url.hostname === "image.tmdb.org");
  return valid ? url.href : undefined;
}

function MediaCard({ entry, index }: { entry: ShelfEntry; index: number }) {
  const matched = entry.catalogMatch?.kind === entry.kind ? entry.catalogMatch : undefined;
  const isPlaylist = entry.kind === "playlist";
  const spotify = isPlaylist ? spotifyUrl(entry.link, "playlist") : undefined;
  const preview = spotify && spotifyUrl(entry.spotifyMatch?.sourceUrl, "playlist") === spotify
    ? entry.spotifyMatch : undefined;
  const cover = entry.cover && /^image-[a-f0-9]+-\d+x\d+-[a-z0-9]+$/i.test(entry.cover)
    ? urlFor(entry.cover).width(480).quality(77).url()
    : catalogArtwork(entry) ?? spotifyArtwork(preview?.artworkUrl) ?? entry.sampleArtwork;
  const external = spotify || httpsUrl(entry.link)?.href || httpsUrl(matched?.sourceUrl)?.href;
  const Icon = icons[entry.kind];
  const title = preview?.title || entry.title;

  return (
    <li className={styles.card} data-kind={entry.kind}>
      <div className={styles.art}>
        <span className={styles.artIcon} aria-hidden="true"><Icon /></span>
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" width={480} height={isPlaylist ? 480 : 720} loading="lazy" decoding="async"
            referrerPolicy="no-referrer" />
        )}
        <span className={styles.tag}>{entry.sample ? "Sample" : labels[entry.kind]}</span>
      </div>
      <div className={styles.cardCopy}>
        <p className={styles.cardIndex}>{String(index + 1).padStart(2, "0")} / {spotify ? "Spotify" : labels[entry.kind]}</p>
        <h4>{external
          ? <a href={external} target="_blank" rel="noopener noreferrer">{title}<HiArrowUpRight aria-hidden="true" /></a>
          : title}</h4>
        {(entry.detail || matched?.metadata) && <p className={styles.credit}>{entry.detail || matched?.metadata}</p>}
        {entry.note && <p className={styles.note}>{entry.note}</p>}
        {!!matched && providers[matched.provider] && httpsUrl(matched.sourceUrl) && (
          <a href={httpsUrl(matched.sourceUrl)?.href} className={styles.source} target="_blank" rel="noopener noreferrer">
            {matched.provider === "tmdb" ? "Metadata from TMDB" : providers[matched.provider]} <HiArrowUpRight aria-hidden="true" />
          </a>
        )}
      </div>
    </li>
  );
}

export function MediaShelf({ shelf, entries, spotifyProfile }: {
  shelf: ShelfDefinition; entries: ShelfEntry[]; spotifyProfile?: string;
}) {
  const intro = shelf.tone === "vinyl" ? "Playlists for whatever the day sounds like."
    : shelf.tone === "film" ? "Films and series worth making time for."
      : "Books worth coming back to.";

  return (
    <section id={shelf.id} aria-labelledby={`${shelf.id}-title`} className={styles.shelf} data-tone={shelf.tone}>
      <header className={styles.header}>
        <div className={styles.intro}>
          <p className={styles.kicker}><shelf.Icon aria-hidden="true" /> {shelf.caption}</p>
          <h2 id={`${shelf.id}-title`}>{shelf.title}</h2>
          <p className={styles.description}>{intro}</p>
        </div>
        {spotifyProfile && <a href={spotifyProfile} className={styles.spotify} target="_blank" rel="noopener noreferrer">
          <FaSpotify aria-hidden="true" /> Spotify profile <HiArrowUpRight aria-hidden="true" />
        </a>}
      </header>
      {entries.length ? <div className={styles.collections} data-split={shelf.tone === "film" &&
        entries.some((item) => item.kind === "film") && entries.some((item) => item.kind === "series" )}>
        {shelf.kinds.map((kind) => {
        const picks = entries.filter((entry) => entry.kind === kind);
        if (!picks.length) return null;
        return (
          <div key={kind} className={styles.collection}>
            <h3 className={styles.collectionLabel}>{kind === "film" ? "Films" : kind === "series" ? "Series" :
              kind === "book" ? "Books" : "Playlists"} <span>{String(picks.length).padStart(2, "0")}</span></h3>
            <ul className={styles.grid} data-single={picks.length === 1}>
              {picks.map((entry, i) => <MediaCard key={entry.id} entry={entry} index={i} />)}
            </ul>
          </div>
        );
      })}</div> : <p className={styles.empty}>{spotifyProfile ? "Find my public playlists on Spotify." : "Nothing here yet."}</p>}
      {entries.some((item) => item.catalogMatch?.provider === "tmdb" && item.catalogMatch.kind === item.kind) && (
        <p className={styles.attribution}>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      )}
    </section>
  );
}
