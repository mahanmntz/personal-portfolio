"use client";

import { useEffect } from "react";

const anchors = new Set(["#gallery", "#on-repeat", "#watchlist", "#bookshelf"]);

export default function RestoreSection() {
  useEffect(() => {
    // A streamed section can mount after the browser's initial fragment jump.
    const hash = location.hash;
    if (!anchors.has(hash) || window.scrollY > 12) return;
    const frame = requestAnimationFrame(() => {
      if (location.hash === hash && window.scrollY <= 12) {
        document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return null;
}
