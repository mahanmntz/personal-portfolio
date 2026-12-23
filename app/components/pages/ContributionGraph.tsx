"use client";

import { useEffect, useState } from "react";
import type { Activity } from "react-activity-calendar";
import { getGitHubYears } from "@/app/utils/calculate-years";
import ContributionGraphPlaceholder from "./ContributionGraphPlaceholder";
import { motion, useReducedMotion } from "framer-motion";

const MotionSpan: any = motion.span;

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

const dayColors = [
  "bg-[#d8d5df] dark:bg-[#34313c]",
  "bg-[#bca6f4] dark:bg-[#6547a2]",
  "bg-[#9c78ed] dark:bg-[#8761dc]",
  "bg-[#7843d8] dark:bg-[#a487f0]",
  "bg-[#5420aa] dark:bg-[#c4b5fd]",
] as const;

function ContributionHeatmap({ data }: { data: Activity[] }) {
  const dayMs = 86_400_000;
  const days = [...data].sort((a, b) => a.date.localeCompare(b.date));
  const first = new Date(days[0].date + "T00:00:00Z");
  const start = first.getTime() - first.getUTCDay() * dayMs;
  const offset = (date: string) => Math.round((Date.parse(date + "T00:00:00Z") - start) / dayMs);
  const columns = Math.floor(offset(days[days.length - 1].date) / 7) + 1;
  const style = { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` };

  return (
    <div className="w-full min-w-0" aria-label="Daily GitHub contributions">
      <div className="grid auto-rows-[12px] gap-px sm:auto-rows-[13px] md:auto-rows-[15px] md:gap-[2px]"
        style={style} data-activity-grid>
        {days.map((day) => {
          const position = offset(day.date);
          const label = `${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`;
          return <span key={day.date} data-date={day.date} data-level={day.level}
            role="img" aria-label={label} title={label}
            className={`min-w-0 rounded-[1.5px] md:rounded-sm ${dayColors[day.level]}`}
            style={{ gridColumnStart: Math.floor(position / 7) + 1, gridRowStart: position % 7 + 1 }} />;
        })}
      </div>
    </div>
  );
}

export default function ContributionGraph({initial, asOf}: {initial?: Activity[]; asOf?: string} = {}) {
  const [calendarYear, setCalendarYear] = useState<number>();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>();
  const reduceMotion = useReducedMotion();

  const today = new Date().getFullYear();
  const username = process.env.NEXT_PUBLIC_GITHUB_USERNAME;
  const joinYear = Number(process.env.NEXT_PUBLIC_GITHUB_JOIN_YEAR);
  const years = Number.isInteger(joinYear) && joinYear > 0 && joinYear <= today ? getGitHubYears(joinYear).slice(0, 4) : [];
  const year = calendarYear ?? "last";
  const requestKey = `${username}:${year}:${attempt}`;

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
  const panel = "w-full min-w-0 rounded-xl border border-zinc-300/70 bg-secondary-bg p-2 dark:border-zinc-700/80 dark:bg-primary-bg md:p-4";
  const periods = [{ value: undefined, label: "12 mo" }, ...years.map(value => ({ value, label: String(value) }))];

  return (
    <div className="flex min-w-0 flex-col gap-3 xl:flex-row">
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
          <div className={`max-w-full portfolio-fit-graph ${panel}`}>
            {current.asOf && <p className="mb-2 px-1 text-xs text-zinc-600 dark:text-zinc-400">Last verified: {current.asOf}</p>}
            <div key={requestKey} className="portfolio-graph-enter">
              <ContributionHeatmap data={current.data} />
              <p className="mt-3 px-1 text-sm text-zinc-800 dark:text-zinc-200">
                <strong className="text-lg font-semibold tabular-nums">{current.total?.toLocaleString("en-US")}</strong>{" "}
                contributions {year === "last" ? "in the last year" : `in ${year}`}
              </p>
            </div>
          </div>
        )}
      </div>
      <div aria-label="Contribution period" role="group" className="grid w-full grid-flow-col auto-cols-fr gap-1 rounded-xl border border-zinc-200 bg-zinc-100/70 p-1 dark:border-zinc-800 dark:bg-zinc-900/70 xl:w-auto xl:grid-flow-row">
        {periods.map(({ value, label }) => {
          const selected = value === calendarYear;
          return (
            <button key={label} type="button" aria-pressed={selected}
              aria-label={value ? label : "Last 12 months"}
              onClick={() => setCalendarYear(value)}
              className={`relative isolate min-w-0 whitespace-nowrap rounded-lg px-1 py-2.5 text-xs font-medium transition-colors sm:text-sm xl:px-4 ${selected ? "text-white" : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"}`}>
              {selected && <MotionSpan layoutId="contribution-period-pill" className="absolute inset-0 -z-10 rounded-lg bg-violet-600"
                transition={reduceMotion ? {duration: 0} : {type: "spring", stiffness: 420, damping: 34}} />}
              {label}
            </button>
          );
        })}

      </div>
    </div>
  );
}
