"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import ActivityCalendar, { type Activity } from "react-activity-calendar";
import { github } from "@/app/data/contribution-graph-theme";
import { getGitHubYears } from "@/app/utils/calculate-years";
import ContributionGraphPlaceholder from "./ContributionGraphPlaceholder";
import YearButton from "../shared/YearButton";

type Result =
  | { key: string; data: Activity[]; total: number | undefined; asOf?: string }
  | { key: string; error: true };

function isActivity(value: unknown): value is Activity {
  if (!value || typeof value !== "object") return false;
  const { date, count, level } = value as Partial<Activity>;
  return (
    typeof date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(date)) &&
    typeof count === "number" &&
    Number.isInteger(count) &&
    count >= 0 &&
    typeof level === "number" &&
    Number.isInteger(level) &&
    level >= 0 &&
    level <= 4
  );
}

export default function ContributionGraph({initial, asOf}: {initial?: Activity[]; asOf?: string} = {}) {
  const [calendarYear, setCalendarYear] = useState<number>();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>();
  const panelRef = useRef<HTMLDivElement>(null);
  const [graphWidth, setGraphWidth] = useState(0);
  const { resolvedTheme } = useTheme();
  const colorScheme =
    resolvedTheme === "dark" || resolvedTheme === "light"
      ? resolvedTheme
      : undefined;

  const today = new Date().getFullYear();
  const username = process.env.NEXT_PUBLIC_GITHUB_USERNAME;
  const joinYear = Number(process.env.NEXT_PUBLIC_GITHUB_JOIN_YEAR);
  const years = Number.isInteger(joinYear) && joinYear > 0 && joinYear <= today ? getGitHubYears(joinYear) : [];
  const year = calendarYear ?? "last";
  const requestKey = `${username}:${year}:${attempt}`;

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const observer = new ResizeObserver(([entry]) => {
      const inset = window.matchMedia("(min-width: 768px)").matches ? 66 : 34;
      setGraphWidth(Math.max(0, entry.contentRect.width - inset));
    });
    observer.observe(panel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!username || !Number.isInteger(joinYear) || joinYear <= 0 || joinYear > today) return;
    const controller = new AbortController();
    let active = true;
    const timer = window.setTimeout(() => controller.abort(), 10_000);

    function accept(data: any, asOf?: string) {
      if (!Array.isArray(data?.contributions) || !data.contributions.length ||
          data.contributions.length > 380 || !data.contributions.every(isActivity)) {
        throw new Error("GitHub activity response was invalid");
      }
      const total = data.contributions.reduce((sum: number, row: Activity) => sum + row.count, 0);
      if (active) setResult({ key: requestKey, data: data.contributions, total, asOf });
    }

    async function load() {
      // Same-origin verified snapshot renders even when external GitHub APIs are blocked.
      // The server refresh runs concurrently and replaces it when available.
      let hasSnapshot = year === "last" && !!initial?.length;
      const stored = fetch("/contributions.json", { signal: controller.signal })
        .then(async (response) => {
          if (!response.ok) throw new Error("snapshot");
          const snapshot = await response.json();
          const data = snapshot.periods?.[year];
          if (!data || snapshot.username !== username) throw new Error("snapshot unavailable");
          return { data, asOf: snapshot.asOf };
        }).catch(() => null);
      const fresh = fetch(`/api/github-contributions?year=${year}`, { signal: controller.signal })
        .then(async response => {
          if (!response.ok) throw new Error("refresh");
          return response.json();
        }).catch(() => null);
      try {
        const saved = await stored;
        if (saved) { accept(saved.data, saved.asOf); hasSnapshot = true; }
        const current = await fresh;
        if (current) accept(current, current.source === "snapshot" ? current.asOf : undefined);
        else if (!hasSnapshot && active) setResult({ key: requestKey, error: true });
      } catch {
        if (!hasSnapshot && active) setResult({ key: requestKey, error: true });
      } finally {
        window.clearTimeout(timer);
      }
    }

    void load();
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [initial, joinYear, requestKey, today, username, year]);

  if (!username || !years.length) {
    return <p className="text-sm text-zinc-600 dark:text-zinc-400">GitHub activity is unavailable.</p>;
  }

  const current = result?.key === requestKey ? result : year === "last" && initial?.length ? {key:requestKey,data:initial,total:initial.reduce((sum,row)=>sum+row.count,0),asOf} : undefined;
  const panel = "w-full min-w-0 rounded-lg border border-zinc-200 bg-secondary-bg p-4 dark:border-zinc-800 dark:bg-primary-bg md:p-8";

  // Size the graph to its actual panel, not the viewport. Reserve enough width
  // for any year (including a partial week on both ends).
  const compact = graphWidth < 640;
  const stacked = graphWidth < 560;
  const step = graphWidth ? Math.min(17, Math.max(2, (graphWidth - (compact ? 0 : 44)) / (stacked ? 28 : 55))) : 8;
  const gap = Math.max(0.75, Math.min(4, step * .23));
  const months = ["Jan", "", "Mar", "", "May", "", "Jul", "", "Sep", "", "Nov", ""];
  // Split on a Sunday, so the two rows represent contiguous, non-overlapping
  // weeks. All actual dates/counts stay intact; desktop retains the year grid.
  const data = current && "data" in current ? current.data : [];
  const splitAt = stacked && data.length > 7 * 26
    ? data.findIndex((entry, index) => index >= 7 * 26 && new Date(entry.date + "T00:00:00Z").getUTCDay() === 0)
    : -1;
  const groups = splitAt > 0 ? [data.slice(0, splitAt), data.slice(splitAt)] : [data];

  return (
    <div className="flex min-w-0 flex-col gap-4 xl:flex-row">
      <div className="min-w-0 flex-1" ref={panelRef}>
        {!current ? (
          <ContributionGraphPlaceholder />
        ) : "error" in current ? (
          <div className={panel}>
            <p role="status" className="text-sm">Couldn’t load GitHub activity.</p>
            <button
              type="button"
              className="mt-3 rounded-md border border-violet-300 px-3 py-1.5 text-sm text-violet-700 hover:bg-violet-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:border-violet-400/40 dark:text-violet-200 dark:hover:bg-violet-600/15"
              onClick={() => setAttempt((value) => value + 1)}
            >
              Try again
            </button>
          </div>
        ) : !current.data.length ? (
          <p role="status" className={panel}>No GitHub activity for this period.</p>
        ) : (
          <div className={`max-w-full portfolio-fit-graph ${panel}`}>
            {current.asOf && <p className="mb-2 text-xs text-zinc-500 dark:text-zinc-400">Last verified: {current.asOf}</p>}
            <div className={stacked ? "flex flex-col gap-3" : undefined}>
              {groups.map((group, index) => (
                <ActivityCalendar
                  key={group[0]?.date ?? index}
                  data={group}
                  totalCount={current.total}
                  labels={{
                    totalCount: `{{count}} contributions in ${year === "last" ? "the last year" : year}`,
                    ...(compact && !stacked ? { months } : {}),
                  }}
                  theme={github}
                  colorScheme={colorScheme}
                  blockSize={Math.max(1, step - gap)}
                  blockMargin={gap}
                  blockRadius={Math.min(2, (step - gap) / 4)}
                  fontSize={compact ? 11 : 13}
                  showWeekdayLabels={!compact}
                  hideColorLegend={compact}
                  hideTotalCount={stacked}
                />
              ))}
            </div>
            {stacked && <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-400">
              {current.total?.toLocaleString("en-US")} contributions in {year === "last" ? "the last year" : year}
            </p>}
          </div>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2 xl:flex-col">
        <button type="button" aria-pressed={!calendarYear} onClick={() => setCalendarYear(undefined)}
          className={`shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium ${!calendarYear ? "bg-secondary-color text-white" : "dark:bg-primary-bg bg-zinc-50"}`}>Last 12 months</button>
        {years.map((buttonYear) => (
          <YearButton
            key={buttonYear}
            year={buttonYear}
            currentYear={calendarYear}
            onClick={() => setCalendarYear(buttonYear)}
          />
        ))}
      </div>
    </div>
  );
}
