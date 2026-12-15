import { NextRequest, NextResponse } from "next/server";
import { catalogArtwork, catalogSource, isCatalogKind, type CatalogKind, type CatalogMatch, type CatalogProvider } from "@/lib/after-hours/catalog";

const MAX_RESULTS = 8;
const LIMIT = 10;
type Item = Record<string, unknown>;

function item(value: unknown): Item {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Item : {};
}
function strings(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}
function array(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
function numberId(value: unknown): string {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? String(value) : "";
}
function year(value: unknown): string {
  return strings(value).match(/^\d{4}(?=-|$)/)?.[0] ?? "";
}
function make(
  kind: CatalogKind, provider: CatalogProvider, id: string, titleValue: unknown,
  source: unknown, art: unknown, detail: string,
): CatalogMatch[] {
  const title = strings(titleValue).slice(0, 100);
  const sourceUrl = catalogSource(provider, source);
  if (!id || !title || !sourceUrl) return [];
  return [{ kind, provider, id, title, sourceUrl, artworkUrl: catalogArtwork(provider, art), metadata: detail.slice(0, 100) || undefined }];
}

async function get(url: URL, headers?: Record<string, string>): Promise<unknown> {
  const response = await fetch(url, {
    headers: { Accept: "application/json", ...headers },
    next: { revalidate: 900 },
    signal: AbortSignal.timeout(4500),
    redirect: "error",
  });
  if (!response.ok) throw new Error("Catalog unavailable");
  return response.json();
}

async function tmdb(kind: "film" | "series", title: string, token: string) {
  const type = kind === "film" ? "movie" : "tv";
  const url = new URL("https://api.themoviedb.org/3/search/" + type);
  url.search = new URLSearchParams({ query: title, include_adult: "false", language: "en-US" }).toString();
  const response = item(await get(url, { Authorization: "Bearer " + token }));
  return array(response.results).slice(0, LIMIT).flatMap((result) => {
    const row = item(result);
    const id = numberId(row.id);
    const poster = strings(row.poster_path);
    return make(kind, "tmdb", id, row.title ?? row.name, "https://www.themoviedb.org/" + type + "/" + id,
      /^\/[\w-]+\.(jpg|png|webp)$/i.test(poster) ? "https://image.tmdb.org/t/p/w342" + poster : undefined,
      year(row.release_date ?? row.first_air_date));
  });
}

async function appleMovies(title: string) {
  const url = new URL("https://itunes.apple.com/search");
  url.search = new URLSearchParams({ term: title, media: "movie", entity: "movie", country: "US", limit: String(LIMIT) }).toString();
  const response = item(await get(url));
  return array(response.results).slice(0, LIMIT).flatMap((result) => {
    const row = item(result);
    if (row.kind !== "feature-movie") return [];
    const art = strings(row.artworkUrl100).replace(/^http:/, "https:");
    const source = strings(row.trackViewUrl).replace(/^http:/, "https:");
    return make("film", "itunes", numberId(row.trackId), row.trackName, source,
      art.replace(/\/100x100([a-z]*)(-\d+)?\.(jpg|png)(?=$|\?)/i, "/400x400$1$2.$3"),
      [year(row.releaseDate), strings(row.artistName)].filter(Boolean).join(" · "));
  });
}

async function wikipediaFilms(title: string) {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query", generator: "search", gsrsearch: "intitle:" + title,
    gsrnamespace: "0", gsrlimit: String(LIMIT), prop: "pageimages|description",
    pithumbsize: "320", pilicense: "any", formatversion: "2", format: "json",
  }).toString();
  const response = item(await get(url, { "User-Agent": "MahanPortfolioCatalog/1.0 (https://mahanmontazeri.ir)" }));
  if (response.error) throw new Error("Wikipedia lookup unavailable");
  return array(item(response.query).pages).slice(0, LIMIT).flatMap((result) => {
    const row = item(result);
    const description = strings(row.description);
    const id = numberId(row.pageid);
    const name = strings(row.title).replace(/ \(\d{4} film\)$| \(film\)$/i, "");
    // Separate films from soundtracks, franchises, lists and similarly named TV episodes.
    if (!/^\d{4}\s+[^.]{0,70}\bfilm(?:$|\s+(?:by|directed|starring|based))/i.test(description)) return [];
    return make("film", "wikipedia", id, name, "https://en.wikipedia.org/?curid=" + id,
      item(row.thumbnail).source, description);
  });
}

