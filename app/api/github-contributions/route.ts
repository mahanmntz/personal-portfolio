import { NextRequest, NextResponse } from "next/server";
import snapshot from "@/public/contributions.json";

type Row = { date: string; count: number; level: number };
const username = "mahanmntz";
const valid = (x: unknown): x is Row => {
  const d = x as Partial<Row> | null;
  return !!d && typeof d.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.date) &&
    Number.isFinite(Date.parse(d.date)) && Number.isSafeInteger(d.count) && d.count! >= 0 &&
    Number.isSafeInteger(d.level) && d.level! >= 0 && d.level! <= 4;
};

export async function GET(request: NextRequest) {
  const period = request.nextUrl.searchParams.get("year") ?? "last";
  const n = Number(period);
  if (period !== "last" && (!/^\d{4}$/.test(period) || n < 2022 || n > new Date().getUTCFullYear())) {
    return NextResponse.json({ error: "Invalid period" }, { status: 400 });
  }
  const key = period === "last" ? "lastYear" : period;
  try {
    const response = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=${period}`, {
      signal: AbortSignal.timeout(5000), next: { revalidate: 900 },
    });
    if (!response.ok) throw new Error("upstream");
    const data = await response.json();
    // The provider pads the rolling period to a Sunday (up to 371 days).
    if (!Array.isArray(data?.contributions) || !data.contributions.length || data.contributions.length > 380 ||
        !data.contributions.every(valid) || new Set(data.contributions.map((x: Row) => x.date)).size !== data.contributions.length) {
      throw new Error("invalid response");
    }
    const total = data.contributions.reduce((sum: number, x: Row) => sum + x.count, 0);
    return NextResponse.json({ contributions: data.contributions, total: { [key]: total }, source: "live" },
      { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=900" } });
  } catch {
    const saved = (snapshot.periods as Record<string, { contributions: Row[]; total: Record<string, number> }>)[period];
    if (saved) return NextResponse.json({ ...saved, source: "snapshot", asOf: snapshot.asOf }, { headers: { "Cache-Control": "no-store" } });
    return NextResponse.json({ error: "GitHub activity is temporarily unavailable" }, { status: 502 });
  }
}
