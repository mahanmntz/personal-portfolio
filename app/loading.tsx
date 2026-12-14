export default function Loading() {
  return (
    <div className="grid min-h-[55vh] place-items-center px-6">
      <div
        role="status"
        className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-300"
      >
        <span
          aria-hidden="true"
          className="h-5 w-5 rounded-full border-2 border-current border-r-transparent text-violet-600 motion-safe:animate-spin dark:text-violet-400"
        />
        <span>Loading page…</span>
      </div>
    </div>
  );
}
