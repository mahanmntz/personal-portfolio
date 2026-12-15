export default function Loading() {
  return (
    <div className="mx-auto grid min-h-[55svh] max-w-7xl place-items-center px-6">
      <div role="status" className="portfolio-splash text-center">
        <div className="portfolio-splash-mark mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-400/25 dark:bg-violet-500/10 dark:text-violet-200" aria-hidden="true">
          <span className="font-incognito text-2xl font-bold tracking-tighter">MM</span>
        </div>
        <p className="mt-5 font-incognito text-xl font-semibold tracking-tight">Mahan Montazeri</p>
        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">Loading portfolio…</p>
        <div className="portfolio-splash-track mx-auto mt-5 h-0.5 w-20 overflow-hidden rounded-full bg-violet-200/70 dark:bg-violet-400/20" aria-hidden="true">
          <span className="block h-full w-1/2 rounded-full bg-violet-600 dark:bg-violet-400" />
        </div>
      </div>
    </div>
  );
}
