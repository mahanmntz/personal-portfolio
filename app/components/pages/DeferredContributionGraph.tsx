"use client";

import dynamic from "next/dynamic";
import ContributionGraphPlaceholder from "./ContributionGraphPlaceholder";
import { useEffect, useRef, useState } from "react";

const ContributionGraph = dynamic(() => import("./ContributionGraph"), {
  ssr: false,
  loading: () => <ContributionGraphPlaceholder />,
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
      {ready ? <ContributionGraph /> : <ContributionGraphPlaceholder announce={false} animated={false} />}
    </div>
  );
}