async function television(title: string) {
  const url = new URL("https://api.tvmaze.com/search/shows");
  url.searchParams.set("q", title);
  return array(await get(url)).slice(0, LIMIT).flatMap((result) => {
    const row = item(item(result).show);
    const image = item(row.image);
    return make("series", "tvmaze", numberId(row.id), row.name, row.url, image.medium ?? image.original,
      [year(row.premiered), strings(item(row.network).name ?? item(row.webChannel).name)].filter(Boolean).join(" · "));
  });
}

async function books(title: string) {
  const url = new URL("https://openlibrary.org/search.json");
  url.search = new URLSearchParams({ q: title, limit: String(LIMIT), fields: "key,title,author_name,first_publish_year,cover_i" }).toString();
  const response = item(await get(url));
  return array(response.docs).slice(0, LIMIT).flatMap((result) => {
    const row = item(result);
    const key = strings(row.key);
    const id = key.match(/^\/?works\/(OL\d+W)$/)?.[1] ?? "";
    const cover = numberId(row.cover_i);
    return make("book", "open-library", id, row.title, "https://openlibrary.org/works/" + id,
      cover ? "https://covers.openlibrary.org/b/id/" + cover + "-M.jpg?default=false" : undefined,
      [array(row.author_name).slice(0, 2).map(strings).filter(Boolean).join(", "), numberId(row.first_publish_year)].filter(Boolean).join(" · "));
  });
}

async function lookup(kind: CatalogKind, title: string) {
  if (kind === "book") return books(title);
  const token = process.env.TMDB_READ_ACCESS_TOKEN?.trim();
  const primary = token ? await tmdb(kind, title, token).catch(() => []) : [];
  if (primary.some((result) => result.artworkUrl)) return primary;
  if (kind === "film") {
    const sources = await Promise.allSettled([wikipediaFilms(title), appleMovies(title)]);
    const results = sources.flatMap((source) => source.status === "fulfilled" ? source.value : []);
    if (!results.length && !primary.length && sources.every((source) => source.status === "rejected")) {
      throw new Error("Film catalogs unavailable");
    }
    // Prefer a result with artwork, then keep the provider's own relevance order.
    return [...results, ...primary].sort((a, b) => Number(!!b.artworkUrl) - Number(!!a.artworkUrl));
  }
  try {
    const fallback = await (television(title));
    return fallback.length ? fallback : primary;
  } catch (error) {
    if (primary.length) return primary;
    throw error;
  }
}

export async function POST(request: NextRequest) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "Cross-site lookup is not allowed." }, { status: 403 });
  }
  const kind = request.nextUrl.searchParams.get("kind");
  const query = request.nextUrl.searchParams.get("q")?.trim().replace(/\s+/g, " ") ?? "";
  if (!isCatalogKind(kind) || query.length < 2 || query.length > 100 || query.split("").some((ch) => ch.charCodeAt(0) < 32 || (ch.charCodeAt(0) >= 127 && ch.charCodeAt(0) <= 159))) {
    return NextResponse.json({ error: "Choose a type and enter a title between 2 and 100 characters." }, { status: 400 });
  }
  try {
    const matches = await lookup(kind, query);
    return NextResponse.json({ results: matches.slice(0, MAX_RESULTS) });
  } catch {
    return NextResponse.json({ error: "The catalog is temporarily unavailable. Retry, or enter the details manually." }, { status: 502 });
  }
}
