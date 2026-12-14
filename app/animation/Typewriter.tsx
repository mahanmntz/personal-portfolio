// Keep the typewriter styling without holding the actual heading until hydration.
export default function Typewriter({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <span className={className}>
      {text}
      <span
        aria-hidden="true"
        className="ml-1 inline-block h-[0.85em] w-[3px] translate-y-[0.05em] bg-current motion-safe:animate-pulse"
      />
    </span>
  );
}
