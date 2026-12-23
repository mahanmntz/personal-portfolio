"use client";

import { useCallback, useState, type ImgHTMLAttributes } from "react";
import styles from "./artwork.module.css";

// Keep the artwork visible without waiting for hydration, then remove the
// loading treatment when a cached, lazy, or failed image settles.
export default function Artwork(props: ImgHTMLAttributes<HTMLImageElement>) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const inspectCached = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete) setState(image.naturalWidth ? "ready" : "error");
  }, []);
  return <>
    {state === "loading" && <span className={styles.loading} aria-hidden="true" />}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img {...props} alt={props.alt ?? ""}
      ref={inspectCached}
      data-artwork-state={state}
      onLoad={() => setState("ready")}
      onError={() => setState("error")}
      className={`${props.className ?? ""} ${styles.image}`}
    />
    {state === "error" && props.alt && <span className={styles.error} role="status">Image unavailable</span>}
  </>;
}
