import { NextResponse } from "next/server";
import { spotifyArtwork, spotifyUrl } from "@/app/after-hours/spotify/links";

export async function GET(request: Request) {
  const sourceUrl = spotifyUrl(new URL(request.url).searchParams.get("url") ?? undefined, "playlist");
  if (!sourceUrl) return NextResponse.json({ error: "Enter an open.spotify.com playlist link." }, { status: 400 });
  const endpoint = new URL("https://open.spotify.com/oembed");
  endpoint.searchParams.set("url", sourceUrl);
  try {
    const result = await fetch(endpoint, { redirect: "error", signal: AbortSignal.timeout(4500), next: { revalidate: 86400 } });
    if (result.status === 404) return NextResponse.json({ error: "No public preview found for this playlist." }, { status: 404 });
    if (!result.ok) throw new Error("Spotify preview unavailable");
    const data = await result.json();
    if (typeof data.title !== "string" || !data.title.trim()) throw new Error("Missing title");
    return NextResponse.json({
      sourceUrl, title: data.title.trim().slice(0, 100),
      artworkUrl: typeof data.thumbnail_url === "string" ? spotifyArtwork(data.thumbnail_url) : undefined,
    });
  } catch {
    return NextResponse.json({ error: "Spotify preview is unavailable. You can still enter the title and artwork manually." }, { status: 502 });
  }
}
