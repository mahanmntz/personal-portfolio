/**
 * Next static export does not run the Next image optimizer. Ask the Sanity CDN
 * for a right-sized raster rendition without rewriting other providers or SVGs.
 */
export function sanityThumbnail(source: string, width: number): string {
  try {
    const url = new URL(source);
    if (
      url.origin !== "https://cdn.sanity.io" ||
      !url.pathname.startsWith("/images/") ||
      !/\.(?:jpe?g|png|webp|avif)$/i.test(url.pathname)
    ) {
      return source;
    }

    url.searchParams.set("w", String(width));
    url.searchParams.set("fit", "max");
    url.searchParams.set("auto", "format");
    url.searchParams.set("q", "80");
    return url.href;
  } catch {
    return source;
  }
}
