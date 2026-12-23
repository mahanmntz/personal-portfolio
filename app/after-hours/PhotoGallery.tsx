"use client";

import { useEffect, useRef, useState } from "react";
import { HiArrowLeft, HiArrowRight, HiOutlineArrowUpRight, HiXMark } from "react-icons/hi2";
import type { GalleryPhoto } from "./photo";
import styles from "./gallery.module.css";

const batchSize = 12;

export default function PhotoGallery({ photos, offset }: { photos: GalleryPhoto[]; offset: number }) {
  const [layout, setLayout] = useState<"sheet" | "scatter" | "strip">("scatter");
  const [count, setCount] = useState(batchSize);
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const current = index === null ? null : photos[index];

  useEffect(() => {
    const el = dialog.current;
    if (current && el && !el.open) el.showModal();
  }, [current]);

  const move = (step: number) => {
    setIndex((previous) => previous === null ? null :
      Math.min(photos.length - 1, Math.max(0, previous + step)));
  };

  return (
    <>
      <div className={styles.modeBar}>
        <span className={styles.modeCaption}>FRAME INDEX <span aria-hidden="true">·</span> 35 MM</span>
        <div className={styles.mode} role="group" aria-label="Gallery layout">
          <button type="button" aria-pressed={layout === "sheet"} onClick={() => setLayout("sheet")}>Tidy</button>
          <button type="button" aria-pressed={layout === "scatter"} onClick={() => setLayout("scatter")}>Scatter</button>
          <button type="button" aria-pressed={layout === "strip"} onClick={() => setLayout("strip")}>Filmstrip</button>
        </div>
      </div>
      <ul className={`${styles.grid} ${layout === "strip" ? styles.strip : layout === "scatter" ? styles.scatter : ""}`} data-layout={layout}>
        {photos.slice(0, count).map((photo, position) => (
          <li key={photo.id} className={position % 6 === 0 ? styles.lead : undefined}>
            <button
              type="button"
              className={styles.tile}
              aria-label={`View photo: ${photo.title}`}
              onClick={(event) => {
                opener.current = event.currentTarget;
                setIndex(position);
              }}
            >
              <span className={styles.crop}>
                {/* Native srcSet keeps Sanity sizes responsive; Next optimization is disabled for this deployment. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.thumbnail}
                  srcSet={photo.sources}
                  sizes={layout === "scatter" ? "(min-width: 768px) 230px, 45vw" : layout === "strip" ? "(min-width: 768px) 320px, 73vw" : position % 6 === 0 ?
                    "(min-width: 1200px) 560px, (min-width: 768px) 49vw, calc(100vw - 32px)" :
                    "(min-width: 1200px) 280px, (min-width: 768px) 24vw, 47vw"}
                  alt=""
                  loading={position === 0 ? "eager" : "lazy"}
                  fetchPriority={position === 0 ? "high" : "auto"}
                  decoding="async"
                />
              </span>
              <span className={styles.photoLabel}>
                <span className={styles.frameNumber}>{String(offset + position + 1).padStart(2, "0")}</span>
                <span className={styles.photoMeta}>
                  <strong>{photo.title}</strong>
                  {photo.sample ? <small>Sample frame</small> : photo.date && <small>{photo.date}</small>}
                </span>
                <span className={styles.openIcon}><HiOutlineArrowUpRight aria-hidden="true" /></span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {count < photos.length && (
        <button type="button" className={styles.more} onClick={() => setCount((previous) => previous + batchSize)}>
          More photos
        </button>
      )}

      <dialog
        ref={dialog}
        className={styles.viewer}
        aria-labelledby="viewer-title"
        onClose={() => {
          setIndex(null);
          touch.current = null;
          opener.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        {current && index !== null && (
          <div className={styles.viewerShell}>
            <div className={styles.viewerTop}>
              <span>AFTER HOURS <span aria-hidden="true">/</span> FRAME {offset + index + 1}</span>
              <button type="button" aria-label="Close photo" onClick={() => dialog.current?.close()}>
                <HiXMark aria-hidden="true" />
              </button>
            </div>
            <div
              className={styles.viewerImage}
              onTouchStart={(event) => {
                touch.current = event.touches.length === 1
                  ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
                  : null;
              }}
              onTouchEnd={(event) => {
                const start = touch.current;
                touch.current = null;
                const end = event.changedTouches[0];
                if (!start || !end) return;
                const dx = end.clientX - start.x;
                const dy = end.clientY - start.y;
                if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) move(dx < 0 ? 1 : -1);
              }}
              onTouchCancel={() => { touch.current = null; }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={current.id} src={current.full} alt={current.alt} draggable={false} />
            </div>
            <div className={styles.viewerBottom}>
              <div className={styles.viewerText} aria-live="polite" aria-atomic="true">
                <h2 id="viewer-title">{current.title}</h2>
                {current.caption && <p>{current.caption}</p>}
                {current.date && <small>{current.date}</small>}
              </div>
              {photos.length > 1 && (
                <div className={styles.viewerActions}>
                  <button type="button" aria-label="Previous photo" aria-disabled={index === 0} onClick={() => move(-1)}>
                    <HiArrowLeft aria-hidden="true" />
                  </button>
                  <button type="button" aria-label="Next photo" aria-disabled={index === photos.length - 1} onClick={() => move(1)}>
                    <HiArrowRight aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
