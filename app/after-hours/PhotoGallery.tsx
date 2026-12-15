"use client";

import { useEffect, useRef, useState } from "react";
import { HiArrowLeft, HiArrowRight, HiOutlineArrowUpRight, HiXMark } from "react-icons/hi2";
import type { GalleryPhoto } from "./photo";
import styles from "./gallery.module.css";

const batchSize = 24;

export default function PhotoGallery({ photos }: { photos: GalleryPhoto[] }) {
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
      <ul className={styles.grid}>
        {photos.slice(0, count).map((photo, position) => (
          <li key={photo.id} className={position === 0 ? styles.lead : undefined}>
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
                  sizes={position === 0 ? "(min-width: 1200px) 740px, (min-width: 768px) 64vw, calc(100vw - 32px)" :
                    "(min-width: 1200px) 360px, (min-width: 768px) 32vw, 47vw"}
                  alt=""
                  loading={position === 0 ? "eager" : "lazy"}
                  fetchPriority={position === 0 ? "high" : "auto"}
                  decoding="async"
                />
              </span>
              <span className={styles.photoLabel}>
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
        <button type="button" className={styles.more} onClick={() => setCount(count + batchSize)}>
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
              <span>AFTER HOURS <span aria-hidden="true">/</span> {index + 1} OF {photos.length}</span>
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
