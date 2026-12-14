"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

function GraphPlaceholder() {
  return (
    <div
      role="status"
      className="max-w-4xl rounded-lg border border-zinc-200 bg-secondary-bg p-4 dark:border-zinc-800 dark:bg-primary-bg md:p-8"
    >
      <span className="sr-only">Loading GitHub contributions</span>
      <div aria-hidden="true" className="h-[120px] rounded bg-zinc-200/60 dark:bg-zinc-800/60" />
    </div>
  );
}

const ContributionGraph = dynamic(() => import("./ContributionGraph"), {
  ssr: false,
  loading: GraphPlaceholder,
});

export default function DeferredContributionGraph() {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = container.current;
    if (!element || !("IntersectionObserver" in window)) {
      setReady(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "160px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className="min-h-[190px] md:min-h-[230px]">
      {ready ? <ContributionGraph /> : <GraphPlaceholder />}
    </div>
  );
}
