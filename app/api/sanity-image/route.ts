import { NextRequest, NextResponse } from "next/server";

// Only public raster assets in this site's own dataset. No arbitrary URL proxy.
const assetPath = /^\/images\/jcqmv8tv\/production\/[a-f0-9]{32,64}-\d{1,5}x\d{1,5}\.(?:jpg|jpeg|png|webp|avif)$/i;
const limit = 8 * 1024 * 1024;
const invalid = () => NextResponse.json({error:"Invalid image"}, {status:400});

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("src");
  if (!raw || raw.length > 700) return invalid();
  let src: URL;
  try { src = new URL(raw); } catch { return invalid(); }
  if (src.origin !== "https://cdn.sanity.io" || src.username || src.password || !assetPath.test(src.pathname) || src.hash) return invalid();
  const url = new URL(src.pathname, "https://cdn.sanity.io");
  // Normalize bounded transformation parameters and always request a compressed raster.
  const allowed: Record<string, RegExp> = {w:/^\d{1,4}$/,h:/^\d{1,4}$/,q:/^\d{1,2}$/,blur:/^\d{1,2}$/,fit:/^(max|crop|fill|clip|min|scale)$/,crop:/^(center|top|bottom|left|right|focalpoint)$/,rect:/^\d{1,5},\d{1,5},\d{1,5},\d{1,5}$/,"fp-x":/^(0(?:\.\d{1,6})?|1(?:\.0{1,6})?)$/,"fp-y":/^(0(?:\.\d{1,6})?|1(?:\.0{1,6})?)$/};
  for (const [k,v] of Array.from(src.searchParams.entries())) {
    if (k === "auto" || k === "fm") continue;
    if (!allowed[k]?.test(v) || url.searchParams.has(k)) return invalid();
    if ((k === "w" || k === "h") && (Number(v)<1 || Number(v)>1920)) return invalid();
    if (k === "q" && (Number(v)<1 || Number(v)>90)) return invalid();
    url.searchParams.set(k,v);
  }
  if (!url.searchParams.has("w")) url.searchParams.set("w","1440");
  if (!url.searchParams.has("q")) url.searchParams.set("q","78");
  url.searchParams.set("fm","webp");
  try {
    const response = await fetch(url, {signal:AbortSignal.timeout(7000),redirect:"error",next:{revalidate:86400}});
    if (!response.ok || !response.headers.get("content-type")?.startsWith("image/") || Number(response.headers.get("content-length")) > limit || !response.body) throw new Error("upstream");
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while(true) {
      const {done,value} = await reader.read();
      if(done) break;
      size += value.byteLength;
      if(size > limit) {await reader.cancel(); throw new Error("too large");}
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for(const chunk of chunks) {bytes.set(chunk,offset);offset+=chunk.length;}
    return new NextResponse(bytes, {headers:{"Content-Type":response.headers.get("content-type")!,"Cache-Control":"public, max-age=86400, stale-while-revalidate=604800","X-Content-Type-Options":"nosniff"}});
  } catch {
    return NextResponse.json({error:"Image temporarily unavailable"}, {status:502,headers:{"Cache-Control":"no-store"}});
  }
}
