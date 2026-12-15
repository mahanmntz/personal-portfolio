export function spotifyUrl(value: string | undefined, type: "user" | "playlist"): string | undefined {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.origin !== "https://open.spotify.com" || url.username || url.password) return;
    const path = url.pathname.replace(/^\/intl-[a-z-]+\//i, "/").replace(/\/$/, "");
    if (type === "user" ? !/^\/user\/[\w.-]{1,100}$/.test(path) : !/^\/playlist\/[A-Za-z0-9]{22}$/.test(path)) return;
    return url.origin + path;
  } catch {
    return undefined;
  }
}

export function spotifyArtwork(value?: string): string | undefined {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.port && !url.username && !url.password &&
        ["i.scdn.co", "mosaic.scdn.co", "image-cdn-ak.spotifycdn.com", "image-cdn-fa.spotifycdn.com"].includes(url.hostname)) return url.href;
  } catch {
    return undefined;
  }
}
