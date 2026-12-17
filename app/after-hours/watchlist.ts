import type { ShelfEntry } from "./photo";

export const watchStates = [
  { value: "watching", title: "Watching" },
  { value: "watched", title: "Watched" },
  { value: "queued", title: "To watch" },
] as const;

type WatchState = (typeof watchStates)[number]["value"];
export type WatchFilter = WatchState | "all";
export type WatchView = { filter: WatchFilter; page: number };
export const WATCH_PAGE_SIZE = 32;

export function watchState(value: unknown): WatchState | undefined {
  return watchStates.find((state) => state.value === value)?.value;
}

export function parseWatchView(params: Record<string, string | string[] | undefined>): WatchView {
  const raw = params.watchPage;
  return {
    filter: watchState(params.watch) ?? "all",
    page: typeof raw === "string" && /^[1-9]\d{0,5}$/.test(raw) ? Number(raw) : 1,
  };
}

const timestamp = (date?: string) => date ? (Date.parse(date) || 0) : 0;

export function watchPage(entries: ShelfEntry[], view: WatchView) {
  const matches = entries
    .filter((entry) => (entry.kind === "film" || entry.kind === "series") && entry.title?.trim())
    .sort((a, b) => (a.rank ?? 1001) - (b.rank ?? 1001)
      || (timestamp(b.watchStatus === "queued" ? b.createdAt : b.watchDate) || timestamp(b.createdAt))
        - (timestamp(a.watchStatus === "queued" ? a.createdAt : a.watchDate) || timestamp(a.createdAt))
      || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const subset = view.filter === "all" ? matches : matches.filter((item) => item.watchStatus === view.filter);
  const pages = Math.max(1, Math.ceil(subset.length / WATCH_PAGE_SIZE));
  const current = Math.min(view.page, pages);
  const start = (current - 1) * WATCH_PAGE_SIZE;
  return {
    total: matches.length,
    count: subset.length,
    current,
    pages,
    start,
    items: subset.slice(start, start + WATCH_PAGE_SIZE),
  };
}

export function watchHref(filter: WatchFilter, page = 1) {
  const q = new URLSearchParams({ room: "watchlist" });
  if (filter !== "all") q.set("watch", filter);
  if (page > 1) q.set("watchPage", String(page));
  return "/after-hours?" + q.toString() + "#watchlist";
}
