"use client";
import { useCallback, useState, type ReactNode } from "react";

export default function LogoImage({ src, name, size = 56, fallback, eager = false }: { src?: string; name: string; size?: number; fallback?: ReactNode; eager?: boolean }) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const check = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete) setState(img.naturalWidth ? "ready" : "error");
  }, []);
  return <span className="relative inline-grid place-items-center shrink-0 overflow-hidden" style={{ width: size, height: size }}>
    {(!src || state === "error") && <span aria-label={name} className="font-semibold text-zinc-500 dark:text-zinc-400" style={{fontSize: size > 24 ? 20 : 11}}>{fallback ?? (name.trim().split(/\s+/).slice(0,2).map(x=>x[0]?.toUpperCase()).join("") || "•")}</span>}
    {src && state === "loading" && <span aria-hidden="true" className="absolute inset-1 rounded-md bg-zinc-200/70 dark:bg-zinc-800 motion-safe:animate-pulse" />}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {src && <img src={src} ref={check} onLoad={()=>setState("ready")} onError={()=>setState("error")} alt={name} width={size} height={size}
      loading={eager ? "eager" : "lazy"} decoding="async" className={`relative h-full w-full object-contain ${state === "error" ? "hidden" : ""}`} />}
  </span>;
}
