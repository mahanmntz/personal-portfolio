const highlights = [
  [1, 3], [3, 5], [4, 1], [6, 2], [6, 4], [7, 6], [9, 0], [10, 3],
  [13, 1], [15, 4], [16, 2], [18, 6], [19, 5], [21, 1], [23, 3],
  [25, 0], [27, 2], [29, 4], [31, 5], [33, 0], [34, 3], [36, 6],
  [37, 2], [40, 4], [42, 1], [44, 6], [46, 5], [48, 2], [50, 4],
];

export default function ContributionGraphPlaceholder({
  announce = true,
  animated = true,
}: {
  announce?: boolean;
  animated?: boolean;
}) {
  return (
    <div
      role={announce ? "status" : undefined}
      className="rounded-lg border border-zinc-200 bg-secondary-bg p-4 dark:border-zinc-800 dark:bg-primary-bg md:p-8"
    >
      <span className="mb-3 block text-xs text-zinc-600 dark:text-zinc-400">
        {animated ? "Loading GitHub contributions…" : "GitHub activity preview"}
      </span>
      <div className="relative overflow-hidden" aria-hidden="true">
        <div className="git-graph-grid relative bg-zinc-200/85 dark:bg-zinc-800">
          {highlights.map(([week, day], index) => (
            <span
              key={week + ":" + day}
              style={{ left: `calc(var(--graph-step) * ${week})`, top: `calc(var(--graph-step) * ${day})` }}
              className={`absolute [height:var(--graph-cell)] [width:var(--graph-cell)] ${
                index % 4 === 0
                  ? "bg-violet-300 dark:bg-violet-500/40"
                  : "bg-violet-200 dark:bg-violet-500/25"
              }`}
            />
          ))}
          {animated && <span className="git-graph-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3" />}
        </div>
      </div>
    </div>
  );
}
