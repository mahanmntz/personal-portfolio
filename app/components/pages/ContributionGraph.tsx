"use client";

import { useEffect, useState } from "react";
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
  const [isMobile, setIsMobile] = useState(false);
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
    const mq = window.matchMedia("(max-width: 768px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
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

  return (
    <div className="flex min-w-0 flex-col gap-4 xl:flex-row">
      <div className="min-w-0 flex-1">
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
          <div className={`no-scrollbar max-w-full overflow-x-auto ${panel}`} data-no-page-swipe>
            {current.asOf && <p className="mb-2 text-xs text-zinc-500 dark:text-zinc-400">Last verified: {current.asOf}</p>}
            <ActivityCalendar
              data={current.data}
              totalCount={current.total}
              labels={{
                totalCount: `{{count}} contributions in ${year === "last" ? "the last year" : year}`,
              }}
              theme={github}
              colorScheme={colorScheme}
              blockSize={isMobile ? 11 : 13}
              blockMargin={isMobile ? 3 : 4}
              fontSize={isMobile ? 12 : 14}
              showWeekdayLabels={!isMobile}
              hideColorLegend={isMobile}
            />
          </div>
        )}
      </div>
      <div className="no-scrollbar flex shrink-0 flex-nowrap gap-2 overflow-x-auto pb-1 xl:flex-col xl:overflow-visible xl:pb-0">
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
