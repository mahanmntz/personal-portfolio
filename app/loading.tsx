export default function Loading() {
  return (
    <div className="mx-auto grid min-h-[55svh] max-w-7xl place-items-center px-6">
      <div role="status" className="portfolio-splash text-center">
        <div
          className="portfolio-splash-mark mx-auto text-zinc-900 dark:text-zinc-50"
          aria-hidden="true"
        />
        <p className="mt-4 text-xs text-zinc-600 dark:text-zinc-400">Loading portfolio…</p>
      </div>
    </div>
  );
}
