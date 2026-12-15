import Link from "next/link";
import { HiArrowLeft, HiArrowRight, HiArrowUpRight, HiOutlineFilm, HiOutlineTv } from "react-icons/hi2";
import { pickCatalogMatch } from "@/lib/after-hours/catalog";
import { urlFor } from "@/lib/sanity.image";
import type { ShelfEntry } from "./photo";
import { watchHref, watchPage, watchState, watchStates, type WatchView } from "./watchlist";
import styles from "./watchlist.module.css";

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
    ? urlFor(entry.cover).width(320).height(320).fit("crop").quality(75).url()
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
    releaseYear,
    entry.watchDate && !entry.sample && status !== "queued" ? entry.watchDate : undefined,
  ].filter(Boolean).join(" · ");
  const content = (
    <>
      <span className={styles.cover}>
        <Icon className={styles.placeholder} aria-hidden="true" />
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" width={320} height={320} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        )}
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
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}><HiOutlineFilm aria-hidden="true" /> SCREEN LOG</p>
          <h2 id="watchlist-title">Watchlist</h2>
        </div>
        <span className={styles.count}>{total} {total === 1 ? "title" : "titles"}</span>
      </header>
      <nav className={styles.toolbar} aria-label="Watchlist status">
        {filters.map(({ value, title }) => (
          <Link key={value} href={watchHref(value)} prefetch={false}
            aria-current={view.filter === value ? "true" : undefined}>{title}</Link>
        ))}
      </nav>
      {items.length ? (
        <ul className={styles.grid}>
          {items.map((entry) => <ScreenTile key={entry.id} entry={entry} />)}
        </ul>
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
      {items.some((item) => pickCatalogMatch(item.catalogMatch, item.kind)?.provider === "tmdb") &&
        <p className={styles.meta}>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>}
    </section>
  );
}
