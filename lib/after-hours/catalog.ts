export const catalogKinds = ["film", "series", "book"] as const;
export type CatalogKind = (typeof catalogKinds)[number];
export type CatalogProvider = "tmdb" | "wikipedia" | "itunes" | "tvmaze" | "open-library";
export type CatalogMatch = {
  kind: CatalogKind;
  provider: CatalogProvider;
  id: string;
  title: string;
  artworkUrl?: string;
  sourceUrl: string;
  metadata?: string;
};

export const catalogProviders: Record<CatalogProvider, string> = {
  tmdb: "TMDB",
  itunes: "Apple",
  wikipedia: "Wikipedia",
  tvmaze: "TVmaze",
  "open-library": "Open Library",
};

export function isCatalogKind(value: unknown): value is CatalogKind {
  return catalogKinds.some((kind) => kind === value);
}

function allowedUrl(value: unknown, matchesHost: (host: string) => boolean): string | undefined {
  if (typeof value !== "string") return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.port && !url.username && !url.password && matchesHost(url.hostname)) {
      return url.href;
    }
  } catch {
    // Incomplete or malformed data is not an artwork/link destination.
  }
}

export function catalogArtwork(provider: CatalogProvider, value: unknown): string | undefined {
  return allowedUrl(value, (host) => {
    switch (provider) {
      case "itunes": return host.endsWith(".mzstatic.com");
      case "wikipedia": return host === "upload.wikimedia.org" || host === "thumb.wikimedia.org";
      case "tvmaze": return host === "static.tvmaze.com";
      case "open-library": return host === "covers.openlibrary.org";
      case "tmdb": return host === "image.tmdb.org";
      default: return false;
    }
  });
}

export function catalogSource(provider: CatalogProvider, value: unknown): string | undefined {
  return allowedUrl(value, (host) => {
    switch (provider) {
      case "itunes": return host === "itunes.apple.com" || host === "tv.apple.com";
      case "wikipedia": return host === "en.wikipedia.org";
      case "tvmaze": return host === "www.tvmaze.com";
      case "open-library": return host === "openlibrary.org";
      case "tmdb": return host === "www.themoviedb.org";
      default: return false;
    }
  });
}

export function pickCatalogMatch(value: CatalogMatch | null | undefined, kind: unknown): CatalogMatch | undefined {
  if (!value || !isCatalogKind(kind) || value.kind !== kind || !Object.hasOwn(catalogProviders, value.provider)) return;
  const sourceUrl = catalogSource(value.provider, value.sourceUrl);
  if (!sourceUrl) return;
  return { ...value, sourceUrl, artworkUrl: catalogArtwork(value.provider, value.artworkUrl) };
}
