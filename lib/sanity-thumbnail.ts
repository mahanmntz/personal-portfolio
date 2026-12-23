// Same-origin renditions of already-public portfolio images, keyed by the exact asset path.
const localAssets: Record<string, string> = {
  "/images/jcqmv8tv/production/3aab68bede16f75a409540bca301daf9e6b97bc6-1024x1024.png": "/portfolio-speedconnect.webp",
  "/images/jcqmv8tv/production/f182e90a70291e77aae277279606a537838d4c94-960x960.png": "/portfolio-studo.webp",
  "/images/jcqmv8tv/production/c7115385b33fed649b51544459d4dc1a606b9a3d-1024x1024.png": "/portfolio-montify.webp",
  "/images/jcqmv8tv/production/32a4824e13c990e374ba9703dc8b936d808ca3a2-72x72.png": "/portfolio-varyasvc.webp",
  "/images/jcqmv8tv/production/43decaabd652269a26e9f2579d38d7fabde83262-640x640.png": "/portfolio-tebnegar.webp",
  "/images/jcqmv8tv/production/99bfb6ab13facd6b82a980e125be3673568b3fce-728x724.jpg": "/portfolio-e-commerce-admin-panel.webp",
  "/images/jcqmv8tv/production/e7a9010ed85a8979a3da662e2b4108825c3d5dab-503x439.png": "/portfolio-mahan-personal-portfolio.webp",
  "/images/jcqmv8tv/production/9465f869f2972dc7b3bb24ae586c96f874ebfe24-400x400.jpg": "/portfolio-profile.webp"
};

export function sameOriginSanityImage(source: string): string {
  try {
    const url = new URL(source);
    if (url.origin !== "https://cdn.sanity.io" || !/^\/images\/jcqmv8tv\/production\/[a-f0-9]{32,64}-\d{1,5}x\d{1,5}\.(?:jpg|jpeg|png|webp|avif)$/i.test(url.pathname)) return source;
    return "/api/sanity-image?src=" + encodeURIComponent(url.href);
  } catch { return source; }
}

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

    if (localAssets[url.pathname]) return localAssets[url.pathname];
    url.searchParams.set("w", String(width));
    url.searchParams.set("fit", "max");
    url.searchParams.set("auto", "format");
    url.searchParams.set("q", "80");
    return sameOriginSanityImage(url.href);
  } catch {
    return source;
  }
}
