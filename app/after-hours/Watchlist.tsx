import Link from "next/link";
import { HiArrowLeft, HiArrowRight, HiArrowUpRight, HiOutlineFilm, HiOutlineTv } from "react-icons/hi2";
import { pickCatalogMatch } from "@/lib/after-hours/catalog";
import { urlFor } from "@/lib/sanity.image";
import type { ShelfEntry } from "./photo";
import { watchHref, watchPage, watchState, watchStates, type WatchView } from "./watchlist";
import styles from "./watchlist.module.css";
import SectionHeading from "./SectionHeading";
import Artwork from "./Artwork";

function https(value?: string) {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" && !url.port && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function ScreenTile({ entry }: { entry: ShelfEntry }) {
  const match = pickCatalogMatch(entry.catalogMatch, entry.kind);
  const cover = entry.cover && /^image-[a-f0-9]+-\d+x\d+-[a-z0-9]+$/i.test(entry.cover)
    ? urlFor(entry.cover).width(240).height(360).fit("crop").quality(75).url()
    : match?.artworkUrl ?? entry.sampleArtwork;
  const href = https(entry.link) ?? match?.sourceUrl;
  const isSeries = entry.kind === "series";
  const kind = isSeries ? "Series" : "Film";
  const Icon = isSeries ? HiOutlineTv : HiOutlineFilm;
  const status = watchState(entry.watchStatus);
  const pill = entry.sample ? "Sample" : watchStates.find(({ value }) => value === status)?.title;
  const releaseYear = match?.metadata?.match(/\b(?:19|20)\d{2}\b/)?.[0];
  const label = [
    kind,
    releaseYear || entry.detail?.match(/\b(?:19|20)\d{2}\b/)?.[0],
    entry.watchDate && !entry.sample && status !== "queued" ? entry.watchDate : undefined,
  ].filter(Boolean).join(" · ");
  const content = (
    <>
      <span className={styles.cover}>
        <Icon className={styles.placeholder} aria-hidden="true" />
        {cover && (
          <Artwork key={cover} src={cover} alt="" width={240} height={360} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        )}
        {entry.rank && entry.rank <= 10 && <span className={styles.rank} aria-label={`Rank ${entry.rank}`}>#{String(entry.rank).padStart(2, "0")}</span>}
        {pill && <span className={styles.badge} data-state={status}>{pill}</span>}
      </span>
      <span className={styles.title}><span className={styles.titleText} title={entry.title}>{entry.title}</span>
        {href && <HiArrowUpRight aria-hidden="true" />}
      </span>
      <span className={styles.meta}>{label}</span>
    </>
  );
  return (
    <li className={styles.item}>
      {href ? <a href={href} target="_blank" rel="noopener noreferrer" className={styles.card}>{content}</a>
        : <div className={styles.card}>{content}</div>}
    </li>
  );
}

export default function Watchlist({ entries, view }: { entries: ShelfEntry[]; view: WatchView }) {
  const { total, count, current, pages, start, items } = watchPage(entries, view);
  const filters = [{ title: "All", value: "all" as const }, ...watchStates];
  return (
    <section id="watchlist" aria-labelledby="watchlist-title" className={styles.section}>
      <SectionHeading id="watchlist" title="Watchlist" label="03 / Screen log" Icon={HiOutlineFilm}
        aside={<span>{total} {total === 1 ? "title" : "titles"}</span>} />
      <nav className={styles.toolbar} aria-label="Watchlist status">
        {filters.map(({ value, title }) => (
          <Link key={value} href={watchHref(value)} prefetch={false}
            aria-current={view.filter === value ? "true" : undefined}>{title}</Link>
        ))}
      </nav>
      {items.length ? (
        (["film", "series"] as const).map((kind) => {
          const group = items.filter((entry) => entry.kind === kind);
          if (!group.length) return null;
          return <div key={kind} className={styles.collection}>
            <div className={styles.collectionHeading}><h3>{kind === "film" ? "Films" : "Series"}</h3><span>{group.some((entry) => entry.sample) ? "Curated sample ranking" : "Screen archive"}</span></div>
            <ul className={styles.grid}>{group.map((entry) => <ScreenTile key={entry.id} entry={entry} />)}</ul>
          </div>;
        })
      ) : <p className={styles.empty}>{total ? "Nothing in this list yet." : "No films or series logged yet."}</p>}
      {pages > 1 && (
        <nav aria-label="Watchlist pages" className={styles.pagination}>
          <span>{start + 1}–{start + items.length} of {count}</span>
          <div>
            {current > 1 && <Link href={watchHref(view.filter, current - 1)} prefetch={false}>
              <HiArrowLeft aria-hidden="true" /> Previous
            </Link>}
            {current < pages && <Link href={watchHref(view.filter, current + 1)} prefetch={false}>
              Next <HiArrowRight aria-hidden="true" />
            </Link>}
          </div>
        </nav>
      )}
      {items.some((item) => item.sample) && <p className={styles.meta}>Example rankings only · Film artwork via Wikipedia, series artwork via TVmaze.</p>}
      {items.some((item) => pickCatalogMatch(item.catalogMatch, item.kind)?.provider === "tmdb") &&
        <p className={styles.meta}>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>}
    </section>
  );
}
